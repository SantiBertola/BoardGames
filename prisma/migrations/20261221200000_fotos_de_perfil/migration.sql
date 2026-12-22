-- Fotos de perfil (docs/bocetos/sprint-03-fotos.md). Solo agrega: una columna
-- vacía en users y una tabla nueva.

-- AlterTable
ALTER TABLE "users" ADD COLUMN "avatar" TEXT;

-- CreateTable
CREATE TABLE "user_photos" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "contentType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_photos_userId_idx" ON "user_photos"("userId");

-- AddForeignKey
ALTER TABLE "user_photos" ADD CONSTRAINT "user_photos_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
