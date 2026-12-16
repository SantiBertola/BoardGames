/**
 * Lo que jugó cada jugador, para reconocerse en "¿Sos alguno de estos
 * jugadores?" (HU-06, opción C elegida por Santi el 2026-12-16): cuántas
 * partidas, cuántas ganó y a qué fue la última.
 *
 * TypeScript puro: se testea sin base de datos (ver player-summary.test.ts).
 */

/** Una participación en una partida finalizada. */
export type FinishedParticipation = {
  playerId: string;
  position: number | null;
  gameId: string;
  playedAt: Date;
};

export type PlayerSummary = { matches: number; wins: number; lastGameId: string | null };

/**
 * Resume las participaciones por jugador. Ganar es terminar 1.º, también
 * empatado (igual que en la tabla, decidido por Santi el 2026-12-16).
 */
export function summarizeByPlayer(
  rows: readonly FinishedParticipation[],
): Record<string, PlayerSummary> {
  const summary: Record<string, PlayerSummary & { lastAt: number }> = {};
  for (const row of rows) {
    const current = (summary[row.playerId] ??= {
      matches: 0,
      wins: 0,
      lastGameId: null,
      lastAt: -Infinity,
    });
    current.matches += 1;
    if (row.position === 1) current.wins += 1;
    if (row.playedAt.getTime() > current.lastAt) {
      current.lastAt = row.playedAt.getTime();
      current.lastGameId = row.gameId;
    }
  }
  return Object.fromEntries(
    Object.entries(summary).map(([id, { matches, wins, lastGameId }]) => [
      id,
      { matches, wins, lastGameId },
    ]),
  );
}
