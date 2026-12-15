-- CreateEnum
CREATE TYPE "MatchMode" AS ENUM ('COMPETITIVE', 'TEAMS', 'COOPERATIVE');

-- CreateEnum
CREATE TYPE "MatchStatus" AS ENUM ('SETUP', 'IN_PROGRESS', 'FINISHED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PieceColor" AS ENUM ('RED', 'BLUE', 'WHITE', 'ORANGE', 'GREEN', 'YELLOW', 'BLACK', 'PURPLE');

-- CreateTable
CREATE TABLE "matches" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "mode" "MatchMode" NOT NULL,
    "status" "MatchStatus" NOT NULL DEFAULT 'SETUP',
    "playedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "deleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participations" (
    "id" TEXT NOT NULL,
    "matchId" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "seat" INTEGER,
    "color" "PieceColor",
    "position" INTEGER,
    "gameScore" INTEGER,
    "standingPoints" INTEGER,

    CONSTRAINT "participations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "matches_groupId_status_idx" ON "matches"("groupId", "status");

-- CreateIndex
CREATE INDEX "matches_gameId_idx" ON "matches"("gameId");

-- CreateIndex
CREATE INDEX "matches_createdById_idx" ON "matches"("createdById");

-- CreateIndex
CREATE INDEX "participations_playerId_idx" ON "participations"("playerId");

-- CreateIndex
CREATE UNIQUE INDEX "participations_matchId_playerId_key" ON "participations"("matchId", "playerId");

-- CreateIndex
CREATE UNIQUE INDEX "participations_matchId_seat_key" ON "participations"("matchId", "seat");

-- CreateIndex
CREATE UNIQUE INDEX "participations_matchId_color_key" ON "participations"("matchId", "color");

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participations" ADD CONSTRAINT "participations_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "matches"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participations" ADD CONSTRAINT "participations_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "players"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
