-- Quién está cargando los resultados de una partida, y desde cuándo (2026-12-22).
-- Solo agrega columnas vacías: el código de producción no las conoce y sigue andando.
ALTER TABLE "matches" ADD COLUMN "finishingByPlayerId" TEXT,
ADD COLUMN "finishingAt" TIMESTAMP(3);
