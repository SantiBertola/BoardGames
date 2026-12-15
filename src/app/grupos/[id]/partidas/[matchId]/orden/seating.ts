/**
 * Cómo se mueve la gente en "¿Quién arranca?" (HU-14). Funciones puras, para la
 * pantalla: la regla de la mesa (que estén todos y los colores sin repetir) la
 * valida el servidor, en `arrangeTable` del módulo partidas.
 */

/**
 * Que arranque otro sin que nadie se cambie de silla: la ronda sigue igual y
 * solo cambia por quién empieza. [A, B, C, D] con C → [C, D, A, B].
 */
export function rotateToFirst(order: readonly string[], playerId: string): string[] {
  const index = order.indexOf(playerId);
  if (index <= 0) return [...order];
  return [...order.slice(index), ...order.slice(0, index)];
}

/** Lleva a un jugador a otro lugar de la lista (al arrastrarlo). */
export function moveTo(order: readonly string[], playerId: string, to: number): string[] {
  const rest = order.filter((id) => id !== playerId);
  const target = Math.min(Math.max(to, 0), rest.length);
  return [...rest.slice(0, target), playerId, ...rest.slice(target)];
}
