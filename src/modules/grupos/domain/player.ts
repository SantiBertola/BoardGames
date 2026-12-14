/**
 * Reglas de los jugadores de un grupo (HU-08: agregar jugadores invitados).
 *
 * TypeScript puro, como group.ts: se testea sin base de datos (ver player.test.ts).
 */
import { MAX_PLAYER_NAME_LENGTH, tidy } from "./group";

export type AddGuestPlayerInput = { name: string };
export type RenamePlayerInput = { name: string };

/**
 * Si se le puede cambiar el nombre a un jugador desde el grupo (HU-33): solo a
 * los invitados. El de un jugador con cuenta sale de su usuario.
 */
export function canRenamePlayer(player: { isGuest: boolean }): boolean {
  return player.isGuest;
}

export type PlayerNameValidation = { ok: true; value: string } | { ok: false; error: string };

export const PLAYER_NAME_TAKEN_ERROR = "Ya hay un jugador que se llama así.";

export function validatePlayerName(name: string): PlayerNameValidation {
  const value = tidy(name);
  if (value === "") return { ok: false, error: "Poné un nombre para el jugador." };
  if (value.length > MAX_PLAYER_NAME_LENGTH)
    return {
      ok: false,
      error: `El nombre puede tener hasta ${MAX_PLAYER_NAME_LENGTH} caracteres.`,
    };
  return { ok: true, value };
}

/**
 * La forma de comparar dos nombres para detectar repetidos: sin espacios de más,
 * sin distinguir mayúsculas y sin acentos. Así "Juan", " JUAN " e "Inés"/"Ines"
 * cuentan como el mismo nombre: en el celular es mucho más común olvidarse la
 * tilde que tener dos personas que solo se diferencian por ella (para eso está
 * el apodo o la inicial: "Ines G."). Solo sirve para comparar: el nombre se
 * guarda y se muestra tal cual lo escribieron.
 */
export function nameKey(name: string): string {
  return tidy(name)
    .normalize("NFD") // "é" → "e" + tilde suelta…
    .replace(/\p{Diacritic}/gu, "") // …y se saca la tilde.
    .toLocaleLowerCase("es");
}

/** Si ya hay un jugador con ese nombre entre los del grupo (activos o no). */
export function isPlayerNameTaken(name: string, existingNames: readonly string[]): boolean {
  const key = nameKey(name);
  return existingNames.some((existing) => nameKey(existing) === key);
}

/**
 * La lista de jugadores con el tuyo primero y los demás en el orden en que
 * venían (por nombre). Así, en la lista del grupo te encontrás enseguida.
 */
export function mePlayerFirst<T extends { isMe: boolean }>(players: readonly T[]): T[] {
  return [...players.filter((player) => player.isMe), ...players.filter((player) => !player.isMe)];
}
