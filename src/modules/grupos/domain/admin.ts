/**
 * Reglas para nombrar administradores y sacarles el rol (HU-07).
 *
 * TypeScript puro, como group.ts: se testea sin base (ver admin.test.ts). El
 * servidor las vuelve a aplicar dentro de una transacción, con el grupo
 * bloqueado, para que dos administradores que se sacan el rol al mismo tiempo
 * no dejen el grupo sin ninguno.
 */
import type { Role } from "./group";

export const ONLY_ADMIN_ERROR =
  "Sos el único administrador. Para dejar de serlo, primero nombrá a otro: el grupo no puede quedar sin administradores.";

/** Si un administrador puede dejar de serlo: solo si queda otro (docs/02-modelo-de-dominio.md). */
export function canStopBeingAdmin(adminCount: number): boolean {
  return adminCount > 1;
}

export type RoleChange = {
  /** El rol de quien hace el cambio (null si no es miembro del grupo). */
  actorRole: Role | null;
  /**
   * El rol de a quién se lo cambian. null si no tiene membresía: un invitado
   * sin cuenta no puede ser administrador, porque no tiene con qué entrar.
   */
  targetRole: Role | null;
  /** El rol nuevo. */
  newRole: Role;
  /** Cuántos administradores tiene el grupo antes del cambio. */
  adminCount: number;
};

export type RoleChangeCheck = { ok: true; changed: boolean } | { ok: false; error: string };

/**
 * Si se puede hacer el cambio de rol. `changed: false` es que ya tenía ese rol
 * (por ejemplo, dos administradores nombraron a Tomi a la vez): no es un error,
 * pero no hay nada que guardar.
 */
export function checkRoleChange({
  actorRole,
  targetRole,
  newRole,
  adminCount,
}: RoleChange): RoleChangeCheck {
  if (actorRole !== "ADMIN") {
    return { ok: false, error: "Solo los administradores pueden cambiar quién es administrador." };
  }
  if (targetRole === null) {
    return { ok: false, error: "Solo se puede nombrar administrador a alguien con cuenta." };
  }
  if (targetRole === newRole) return { ok: true, changed: false };
  // Si el que pierde el rol es el único administrador, es el mismo que hace el
  // cambio (solo un administrador puede hacerlo): por eso el texto le habla a él.
  if (newRole === "MEMBER" && !canStopBeingAdmin(adminCount)) {
    return { ok: false, error: ONLY_ADMIN_ERROR };
  }
  return { ok: true, changed: true };
}
