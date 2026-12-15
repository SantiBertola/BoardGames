import "server-only";
import { getDb } from "@/shared/db";
import type { MatchMode, MatchStatus, PieceColor, Seat } from "../domain/match";

/**
 * Acceso a las tablas del módulo partidas (matches y participations). Solo este
 * módulo las toca (ADR-0002): los juegos y los jugadores se piden a sus módulos.
 * Las partidas eliminadas (HU-22) no aparecen en ninguna consulta.
 */

export type MatchRecord = {
  id: string;
  groupId: string;
  gameId: string;
  mode: MatchMode;
  status: MatchStatus;
  playedAt: Date;
  startedAt: Date | null;
  createdAt: Date;
  participations: { playerId: string; seat: number | null; color: PieceColor | null }[];
};

const matchFields = {
  id: true,
  groupId: true,
  gameId: true,
  mode: true,
  status: true,
  playedAt: true,
  startedAt: true,
  createdAt: true,
  participations: { select: { playerId: true, seat: true, color: true } },
} as const;

export type NewMatch = {
  groupId: string;
  gameId: string;
  mode: MatchMode;
  createdById: string;
  playerIds: string[];
};

/** Guarda la partida "en preparación" con sus participaciones, todo junto. */
export async function insertMatch(match: NewMatch): Promise<{ id: string }> {
  return getDb().match.create({
    data: {
      groupId: match.groupId,
      gameId: match.gameId,
      mode: match.mode,
      createdById: match.createdById,
      participations: { create: match.playerIds.map((playerId) => ({ playerId })) },
    },
    select: { id: true },
  });
}

/** Una partida de un grupo, o null si no existe, es de otro grupo o fue eliminada. */
export async function findMatch(groupId: string, matchId: string): Promise<MatchRecord | null> {
  return getDb().match.findFirst({
    where: { id: matchId, groupId, deleted: false },
    select: matchFields,
  });
}

/**
 * Las partidas sin terminar de un grupo: primero las en curso (la más nueva
 * arriba) y después las en preparación.
 */
export async function findOpenMatches(groupId: string): Promise<MatchRecord[]> {
  const matches = await getDb().match.findMany({
    where: { groupId, deleted: false, status: { in: ["IN_PROGRESS", "SETUP"] } },
    orderBy: [{ startedAt: "desc" }, { createdAt: "desc" }],
    select: matchFields,
  });
  const inProgress = matches.filter((match) => match.status === "IN_PROGRESS");
  return [...inProgress, ...matches.filter((match) => match.status === "SETUP")];
}

/** Si el grupo ya terminó alguna partida (para "Todavía no jugaron ninguna partida"). */
export async function hasFinishedMatches(groupId: string): Promise<boolean> {
  const match = await getDb().match.findFirst({
    where: { groupId, deleted: false, status: "FINISHED" },
    select: { id: true },
  });
  return match !== null;
}

/**
 * Quiénes están en una partida en curso del grupo, y en cuál. Un jugador es de
 * un solo grupo, así que alcanza con mirar las del grupo.
 */
export async function findPlayersInProgress(
  groupId: string,
): Promise<{ playerId: string; matchId: string; gameId: string }[]> {
  const participations = await getDb().participation.findMany({
    where: { match: { groupId, deleted: false, status: "IN_PROGRESS" } },
    select: { playerId: true, match: { select: { id: true, gameId: true } } },
  });
  return participations.map(({ playerId, match }) => ({
    playerId,
    matchId: match.id,
    gameId: match.gameId,
  }));
}

/** Cuántas partidas terminó el grupo con cada juego (para mostrar primero los que más juega). */
export async function countFinishedByGame(groupId: string): Promise<Map<string, number>> {
  const counts = await getDb().match.groupBy({
    by: ["gameId"],
    where: { groupId, deleted: false, status: "FINISHED" },
    _count: { _all: true },
  });
  return new Map(counts.map((row) => [row.gameId, row._count._all]));
}

/**
 * Guarda la mesa (lugar y color de cada uno) y, si `start`, pasa la partida a
 * "en curso" con la hora de inicio. Todo en una transacción.
 *
 * Primero se borran los lugares y colores de antes: la base no deja que dos
 * jugadores compartan lugar o color ni por un instante (al intercambiar dos).
 *
 * Devuelve false si la partida ya no estaba en el estado esperado (por ejemplo,
 * otro administrador la comenzó o la canceló mientras tanto).
 */
export async function saveTable(
  matchId: string,
  seats: Seat[],
  options: { start: boolean },
): Promise<boolean> {
  const db = getDb();
  return db.$transaction(async (tx) => {
    const count = options.start
      ? (
          await tx.match.updateMany({
            where: { id: matchId, status: "SETUP" },
            data: { status: "IN_PROGRESS", startedAt: new Date() },
          })
        ).count
      : await tx.match.count({ where: { id: matchId, status: { in: ["SETUP", "IN_PROGRESS"] } } });
    if (count === 0) return false;
    await tx.participation.updateMany({ where: { matchId }, data: { seat: null, color: null } });
    for (const { playerId, seat, color } of seats) {
      await tx.participation.update({
        where: { matchId_playerId: { matchId, playerId } },
        data: { seat, color },
      });
    }
    return true;
  });
}
