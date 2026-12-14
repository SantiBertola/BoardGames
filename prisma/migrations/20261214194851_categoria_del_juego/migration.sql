-- CreateEnum
CREATE TYPE "GameCategory" AS ENUM ('COMPETITIVE', 'TEAMS', 'COOPERATIVE');

-- AlterTable
ALTER TABLE "games" ADD COLUMN     "category" "GameCategory" NOT NULL DEFAULT 'COMPETITIVE';
