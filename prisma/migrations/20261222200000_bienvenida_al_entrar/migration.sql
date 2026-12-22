-- La bienvenida de la primera vez (pedido de Santi el 2026-12-22): cuándo pasó
-- cada uno por "¡Hola!". Solo agrega una columna.
ALTER TABLE "users" ADD COLUMN "welcomedAt" TIMESTAMP(3);

-- Los que ya tienen cuenta no la ven: para ellos cuenta como hecha.
UPDATE "users" SET "welcomedAt" = "createdAt";
