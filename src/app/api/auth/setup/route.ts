import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";
import prisma from "@/lib/prisma";

const setupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8).max(100),
  setupKey: z.string().optional(),
});

async function isSetupAvailable() {
  if (!process.env.DATABASE_URL) return false;
  return (await prisma.user.count({ where: { role: "ADMIN" } })) === 0;
}

export async function GET() {
  try {
    return NextResponse.json({ available: await isSetupAvailable() });
  } catch (error) {
    console.error("[admin-setup:status]", error);
    return NextResponse.json({ available: false });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json();
    const parsed = setupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a name, valid email and password of at least 8 characters." }, { status: 400 });
    }

    if (!(await isSetupAvailable())) {
      return NextResponse.json({ error: "Admin setup is already closed. Sign in with an existing administrator account." }, { status: 403 });
    }

    const requiredKey = process.env.ADMIN_SETUP_KEY?.trim();
    if (requiredKey && parsed.data.setupKey !== requiredKey) {
      return NextResponse.json({ error: "The admin setup key is not valid." }, { status: 403 });
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        password: await bcrypt.hash(parsed.data.password, 12),
        role: "ADMIN",
      },
      select: { id: true, email: true, name: true, role: true },
    });

    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (error) {
    console.error("[admin-setup]", error);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That email is already registered. Use it to sign in instead." }, { status: 409 });
    }
    return NextResponse.json({ error: "Admin setup is not available right now. Check the database configuration." }, { status: 500 });
  }
}
