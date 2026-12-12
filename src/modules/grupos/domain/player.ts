/**
 * Reglas de los jugadores de un grupo (HU-08: agregar jugadores invitados).
 *
 * TypeScript puro, como group.ts: se testea sin base de datos (ver player.test.ts).
 */
import { MAX_PLAYER_NAME_LENGTH, tidy } from "./group";

export type AddGuestPlayerInput = { name: string };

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
 * La forma de comparar dos nombres: sin espacios de más y sin distinguir
 * mayúsculas, así "Juan", "juan" y " JUAN " son el mismo jugador.
 * Los acentos sí cuentan: "Ines" e "Inés" son distintos.
 * (❓ Provisorio: falta que Santi lo confirme.)
 */
export function nameKey(name: string): string {
  return tidy(name).toLocaleLowerCase("es");
}

/** Si ya hay un jugador con ese nombre entre los del grupo (activos o no). */
export function isPlayerNameTaken(name: string, existingNames: readonly string[]): boolean {
  const key = nameKey(name);
  return existingNames.some((existing) => nameKey(existing) === key);
}
