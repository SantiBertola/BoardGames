import "server-only";
import { getCurrentUser } from "@/modules/identidad";
import { type CreateGroupInput, planNewGroup, validateGroupName } from "../domain/group";
import {
  type GroupDetail,
  type GroupSummary,
  findGroupForMember,
  findGroupsOfUser,
  insertGroup,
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
