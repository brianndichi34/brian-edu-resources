import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { sendTemporaryPasswordEmail } from "@/lib/email";

const requestSchema = z.object({ email: z.string().trim().email("Please enter a valid email address") });

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Enter a valid email address." }, { status: 400 });
    }
    if (!process.env.DATABASE_URL || !process.env.RESEND_API_KEY) {
      return NextResponse.json({ error: "Email registration is not configured yet. The portal administrator must add DATABASE_URL and RESEND_API_KEY." }, { status: 503 });
    }

    const email = parsed.data.email.toLowerCase();
    const existingUser = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existingUser) {
      return NextResponse.json({ error: "This email already has an account. Please sign in instead." }, { status: 409 });
    }

    const temporaryPassword = randomBytes(9).toString("base64url").slice(0, 12);
    const invite = await prisma.registrationInvite.create({
      data: {
        email,
        temporaryHash: await bcrypt.hash(temporaryPassword, 12),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    const sent = await sendTemporaryPasswordEmail({ to: email, temporaryPassword });
    if (!sent.success) {
      await prisma.registrationInvite.delete({ where: { id: invite.id } });
      return NextResponse.json({ error: "We could not send the temporary password. Please try again shortly." }, { status: 502 });
    }

    return NextResponse.json({ success: true, email, message: "A temporary password has been sent to your email." }, { status: 202 });
  } catch (error) {
    console.error("[register/request]", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P1001", "P1002", "P1017"].includes(error.code)) {
      return NextResponse.json({ error: "The production database cannot be reached. Please check DATABASE_URL in Vercel." }, { status: 503 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
      return NextResponse.json({ error: "Registration database setup is incomplete. Run `npx prisma db push` against the production database, then try again." }, { status: 503 });
    }
    return NextResponse.json({ error: "We could not start registration right now. Please try again shortly." }, { status: 500 });
  }
}
