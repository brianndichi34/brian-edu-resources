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
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Term') THEN
        CREATE TYPE "Term" AS ENUM ('TERM_1', 'TERM_2', 'TERM_3', 'FULL_YEAR');
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'SchemeStatus') THEN
        CREATE TYPE "SchemeStatus" AS ENUM ('DRAFT', 'PAID');
      END IF;
    END $$;
  `);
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
      "term" "Term" NOT NULL DEFAULT 'TERM_1'::"Term",
      "lessonsPerWeek" INTEGER NOT NULL DEFAULT 5,
      "setBook" TEXT,
      "content" TEXT NOT NULL,
      "price" INTEGER NOT NULL DEFAULT 50,
      "status" "SchemeStatus" NOT NULL DEFAULT 'DRAFT'::"SchemeStatus",
      "paidAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "userId" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "schoolName" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "term" "Term" NOT NULL DEFAULT 'TERM_1'::"Term"`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "lessonsPerWeek" INTEGER NOT NULL DEFAULT 5`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "setBook" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "price" INTEGER NOT NULL DEFAULT 50`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "status" "SchemeStatus" NOT NULL DEFAULT 'DRAFT'::"SchemeStatus"`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "paidAt" TIMESTAMP(3)`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`);
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schemes' AND column_name = 'term' AND data_type = 'text') THEN
        ALTER TABLE "schemes" ALTER COLUMN "term" DROP DEFAULT;
        ALTER TABLE "schemes" ALTER COLUMN "term" TYPE "Term" USING ("term"::text::"Term");
        ALTER TABLE "schemes" ALTER COLUMN "term" SET DEFAULT 'TERM_1'::"Term";
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'schemes' AND column_name = 'status' AND data_type = 'text') THEN
        ALTER TABLE "schemes" ALTER COLUMN "status" DROP DEFAULT;
        ALTER TABLE "schemes" ALTER COLUMN "status" TYPE "SchemeStatus" USING ("status"::text::"SchemeStatus");
        ALTER TABLE "schemes" ALTER COLUMN "status" SET DEFAULT 'DRAFT'::"SchemeStatus";
      END IF;
    END $$;
  `);
  await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "schemes_accessToken_key" ON "schemes" ("accessToken")`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "schemes_userId_idx" ON "schemes" ("userId")`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "schemes_phone_idx" ON "schemes" ("phone")`);
  initialized = true;
}
