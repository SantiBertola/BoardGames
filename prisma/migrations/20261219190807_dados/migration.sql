-- AlterTable
ALTER TABLE "games" ADD COLUMN     "usesDice" BOOLEAN;

-- AlterTable
ALTER TABLE "matches" ADD COLUMN     "diceCount" INTEGER NOT NULL DEFAULT 2,
ADD COLUMN     "tracksDice" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "dice_rolls" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "playerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dice_rolls_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "dice_rolls_matchId_createdAt_idx" ON "dice_rolls"("matchId", "createdAt");

-- AddForeignKey
ALTER TABLE "dice_rolls" ADD CONSTRAINT "dice_rolls_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;
