import "server-only";
import { getCurrentUser } from "@/modules/identidad";
import {
  type CreateGroupInput,
  type RenameGroupInput,
  canEditGroup,
  planNewGroup,
  validateGroupName,
} from "../domain/group";
import {
  type AddGuestPlayerInput,
  PLAYER_NAME_TAKEN_ERROR,
  type RenamePlayerInput,
  canRenamePlayer,
  isPlayerNameTaken,
  validatePlayerName,
} from "../domain/player";
import {
  type GroupDetail,
  type GroupSummary,
  findGroupForMember,
  findGroupsOfUser,
  findPlayer,
  findPlayerNames,
  findRole,
  insertGroup,
  insertGuestPlayer,
  updateGroupName,
  updatePlayerName,
} from "../infrastructure/group-repository";

export type { GroupDetail, GroupSummary };

/** Resultado de crear un grupo: el id del grupo nuevo, o el error para mostrar. */
export type CreateGroupResult =
  | { ok: true; groupId: string }
  | { ok: false; fieldErrors?: { name?: string }; formError?: string };

/**
 * Crea un grupo (HU-04): quien lo crea queda como administrador y se le crea
 * su jugador en ese grupo.
 */
export async function createGroup(input: CreateGroupInput): Promise<CreateGroupResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, formError: "Tu sesión se cerró. Volvé a ingresar." };

  const validation = validateGroupName(input.name);
  if (!validation.ok) return { ok: false, fieldErrors: { name: validation.error } };

  try {
    const { id } = await insertGroup(planNewGroup(validation.value, user));
    return { ok: true, groupId: id };
  } catch (error) {
    console.error("[grupos] Error al crear el grupo", error);
    return { ok: false, formError: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

/** Resultado de un formulario de grupos: ok, o el error para mostrar. */
export type GroupFormResult =
  { ok: true } | { ok: false; fieldErrors?: { name?: string }; formError?: string };

/** Cambia el nombre de un grupo (HU-32). Solo los administradores. */
export async function renameGroup(
  groupId: string,
  input: RenameGroupInput,
): Promise<GroupFormResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, formError: "Tu sesión se cerró. Volvé a ingresar." };

  // Se vuelve a chequear acá, aunque la pantalla no le muestre la opción a un
  // miembro: cualquiera puede llamar a una Server Action a mano.
  const role = await findRole(groupId, user.id);
  if (!role || !canEditGroup(role)) {
    return { ok: false, formError: "Solo los administradores pueden cambiar el nombre." };
  }

  const validation = validateGroupName(input.name);
  if (!validation.ok) return { ok: false, fieldErrors: { name: validation.error } };

  try {
    await updateGroupName(groupId, validation.value);
    return { ok: true };
  } catch (error) {
    console.error("[grupos] Error al cambiar el nombre del grupo", error);
    return { ok: false, formError: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

/** Agrega un jugador invitado (sin cuenta) al grupo (HU-08). Solo los administradores. */
export async function addGuestPlayer(
  groupId: string,
  input: AddGuestPlayerInput,
): Promise<GroupFormResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, formError: "Tu sesión se cerró. Volvé a ingresar." };

  // Igual que en renameGroup: la regla se chequea en el servidor, no solo en la pantalla.
  const role = await findRole(groupId, user.id);
  if (!role || !canEditGroup(role)) {
    return { ok: false, formError: "Solo los administradores pueden agregar jugadores." };
  }

  const validation = validatePlayerName(input.name);
  if (!validation.ok) return { ok: false, fieldErrors: { name: validation.error } };

  try {
    // Primero, nuestra regla (sin distinguir mayúsculas). La base, por su lado,
    // frena el caso de dos personas agregando el mismo nombre a la vez.
    if (isPlayerNameTaken(validation.value, await findPlayerNames(groupId))) {
      return { ok: false, fieldErrors: { name: PLAYER_NAME_TAKEN_ERROR } };
    }
    if ((await insertGuestPlayer(groupId, validation.value)) === "taken") {
      return { ok: false, fieldErrors: { name: PLAYER_NAME_TAKEN_ERROR } };
    }
    return { ok: true };
  } catch (error) {
    console.error("[grupos] Error al agregar un jugador invitado", error);
    return { ok: false, formError: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

/** Un jugador invitado, para la pantalla de cambiarle el nombre (HU-33). */
export type GuestPlayerForEdit = { id: string; name: string; groupId: string };

/**
 * El invitado que un administrador quiere renombrar. Devuelve null si no hay
 * sesión, si no es administrador, si el jugador no es de ese grupo o si tiene cuenta.
 */
export async function getGuestPlayerForEdit(
  groupId: string,
  playerId: string,
): Promise<GuestPlayerForEdit | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const role = await findRole(groupId, user.id);
  if (!role || !canEditGroup(role)) return null;
  const player = await findPlayer(groupId, playerId);
  if (!player || !canRenamePlayer(player)) return null;
  return { id: player.id, name: player.name, groupId };
}

/** Cambia el nombre de un jugador invitado (HU-33). Solo los administradores. */
export async function renameGuestPlayer(
  groupId: string,
  playerId: string,
  input: RenamePlayerInput,
): Promise<GroupFormResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, formError: "Tu sesión se cerró. Volvé a ingresar." };

  const role = await findRole(groupId, user.id);
  if (!role || !canEditGroup(role)) {
    return { ok: false, formError: "Solo los administradores pueden cambiar nombres." };
  }

  const validation = validatePlayerName(input.name);
  if (!validation.ok) return { ok: false, fieldErrors: { name: validation.error } };

  try {
    const player = await findPlayer(groupId, playerId);
    if (!player || !canRenamePlayer(player)) {
      return { ok: false, formError: "Solo se les puede cambiar el nombre a los invitados." };
    }
    // Su propio nombre no cuenta: así se puede corregir "tomi" por "Tomi".
    if (isPlayerNameTaken(validation.value, await findPlayerNames(groupId, playerId))) {
      return { ok: false, fieldErrors: { name: PLAYER_NAME_TAKEN_ERROR } };
    }
    if ((await updatePlayerName(playerId, validation.value)) === "taken") {
      return { ok: false, fieldErrors: { name: PLAYER_NAME_TAKEN_ERROR } };
    }
    return { ok: true };
  } catch (error) {
    console.error("[grupos] Error al cambiar el nombre de un jugador", error);
    return { ok: false, formError: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

/** Los grupos del usuario con la sesión iniciada (vacío si no hay sesión). */
export async function listMyGroups(): Promise<GroupSummary[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  return findGroupsOfUser(user.id);
}

/**
 * Un grupo del usuario con la sesión iniciada. Devuelve null si no existe o si
 * no es miembro: desde afuera no se puede saber si un grupo existe.
 */
export async function getMyGroup(groupId: string): Promise<GroupDetail | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  return findGroupForMember(groupId, user.id);
}
