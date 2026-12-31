-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatar_url" TEXT,
ADD COLUMN     "birth_date" DATE,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "country" TEXT,
ADD COLUMN     "full_name" TEXT,
ADD COLUMN     "last_active_on" DATE,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "region" TEXT,
ADD COLUMN     "streak_current" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "streak_longest" INTEGER NOT NULL DEFAULT 0;
