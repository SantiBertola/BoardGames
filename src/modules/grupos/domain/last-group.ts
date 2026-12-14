/**
 * El último grupo que usaste (HU-30): al abrir la app, `/` te lleva directo ahí.
 *
 * Se guarda en una cookie del navegador (decidido por Santi el 2026-12-14, ver
 * docs/bocetos/sprint-02.md): es lo más simple y no necesita tocar la base. La
 * contra: si cambiás de celular, la primera vez vas al primero de tu lista.
 *
 * TypeScript puro, como el resto del dominio: se testea sin navegador ni base
 * (ver last-group.test.ts).
 */

export const LAST_GROUP_COOKIE = "casigano-ultimo-grupo";

/** Un año: si no abrís la app en un año, la cookie se borra sola. */
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/**
 * A qué grupo ir al abrir la app: al último que usaste, si seguís siendo miembro;
 * si no (o si no hay cookie), al primero de tu lista. Null si no tenés grupos.
 */
export function pickGroupToOpen(
  myGroups: readonly { id: string }[],
  lastGroupId: string | undefined,
): string | null {
  if (lastGroupId && myGroups.some((group) => group.id === lastGroupId)) return lastGroupId;
  return myGroups[0]?.id ?? null;
}

/**
 * La cookie lista para guardar desde el navegador (`document.cookie = ...`).
 * - `Path=/`: la tiene que poder leer `/`, no solo las páginas del grupo.
 * - `SameSite=Lax`: viaja cuando abrís la app desde un link, pero no en pedidos
 *   que arman otros sitios.
 * No es un dato secreto (es el id de un grupo tuyo), así que no hace falta `HttpOnly`.
 */
export function lastGroupCookie(groupId: string): string {
  return `${LAST_GROUP_COOKIE}=${encodeURIComponent(groupId)}; Path=/; Max-Age=${ONE_YEAR_IN_SECONDS}; SameSite=Lax`;
}
