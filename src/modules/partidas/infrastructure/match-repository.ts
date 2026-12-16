import "server-only";
import { getDb } from "@/shared/db";
import type { MatchMode, MatchStatus, PieceColor, ResultRow, Seat } from "../domain/match";
import type { FinishedParticipation } from "../domain/player-summary";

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
  finishedAt: Date | null;
  turnPlayerId: string | null;
  createdAt: Date;
  participations: {
    playerId: string;
    seat: number | null;
    color: PieceColor | null;
    position: number | null;
    gameScore: number | null;
    standingPoints: number | null;
  }[];
};

const matchFields = {
  id: true,
  groupId: true,
  gameId: true,
  mode: true,
  status: true,
  playedAt: true,
  startedAt: true,
  finishedAt: true,
  turnPlayerId: true,
  createdAt: true,
  participations: {
    select: {
      playerId: true,
      seat: true,
      color: true,
      position: true,
      gameScore: true,
      standingPoints: true,
    },
  },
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

/** Las partidas finalizadas del grupo (el historial, HU-23), la más nueva primero. */
export async function findFinishedMatches(groupId: string): Promise<MatchRecord[]> {
  return getDb().match.findMany({
    where: { groupId, deleted: false, status: "FINISHED" },
    orderBy: [{ finishedAt: "desc" }, { createdAt: "desc" }],
    select: matchFields,
  });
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
            // El turno arranca con el que arranca (el lugar 1).
            data: {
              status: "IN_PROGRESS",
              startedAt: new Date(),
              turnPlayerId: seats[0]?.playerId,
            },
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

/**
 * "Pasar turno": solo si el turno sigue siendo de `from`. Si dos celulares lo
 * tocan a la vez, el segundo no hace nada (si no, se saltearía a alguien).
 * Devuelve false si no se cambió.
 */
export async function updateTurn(
  matchId: string,
  from: string | null,
  to: string,
): Promise<boolean> {
  const { count } = await getDb().match.updateMany({
    where: { id: matchId, status: "IN_PROGRESS", turnPlayerId: from },
    data: { turnPlayerId: to },
  });
  return count > 0;
}

/**
 * Guarda el resultado y pasa la partida a "finalizada" con la hora de fin, todo
 * en una transacción. Devuelve false si la partida ya no estaba en curso (por
 * ejemplo, otro administrador la finalizó un segundo antes).
 */
export async function saveResult(
  matchId: string,
  rows: (ResultRow & { standingPoints: number | null })[],
): Promise<boolean> {
  return getDb().$transaction(async (tx) => {
    const { count } = await tx.match.updateMany({
      where: { id: matchId, status: "IN_PROGRESS" },
      data: { status: "FINISHED", finishedAt: new Date(), turnPlayerId: null },
    });
    if (count === 0) return false;
    for (const { playerId, position, gameScore, standingPoints } of rows) {
      await tx.participation.update({
        where: { matchId_playerId: { matchId, playerId } },
        data: { position, gameScore, standingPoints },
      });
    }
    return true;
  });
}

/**
 * Cancela una partida (HU-18): solo si sigue sin comenzar o en curso. Devuelve
 * false si ya no estaba (por ejemplo, otro administrador la finalizó antes).
 */
export async function markCancelled(matchId: string): Promise<boolean> {
  const { count } = await getDb().match.updateMany({
    where: { id: matchId, status: { in: ["SETUP", "IN_PROGRESS"] } },
    data: { status: "CANCELLED", turnPlayerId: null },
  });
  return count > 0;
}

/** Cuántas partidas finalizadas tiene el grupo ("5 jugadores · 12 partidas", HU-06). */
export async function countFinishedMatches(groupId: string): Promise<number> {
  return getDb().match.count({ where: { groupId, deleted: false, status: "FINISHED" } });
}

/** Todas las participaciones en partidas finalizadas del grupo, con el juego y la fecha. */
export async function findFinishedParticipations(
  groupId: string,
): Promise<FinishedParticipation[]> {
  const rows = await getDb().participation.findMany({
    where: { match: { groupId, deleted: false, status: "FINISHED" } },
    select: { playerId: true, position: true, match: { select: { gameId: true, playedAt: true } } },
  });
  return rows.map(({ playerId, position, match }) => ({ playerId, position, ...match }));
}
