import "server-only";
import { listFinishedMatches } from "@/modules/partidas";
import { getMyGroup, listGroupPlayers } from "@/modules/grupos";
import { buildPlayerProfile } from "../domain/profile";

/** Un juego del perfil: su caja y lo que hizo el jugador ahí. */
export type ProfileGame = {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  matches: number;
  wins: number;
  points: number;
};

/** Lo que muestra el perfil de un jugador (HU-28). */
export type PlayerProfile = {
  playerId: string;
  name: string;
  isMe: boolean;
  /** Si es un invitado (sin cuenta): su círculo va en gris claro, como en Grupo. */
  isGuest: boolean;
  /** Su puesto en la tabla general, o null si todavía no jugó ninguna que cuente. */
  position: number | null;
  played: number;
  wins: number;
  points: number;
  /** El juego que más jugó, y los nombres de los que empatan con él. */
  favorite: (ProfileGame & { tiedWith: string[] }) | null;
  /** Donde más puntos de tabla suma por partida (con 3 partidas o más). */
  best: (ProfileGame & { average: number }) | null;
};

/**
 * El perfil de un jugador del grupo (HU-28): se calcula con las partidas
 * finalizadas, que se piden al módulo `partidas` por su API pública (ADR-0002).
 * También el de un desactivado, que sigue en la Tabla con sus partidas. Null si
 * no sos del grupo o el jugador no es de este grupo.
 */
export async function getPlayerProfile(
  groupId: string,
  playerId: string,
): Promise<PlayerProfile | null> {
  const group = await getMyGroup(groupId);
  if (!group) return null;
  const [finished, players] = await Promise.all([
    listFinishedMatches(groupId),
    listGroupPlayers(groupId),
  ]);
  const player = players.find((candidate) => candidate.id === playerId);
  if (!finished || !player) return null;

  // De la más nueva a la más vieja, para desempatar por la jugada más recién.
  const sorted = [...finished].sort(
    (a, b) => (b.finishedAt ?? b.playedAt).getTime() - (a.finishedAt ?? a.playedAt).getTime(),
  );
  const stats = buildPlayerProfile(
    sorted.map((match) => ({ ...match, gameId: match.game.id })),
    playerId,
  );
  const games = new Map(sorted.map((match) => [match.game.id, match.game]));
  const gameOf = <T extends { gameId: string }>({ gameId, ...rest }: T) => {
    const game = games.get(gameId);
    return {
      ...rest,
      id: gameId,
      name: game?.name ?? "Juego",
      thumbnailUrl: game?.thumbnailUrl ?? null,
    };
  };

  return {
    playerId,
    name: player.name,
    isMe: group.players.some((candidate) => candidate.isMe && candidate.id === playerId),
    isGuest: player.isGuest,
    position: stats.position,
    played: stats.played,
    wins: stats.wins,
    points: stats.points,
    favorite: stats.favorite
      ? {
          ...gameOf(stats.favorite),
          tiedWith: stats.favorite.tiedWith.map((id) => games.get(id)?.name ?? "Juego"),
        }
      : null,
    best: stats.best ? gameOf(stats.best) : null,
  };
}
