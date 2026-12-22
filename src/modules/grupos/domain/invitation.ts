/**
 * Reglas de las invitaciones (HU-05: invitar con un link; HU-06: unirme y
 * elegir mi jugador). Ver docs/02-modelo-de-dominio.md, "Invitación", y
 * docs/bocetos/sprint-03-invitaciones.md.
 *
 * TypeScript puro, como group.ts: se testea sin base de datos (ver invitation.test.ts).
 */
import { MAX_PLAYER_NAME_LENGTH } from "./group";
import { PLAYER_NAME_TAKEN_ERROR, isPlayerNameTaken, validatePlayerName } from "./player";

/** Cuántos días sirve un link (backlog, HU-05). */
export const INVITATION_DAYS = 7;

/** Cuántos caracteres tiene el código del link. */
export const INVITATION_CODE_LENGTH = 10;

/** Las letras y números que puede tener un código: sin símbolos, para que el link no se rompa. */
export const INVITATION_CODE_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/**
 * Arma un código a partir de bytes al azar (los pone la infraestructura, con
 * `crypto`; conviene pasar de más). 62 símbolos en 10 lugares son unos 8 × 10¹⁷
 * links posibles: nadie llega a uno adivinando. Devuelve null si no alcanzaron.
 *
 * Los bytes de 248 para arriba se saltean: 248 es el múltiplo de 62 más cercano
 * a 256, y con ellos las primeras letras saldrían más seguido que las demás.
 */
export function invitationCodeFrom(randomBytes: Uint8Array): string | null {
  const usable = 248;
  const chars = Array.from(randomBytes)
    .filter((byte) => byte < usable)
    .slice(0, INVITATION_CODE_LENGTH)
    .map((byte) => INVITATION_CODE_ALPHABET[byte % INVITATION_CODE_ALPHABET.length]);
  return chars.length === INVITATION_CODE_LENGTH ? chars.join("") : null;
}

/** Si un texto tiene la forma de un código (para no ir a la base con cualquier cosa). */
export function isInvitationCode(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length === INVITATION_CODE_LENGTH &&
    [...value].every((char) => INVITATION_CODE_ALPHABET.includes(char))
  );
}

/** Hasta cuándo sirve un link creado en `now`. */
export function invitationExpiry(now: Date): Date {
  return new Date(now.getTime() + INVITATION_DAYS * 24 * 60 * 60 * 1000);
}

/** Si el link ya no sirve. */
export function isInvitationExpired(invitation: { expiresAt: Date }, now: Date): boolean {
  return invitation.expiresAt.getTime() <= now.getTime();
}

/**
 * Lo que eligió quien se une, en "¿Sos alguno de estos jugadores?": uno de los
 * invitados (con el nombre que escribió en la bienvenida, si lo cambió), o "No,
 * soy nuevo" con el nombre con el que va a jugar.
 */
export type JoinChoice = { playerId: string; rename?: string } | { newName: string };

/**
 * Lo que hay que guardar al unirse: vincular un invitado (y cambiarle el nombre,
 * si lo corrigió), o crear un jugador nuevo.
 */
export type JoinPlan = { link: string; rename?: string } | { create: string };

export type JoinValidation =
  { ok: true; plan: JoinPlan } | { ok: false; field?: "name"; error: string };

/**
 * Valida lo que eligió quien se une.
 * - Un invitado: tiene que ser uno de los invitados activos sin cuenta del grupo
 *   (un jugador ya vinculado no se puede elegir). Si en la bienvenida le cambió
 *   el nombre (pedido por Santi el 2026-12-22), el nuevo no puede repetir el de
 *   otro jugador; el suyo de antes no cuenta, así puede pasar de "fede" a "Fede".
 * - Nuevo: el nombre no puede repetir el de otro jugador del grupo, sin contar
 *   mayúsculas, espacios ni acentos (decidido por Santi el 2026-12-11).
 */
export function validateJoinChoice(
  choice: JoinChoice,
  group: {
    guestIds: readonly string[];
    playerNames: readonly string[];
    /** El nombre de cada invitado, por id: para saber si lo cambió. */
    guestNames?: Readonly<Record<string, string>>;
  },
): JoinValidation {
  if ("playerId" in choice) {
    if (!group.guestIds.includes(choice.playerId)) {
      return { ok: false, error: "Ese jugador ya no está disponible. Elegí otro." };
    }
    const current = group.guestNames?.[choice.playerId];
    if (choice.rename === undefined || current === undefined) {
      return { ok: true, plan: { link: choice.playerId } };
    }
    const name = validatePlayerName(choice.rename);
    if (!name.ok) return { ok: false, field: "name", error: name.error };
    if (name.value === current) return { ok: true, plan: { link: choice.playerId } };
    if (isPlayerNameTaken(name.value, withoutOne(group.playerNames, current))) {
      return { ok: false, field: "name", error: takenNameError(name.value) };
    }
    return { ok: true, plan: { link: choice.playerId, rename: name.value } };
  }
  const name = validatePlayerName(choice.newName);
  if (!name.ok) return { ok: false, field: "name", error: name.error };
  if (isPlayerNameTaken(name.value, group.playerNames)) {
    return { ok: false, field: "name", error: takenNameError(name.value) };
  }
  return { ok: true, plan: { create: name.value } };
}

/** La lista sin una aparición de `name` (el nombre de antes del que se lo cambia). */
function withoutOne(names: readonly string[], name: string): string[] {
  const index = names.indexOf(name);
  return index === -1 ? [...names] : [...names.slice(0, index), ...names.slice(index + 1)];
}

/** "Ya hay un Tomi en el grupo. Probá con otro, por ejemplo "Tomi G."." (boceto 4). */
export function takenNameError(name: string): string {
  const example = `${name} G.`;
  if (example.length > MAX_PLAYER_NAME_LENGTH) return PLAYER_NAME_TAKEN_ERROR;
  return `Ya hay un ${name} en el grupo. Probá con otro, por ejemplo "${example}".`;
}

/**
 * La invitación que quedó pendiente mientras alguien crea su cuenta o ingresa
 * (HU-06: "vuelvo a la invitación para aceptarla"). Se guarda en una cookie al
 * tocar "Crear mi cuenta" o "Ya tengo cuenta"; al terminar, `/` la ve y lo
 * manda de vuelta al link. Así funciona igual con email o con Google, sin
 * pasar la dirección de vuelta por cada pantalla.
 */
export const PENDING_INVITATION_COOKIE = "casigano-invitacion";

/** Una hora: alcanza para crear la cuenta, y después no lo vuelve a mandar al link. */
export const PENDING_INVITATION_MAX_AGE = 60 * 60;
