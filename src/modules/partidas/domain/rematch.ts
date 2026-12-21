import type { PieceColor } from "./match";

/**
 * La revancha (boceto A de `docs/bocetos/sprint-03-revancha.*`, elegido por Santi
 * el 2026-12-21): desde el detalle de la última partida finalizada, "Jugar la
 * revancha" abre "Nueva partida" con los mismos jugadores, juego y modo ya
 * elegidos, y "¿Quién arranca?" viene con la mesa de la partida anterior.
 */

/** Lo de la partida anterior que importa para la revancha. */
export type RematchSource = {
  id: string;
  status: string;
  participants: readonly { playerId: string; seat: number | null; color: PieceColor | null }[];
};

/**
 * Si se ofrece la revancha de una partida: solo a un administrador, solo de una
 * finalizada, solo de la última que terminó el grupo (en una vieja no tiene
 * sentido) y si ninguno de sus jugadores está en otra partida armada o en curso
 * (así no se arma dos veces la misma revancha).
 */
export function canOfferRematch(
  match: RematchSource,
  context: {
    canManage: boolean;
    latestFinishedId: string | null;
    playersInOpenMatches: ReadonlySet<string>;
  },
): boolean {
  return (
    context.canManage &&
    match.status === "FINISHED" &&
    match.id === context.latestFinishedId &&
    !match.participants.some(({ playerId }) => context.playersInOpenMatches.has(playerId))
  );
}

/** Los participantes en el orden en que se sentaron; los que no tenían lugar, al final. */
function bySeatOrder<T extends { seat: number | null }>(participants: readonly T[]): T[] {
  return participants
    .map((participant, index) => ({ participant, index }))
    .sort(
      (a, b) =>
        (a.participant.seat ?? Infinity) - (b.participant.seat ?? Infinity) || a.index - b.index,
    )
    .map(({ participant }) => participant);
}

/**
 * Quiénes vienen elegidos en "Nueva partida": los de la partida anterior que
 * todavía se pueden elegir (siguen activos en el grupo y no están en otra
 * partida en curso), en el orden de la mesa.
 */
export function rematchPlayerIds(
  previous: RematchSource,
  choosable: ReadonlySet<string>,
): string[] {
  return bySeatOrder(previous.participants)
    .map(({ playerId }) => playerId)
    .filter((playerId) => choosable.has(playerId));
}

/**
 * La mesa de la revancha: los que ya jugaron se sientan como en la anterior, en
 * el mismo orden y con el mismo color; los que se suman van después, sin color.
 * Si la anterior no tenía mesa (una cargada después, HU-20), nadie tiene lugar
 * todavía y "¿Quién arranca?" arranca como en cualquier partida.
 */
export function rematchSeats(
  previous: RematchSource,
  playerIds: readonly string[],
): { playerId: string; seat: number | null; color: PieceColor | null }[] {
  const playing = new Set(playerIds);
  const seated = bySeatOrder(previous.participants).filter(
    ({ playerId, seat }) => playing.has(playerId) && seat !== null,
  );
  if (seated.length === 0) {
    return playerIds.map((playerId) => ({ playerId, seat: null, color: null }));
  }
  const kept = new Set(seated.map(({ playerId }) => playerId));
  const added = playerIds.filter((playerId) => !kept.has(playerId));
  return [
    ...seated.map(({ playerId, color }, index) => ({ playerId, seat: index + 1, color })),
    ...added.map((playerId, index) => ({
      playerId,
      seat: seated.length + index + 1,
      color: null,
    })),
  ];
}
