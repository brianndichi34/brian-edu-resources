import prisma from "@/lib/prisma";

let initialized = false;

/**
 * Runtime repair for deployments where Prisma reached production before the
 * Scheme migration was applied. This is deliberately idempotent and also
 * repairs the first bootstrap's text columns and legacy enum values.
 */
export async function ensureSchemeStorage() {
  if (initialized) return;

  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Term' AND typnamespace = current_schema()::regnamespace) THEN
        CREATE TYPE "Term" AS ENUM ('TERM_1', 'TERM_2', 'TERM_3', 'FULL_YEAR');
      END IF;
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'SchemeStatus' AND typnamespace = current_schema()::regnamespace) THEN
        CREATE TYPE "SchemeStatus" AS ENUM ('DRAFT', 'PAID');
      END IF;
    END $$;
  `);

  // Add labels if a legacy enum was created with only a subset of values.
  await prisma.$executeRawUnsafe(`ALTER TYPE "Term" ADD VALUE IF NOT EXISTS 'TERM_1'`);
  await prisma.$executeRawUnsafe(`ALTER TYPE "Term" ADD VALUE IF NOT EXISTS 'TERM_2'`);
  await prisma.$executeRawUnsafe(`ALTER TYPE "Term" ADD VALUE IF NOT EXISTS 'TERM_3'`);
  await prisma.$executeRawUnsafe(`ALTER TYPE "Term" ADD VALUE IF NOT EXISTS 'FULL_YEAR'`);
  await prisma.$executeRawUnsafe(`ALTER TYPE "SchemeStatus" ADD VALUE IF NOT EXISTS 'DRAFT'`);
  await prisma.$executeRawUnsafe(`ALTER TYPE "SchemeStatus" ADD VALUE IF NOT EXISTS 'PAID'`);

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "schemes" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT,
      "accessToken" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "schoolName" TEXT,
      "teacherName" TEXT,
      "grade" TEXT NOT NULL,
      "subject" TEXT NOT NULL,
      "term" "Term" NOT NULL DEFAULT 'TERM_1'::"Term",
      "lessonsPerWeek" INTEGER NOT NULL DEFAULT 5,
      "firstTeachingWeek" INTEGER NOT NULL DEFAULT 1,
      "setBook" TEXT,
      "curriculumStart" TEXT,
      "curriculumEnd" TEXT,
      "textbookToc" TEXT,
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
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "teacherName" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "grade" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "subject" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "term" "Term" NOT NULL DEFAULT 'TERM_1'::"Term"`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "lessonsPerWeek" INTEGER NOT NULL DEFAULT 5`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "firstTeachingWeek" INTEGER NOT NULL DEFAULT 1`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "setBook" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "curriculumStart" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "curriculumEnd" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "textbookToc" TEXT`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "price" INTEGER NOT NULL DEFAULT 50`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "paidAt" TIMESTAMP(3)`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`);
  await prisma.$executeRawUnsafe(`ALTER TABLE "schemes" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP`);

  // Normalize either text columns or old enum columns before converting to the
  // exact Prisma enum types. Unknown historical values become safe defaults.
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'schemes' AND column_name = 'term') THEN
        ALTER TABLE "schemes" ALTER COLUMN "term" DROP DEFAULT;
        ALTER TABLE "schemes" ALTER COLUMN "term" TYPE TEXT USING "term"::text;
        UPDATE "schemes"
          SET "term" = CASE WHEN "term" IN ('TERM_1', 'TERM_2', 'TERM_3', 'FULL_YEAR') THEN "term" ELSE 'TERM_1' END
          WHERE "term" IS NULL OR "term" NOT IN ('TERM_1', 'TERM_2', 'TERM_3', 'FULL_YEAR');
        ALTER TABLE "schemes" ALTER COLUMN "term" TYPE "Term" USING "term"::"Term";
        ALTER TABLE "schemes" ALTER COLUMN "term" SET DEFAULT 'TERM_1'::"Term";
        ALTER TABLE "schemes" ALTER COLUMN "term" SET NOT NULL;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'schemes' AND column_name = 'status') THEN
        ALTER TABLE "schemes" ALTER COLUMN "status" DROP DEFAULT;
        ALTER TABLE "schemes" ALTER COLUMN "status" TYPE TEXT USING "status"::text;
        UPDATE "schemes"
          SET "status" = CASE WHEN "status" IN ('DRAFT', 'PAID') THEN "status" ELSE 'DRAFT' END
          WHERE "status" IS NULL OR "status" NOT IN ('DRAFT', 'PAID');
        ALTER TABLE "schemes" ALTER COLUMN "status" TYPE "SchemeStatus" USING "status"::"SchemeStatus";
        ALTER TABLE "schemes" ALTER COLUMN "status" SET DEFAULT 'DRAFT'::"SchemeStatus";
        ALTER TABLE "schemes" ALTER COLUMN "status" SET NOT NULL;
      ELSE
        ALTER TABLE "schemes" ADD COLUMN "status" "SchemeStatus" NOT NULL DEFAULT 'DRAFT'::"SchemeStatus";
      END IF;
    END $$;
  `);

  await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "schemes_accessToken_key" ON "schemes" ("accessToken")`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "schemes_userId_idx" ON "schemes" ("userId")`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "schemes_phone_idx" ON "schemes" ("phone")`);
  initialized = true;
}
