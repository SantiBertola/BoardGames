/**
 * Reglas para crear un grupo (HU-04).
 *
 * TypeScript puro: sin base de datos, sin Next ni React. Por eso se testea
 * fácil y rápido (ver group.test.ts).
 */

export const MAX_GROUP_NAME_LENGTH = 50;
export const MAX_PLAYER_NAME_LENGTH = 50;

/** El rol de un usuario dentro de un grupo (docs/03-acuerdos-de-trabajo.md, glosario). */
export type Role = "ADMIN" | "MEMBER";

export type CreateGroupInput = { name: string };
export type RenameGroupInput = { name: string };

/**
 * Si un rol puede cambiar los datos del grupo: el nombre (HU-32) y los
 * jugadores invitados (HU-08). Solo los administradores (docs/02-modelo-de-dominio.md).
 */
export function canEditGroup(role: Role): boolean {
  return role === "ADMIN";
}

export type GroupNameValidation = { ok: true; value: string } | { ok: false; error: string };

/** Saca los espacios de los costados y deja uno solo entre palabras. */
export function tidy(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function validateGroupName(name: string): GroupNameValidation {
  const value = tidy(name);
  if (value === "") return { ok: false, error: "Poné un nombre para el grupo." };
  if (value.length > MAX_GROUP_NAME_LENGTH)
    return {
      ok: false,
      error: `El nombre puede tener hasta ${MAX_GROUP_NAME_LENGTH} caracteres.`,
    };
  return { ok: true, value };
}

/**
 * El nombre del jugador que se le crea a quien arma el grupo: su nombre de usuario.
 * Los nombres que vienen de Google no pasan por nuestra validación, así que acá
 * se ordenan y se recortan por las dudas.
 */
export function playerNameForUser(userName: string): string {
  const name = tidy(userName).slice(0, MAX_PLAYER_NAME_LENGTH).trim();
  return name === "" ? "Jugador" : name;
}

/**
 * Todo lo que hay que guardar al crear un grupo: el grupo, la membresía de quien
 * lo crea (como administrador) y su jugador vinculado (docs/02-modelo-de-dominio.md).
 */
export type NewGroup = {
  name: string;
  createdById: string;
  membership: { userId: string; role: Role };
  player: { name: string; userId: string };
};

export function planNewGroup(name: string, creator: { id: string; name: string }): NewGroup {
  return {
    name,
    createdById: creator.id,
    membership: { userId: creator.id, role: "ADMIN" },
    player: { name: playerNameForUser(creator.name), userId: creator.id },
  };
}
