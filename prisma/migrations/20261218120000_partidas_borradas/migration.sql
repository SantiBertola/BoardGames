-- AlterTable
ALTER TABLE "matches" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "deletedByPlayerId" TEXT;
