import "server-only";
import { cache } from "react";
import { findAvatarUrls, getCurrentUser } from "@/modules/identidad";
import {
  type CreateGroupInput,
  type RenameGroupInput,
  type Role,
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
  changeMemberRole,
  type GroupDetail,
  type GroupPlayer,
  type GroupSummary,
  findAllPlayers,
  findGroupForMember,
  findGroupsOfUser,
  findLinkedPlayers,
  findPlayer,
  findPlayerNames,
  findRole,
  insertGroup,
  insertGuestPlayer,
  updateGroupName,
  updatePlayerName,
} from "../infrastructure/group-repository";

export type { GroupDetail, GroupPlayer, GroupSummary };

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

/**
 * Nombra administrador a la cuenta de un jugador, o le saca el rol (HU-07).
 * Solo los administradores, y nunca deja el grupo sin ninguno: lo chequea el
 * repositorio dentro de una transacción (ver `changeMemberRole`).
 */
export async function changeRole(
  groupId: string,
  playerId: string,
  newRole: Role,
): Promise<GroupFormResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, formError: "Tu sesión se cerró. Volvé a ingresar." };

  try {
    const check = await changeMemberRole(groupId, user.id, playerId, newRole);
    return check.ok ? { ok: true } : { ok: false, formError: check.error };
  } catch (error) {
    console.error("[grupos] Error al cambiar el rol", error);
    return { ok: false, formError: "Algo salió mal. Probá de nuevo en un rato." };
  }
}

/**
 * Los grupos del usuario con la sesión iniciada (vacío si no hay sesión).
 *
 * `cache` (de React) hace que, dentro de un mismo pedido, la consulta se haga una
 * sola vez aunque la pidan la barra de arriba y la página a la vez.
 */
export const listMyGroups = cache(async (): Promise<GroupSummary[]> => {
  const user = await getCurrentUser();
  if (!user) return [];
  return findGroupsOfUser(user.id);
});

/**
 * Un grupo del usuario con la sesión iniciada. Devuelve null si no existe o si
 * no es miembro: desde afuera no se puede saber si un grupo existe. Con `cache`,
 * igual que `listMyGroups`: la piden el marco del grupo y cada página.
 */
export const getMyGroup = cache(async (groupId: string): Promise<GroupDetail | null> => {
  const user = await getCurrentUser();
  if (!user) return null;
  return findGroupForMember(groupId, user.id);
});

/**
 * Todos los jugadores de un grupo, también los desactivados: los necesitan las
 * partidas, que siguen mostrando a quien ya no está. Vacío si no sos miembro.
 */
export const listGroupPlayers = cache(async (groupId: string): Promise<GroupPlayer[]> => {
  if (!(await getMyGroup(groupId))) return [];
  return findAllPlayers(groupId);
});

/**
 * La foto o el avatar de cada jugador del grupo con cuenta, por id de jugador
 * (docs/bocetos/sprint-03-fotos.md). Los invitados van siempre con su inicial
 * (4B), así que no están. Vacío si no sos miembro.
 */
export const getPlayerAvatars = cache(async (groupId: string): Promise<Record<string, string>> => {
  if (!(await getMyGroup(groupId))) return {};
  const players = await findLinkedPlayers(groupId);
  const urls = await findAvatarUrls(players.map((player) => player.userId));
  const avatars: Record<string, string> = {};
  for (const { playerId, userId } of players) {
    const url = urls.get(userId);
    if (url) avatars[playerId] = url;
  }
  return avatars;
});
