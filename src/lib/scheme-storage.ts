import prisma from "@/lib/prisma";

let initialized = false;

/**
 * The production deployment previously reached the app before the Scheme model
 * had been synchronized. Keep this bootstrap idempotent so creating a scheme
 * can recover without asking the teacher to retry a deployment manually.
 */
export async function ensureSchemeStorage() {
  if (initialized) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "schemes" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT,
      "accessToken" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "schoolName" TEXT,
      "grade" TEXT NOT NULL,
      "subject" TEXT NOT NULL,
      "term" TEXT NOT NULL DEFAULT 'TERM_1',
      "lessonsPerWeek" INTEGER NOT NULL DEFAULT 5,
      "setBook" TEXT,
      "content" TEXT NOT NULL,
      "price" INTEGER NOT NULL DEFAULT 50,
      "status" TEXT NOT NULL DEFAULT 'DRAFT',
      "paidAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "userId" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "schoolName" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "term" TEXT NOT NULL DEFAULT 'TERM_1'`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "lessonsPerWeek" INTEGER NOT NULL DEFAULT 5`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "setBook" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "price" INTEGER NOT NULL DEFAULT 50`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'DRAFT'`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "paidAt" TIMESTAMP(3)`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`);
  await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "schemes_accessToken_key" ON "schemes" ("accessToken")`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "schemes_userId_idx" ON "schemes" ("userId")`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "schemes_phone_idx" ON "schemes" ("phone")`);
  initialized = true;
}
