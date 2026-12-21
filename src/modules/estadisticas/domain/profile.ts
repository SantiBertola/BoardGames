/**
 * El perfil de un jugador (HU-28, boceto A de docs/bocetos/sprint-03-perfil.md,
 * elegido por Santi el 2026-12-19): sus números, su juego favorito y su mejor
 * juego.
 *
 * Es TypeScript puro: recibe las partidas finalizadas del grupo y arma el perfil
 * de uno. No toca la base ni la pantalla.
 */
import { type MatchResult, buildStandings, countsForStandings } from "./standings";

/** Desde cuántas partidas de un juego cuenta para el "mejor juego" (lo dice la HU-28). */
export const MIN_MATCHES_FOR_BEST_GAME = 3;

/** Una partida finalizada con su juego. */
export type ProfileMatch = MatchResult & { gameId: string };

/** Lo que hizo un jugador en un juego. */
export type GameRecord = {
  gameId: string;
  matches: number;
  wins: number;
  points: number;
};

export type PlayerProfileStats = {
  /** Su puesto en la tabla general (por puntos), o null si no jugó ninguna que cuente. */
  position: number | null;
  played: number;
  wins: number;
  points: number;
  /** El juego que más jugó, o null si no jugó ninguno. */
  favorite: (GameRecord & { tiedWith: string[] }) | null;
  /** Donde más puntos de tabla suma por partida, entre los de 3 partidas o más. */
  best: (GameRecord & { average: number }) | null;
};

/**
 * Arma el perfil de `playerId`. Las partidas llegan de la más nueva a la más
 * vieja; solo cuentan las que cuentan para la tabla (las cooperativas no), así
 * los números son los mismos que en la Tabla.
 *
 * - **Favorito:** el juego con más partidas. Si empatan, el que jugó más
 *   recién, y `tiedWith` dice con cuáles empata (para "empatado con Splendor").
 * - **Mejor juego:** el de más puntos de tabla por partida, contando solo los
 *   juegos con 3 partidas o más. Con el mismo promedio, el de más partidas; si
 *   también empatan, el que jugó más recién.
 */
export function buildPlayerProfile(
  matches: readonly ProfileMatch[],
  playerId: string,
): PlayerProfileStats {
  const counted = matches.filter(countsForStandings);
  const row = buildStandings(counted).find((standing) => standing.playerId === playerId);

  // Por juego, en el orden en que lo jugó por última vez (el más reciente primero).
  const byGame = new Map<string, GameRecord>();
  for (const match of counted) {
    const me = match.participants.find((participant) => participant.playerId === playerId);
    if (!me) continue;
    const record = byGame.get(match.gameId) ?? {
      gameId: match.gameId,
      matches: 0,
      wins: 0,
      points: 0,
    };
    record.matches += 1;
    record.wins += me.position === 1 ? 1 : 0;
    record.points += me.standingPoints ?? 0;
    byGame.set(match.gameId, record);
  }
  const games = [...byGame.values()];

  // `sort` es estable: con el mismo número queda primero el jugado más recién.
  const [favorite] = [...games].sort((a, b) => b.matches - a.matches);
  const [best] = games
    .filter((game) => game.matches >= MIN_MATCHES_FOR_BEST_GAME)
    // Productos cruzados para no comparar decimales: 7/3 contra 9/4.
    .sort((a, b) => b.points * a.matches - a.points * b.matches || b.matches - a.matches);

  return {
    position: row?.position ?? null,
    played: row?.played ?? 0,
    wins: row?.wins ?? 0,
    points: row?.points ?? 0,
    favorite: favorite
      ? {
          ...favorite,
          tiedWith: games
            .filter((game) => game !== favorite && game.matches === favorite.matches)
            .map((game) => game.gameId),
        }
      : null,
    best: best ? { ...best, average: best.points / best.matches } : null,
  };
}

/** Los puntos por partida para leer: "3", "2,3" (con un decimal, si hace falta). */
export function formatAverage(average: number): string {
  return average.toLocaleString("es-AR", { maximumFractionDigits: 1 });
}

/**
 * Para sumar tus partidas de todos tus grupos en "Vos" (pedido de Santi el
 * 2026-12-21): en cada grupo sos otro jugador (otro id), así que antes de
 * juntarlas se renombra tu jugador de ese grupo con un id común (`as`). Los
 * demás quedan como están: en otro grupo nunca tienen tu id.
 */
export function relabelPlayer<T extends ProfileMatch>(
  matches: readonly T[],
  playerId: string,
  as: string,
): T[] {
  return matches.map((match) => ({
    ...match,
    participants: match.participants.map((participant) =>
      participant.playerId === playerId ? { ...participant, playerId: as } : participant,
    ),
  }));
}
