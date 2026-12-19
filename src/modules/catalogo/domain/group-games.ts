/**
 * Reglas de la lista de juegos de cada grupo (HU-34, bocetos
 * `docs/bocetos/sprint-03-juegos-del-grupo.*`). TypeScript puro; se testea en
 * group-games.test.ts.
 *
 * El catálogo es uno solo, pero cada grupo ve sus juegos en su orden (también en
 * "Nueva partida"). Sacar un juego lo saca solo de la lista del grupo: sigue en
 * el catálogo y en las partidas jugadas.
 */

/**
 * El lugar de un juego que se suma a la lista: el primero (lo propuso Santi el
 * 2026-12-19: si lo agregaron, es que lo van a jugar). Los lugares van de menor
 * a mayor, así que es uno menos que el primero de ahora.
 */
export function positionForNewGame(positions: readonly number[]): number {
  return positions.length === 0 ? 0 : Math.min(...positions) - 1;
}

export type OrderValidation =
  | {
      ok: true;
      /**
       * Todos los juegos con su lugar nuevo, también los sacados: quedan en el
       * lugar que tenían entre los demás, así "Deshacer" los devuelve ahí.
       */
      positions: string[];
      removed: string[];
    }
  | { ok: false; error: string };

/**
 * "Listo" en "Ordenar": llegan los juegos en el orden nuevo y los que se sacaron
 * con el −. Entre las dos listas tienen que estar todos los juegos del grupo, una
 * vez cada uno; si no, la lista cambió mientras tanto (otro celular sumó o sacó
 * un juego) y se vuelve a abrir.
 */
export function validateOrder(
  current: readonly string[],
  order: readonly string[],
  removed: readonly string[],
): OrderValidation {
  const all = [...order, ...removed];
  const same =
    all.length === current.length &&
    new Set(all).size === all.length &&
    all.every((id) => current.includes(id));
  if (!same) {
    return { ok: false, error: "La lista de juegos cambió mientras tanto. Volvé a abrirla." };
  }
  const positions = [...order];
  for (const id of removed) {
    // Va detrás del que tenía arriba en la lista de antes (o primero, si no tenía).
    const before = current
      .slice(0, current.indexOf(id))
      .filter((other) => positions.includes(other));
    const anchor = before.at(-1);
    positions.splice(anchor === undefined ? 0 : positions.indexOf(anchor) + 1, 0, id);
  }
  return { ok: true, positions, removed: [...removed] };
}

/** "Sacaste Codenames", "Sacaste Codenames y Azul", "Sacaste Codenames, Azul y Catan". */
export function describeRemoved(names: readonly string[]): string {
  if (names.length === 0) return "";
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} y ${names.at(-1)}`;
  return `Sacaste ${list}`;
}
