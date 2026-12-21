import "server-only";
import { listFinishedMatches } from "@/modules/partidas";
import { getMyGroup, listGroupPlayers, listMyGroups } from "@/modules/grupos";
import { buildPlayerProfile, relabelPlayer } from "../domain/profile";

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

  return {
    playerId,
    name: player.name,
    isMe: group.players.some((candidate) => candidate.isMe && candidate.id === playerId),
    isGuest: player.isGuest,
    ...assemble(finished, playerId),
  };
}

/** Tus números en un grupo, o en todos (`groupId` null), para "Vos". */
export type MyProfile = Pick<
  PlayerProfile,
  "position" | "played" | "wins" | "points" | "favorite" | "best"
> & { groupId: string | null; groupName: string | null };

/**
 * Tus perfiles para "Vos" (pedido de Santi el 2026-12-21): uno por cada grupo
 * tuyo, en el orden de "Tus grupos", y `all`, con tus partidas de todos tus
 * grupos sumadas. En `all` no hay puesto: cada grupo tiene su tabla. Las partidas
 * de cada grupo se piden al módulo `partidas` por su API pública (ADR-0002).
 */
export async function getMyProfiles(): Promise<{ all: MyProfile; groups: MyProfile[] }> {
  const myGroups = await listMyGroups();
  const perGroup = await Promise.all(
    myGroups.map(async ({ id }) => {
      const [group, finished] = await Promise.all([getMyGroup(id), listFinishedMatches(id)]);
      const me = group?.players.find((player) => player.isMe);
      return group && me && finished ? { group, me, finished } : null;
    }),
  );
  const found = perGroup.filter((entry) => entry !== null);

  const groups = found.map(({ group, me, finished }) => ({
    groupId: group.id,
    groupName: group.name,
    ...assemble(finished, me.id),
  }));
  // En cada grupo sos otro jugador: se renombra tu jugador con un id común.
  const ME = "yo";
  const merged = found.flatMap(({ me, finished }) =>
    relabelPlayer(gameMatches(finished), me.id, ME),
  );
  const all = { groupId: null, groupName: null, ...assemble(merged, ME), position: null };
  return { all, groups };
}

type FinishedMatch = NonNullable<Awaited<ReturnType<typeof listFinishedMatches>>>[number];

/** Las partidas con el `gameId` que pide el dominio. */
const gameMatches = (finished: readonly FinishedMatch[]) =>
  finished.map((match) => ({ ...match, gameId: match.game.id }));

/** Los números, el favorito y el mejor juego de `playerId` con esas partidas. */
function assemble(
  finished: readonly (FinishedMatch & { gameId?: string })[],
  playerId: string,
): Pick<PlayerProfile, "position" | "played" | "wins" | "points" | "favorite" | "best"> {
  // De la más nueva a la más vieja, para desempatar por la jugada más recién.
  const sorted = [...finished].sort(
    (a, b) => (b.finishedAt ?? b.playedAt).getTime() - (a.finishedAt ?? a.playedAt).getTime(),
  );
  const stats = buildPlayerProfile(gameMatches(sorted), playerId);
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
