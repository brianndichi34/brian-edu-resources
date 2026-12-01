import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";

const completeSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email(),
  temporaryPassword: z.string().min(8).max(100),
  password: z.string().min(8, "Your new password must be at least 8 characters").max(100),
  phone: z.string().trim().max(30).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const parsed = completeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the form and try again." }, { status: 400 });
    }
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "Registration is not configured yet. Please contact the portal administrator." }, { status: 503 });
    }

    const email = parsed.data.email.toLowerCase();
    const invite = await prisma.registrationInvite.findFirst({
      where: { email, usedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
    if (!invite || !(await bcrypt.compare(parsed.data.temporaryPassword, invite.temporaryHash))) {
      return NextResponse.json({ error: "That temporary password is invalid or has expired. Request a new one." }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) {
      return NextResponse.json({ error: "This email already has an account. Please sign in instead." }, { status: 409 });
    }

    const user = await prisma.$transaction(async (tx) => {
      const marked = await tx.registrationInvite.updateMany({ where: { id: invite.id, usedAt: null }, data: { usedAt: new Date() } });
      if (marked.count !== 1) throw new Error("REGISTRATION_INVITE_ALREADY_USED");
      return tx.user.create({
        data: {
          name: parsed.data.name,
          email,
          password: await bcrypt.hash(parsed.data.password, 12),
          phone: parsed.data.phone || undefined,
          role: "USER",
        },
        select: { id: true, email: true, name: true },
      });
    });

    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (error) {
    console.error("[register/complete]", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "This email already has an account. Please sign in instead." }, { status: 409 });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2021") {
      return NextResponse.json({ error: "Registration database setup is incomplete. Run `npx prisma db push` against the production database, then try again." }, { status: 503 });
    }
    return NextResponse.json({ error: "We could not complete registration right now. Please try again." }, { status: 500 });
  }
}
