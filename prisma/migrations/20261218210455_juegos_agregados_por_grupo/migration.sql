-- AlterTable
ALTER TABLE "games" ADD COLUMN     "addedByGroupId" TEXT;

-- AddForeignKey
ALTER TABLE "games" ADD CONSTRAINT "games_addedByGroupId_fkey" FOREIGN KEY ("addedByGroupId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;
