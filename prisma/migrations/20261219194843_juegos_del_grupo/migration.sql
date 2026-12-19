-- CreateTable
CREATE TABLE "group_games" (
    "groupId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "removedAt" TIMESTAMP(3),

    CONSTRAINT "group_games_pkey" PRIMARY KEY ("groupId","gameId")
);

-- CreateIndex
CREATE INDEX "group_games_gameId_idx" ON "group_games"("gameId");

-- AddForeignKey
ALTER TABLE "group_games" ADD CONSTRAINT "group_games_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "group_games" ADD CONSTRAINT "group_games_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Los juegos de hoy pasan a las listas de los grupos (HU-34). No se borra nada.
-- - Cada juego, al grupo que lo trajo de BGG (`addedByGroupId`).
-- - Los que no se sabe quién trajo, al grupo de Santi: el que más partidas tiene
--   (y, si empatan, el más viejo).
-- - Y cada grupo, los juegos con los que ya jugó.
-- El orden: primero los que el grupo más jugó (como en "Nueva partida" hasta hoy)
-- y, empatados, por nombre.
WITH santi AS (
  SELECT g."id"
  FROM "groups" g
  ORDER BY (SELECT COUNT(*) FROM "matches" m WHERE m."groupId" = g."id") DESC, g."createdAt" ASC
  LIMIT 1
),
pairs AS (
  SELECT COALESCE(ga."addedByGroupId", (SELECT "id" FROM santi)) AS "groupId", ga."id" AS "gameId"
  FROM "games" ga
  UNION
  SELECT m."groupId", m."gameId" FROM "matches" m WHERE m."status" <> 'CANCELLED'
),
ranked AS (
  SELECT
    p."groupId",
    p."gameId",
    ROW_NUMBER() OVER (
      PARTITION BY p."groupId"
      ORDER BY
        (SELECT COUNT(*) FROM "matches" m
          WHERE m."groupId" = p."groupId" AND m."gameId" = p."gameId"
            AND m."status" = 'FINISHED' AND m."deleted" = false) DESC,
        ga."name" ASC
    ) - 1 AS "position"
  FROM pairs p
  JOIN "games" ga ON ga."id" = p."gameId"
  WHERE p."groupId" IS NOT NULL
)
INSERT INTO "group_games" ("groupId", "gameId", "position")
SELECT "groupId", "gameId", "position" FROM ranked;
