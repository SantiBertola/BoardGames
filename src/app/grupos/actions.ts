"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { addGuestPlayer, createGroup, renameGroup, renameGuestPlayer } from "@/modules/grupos";

/**
 * Estado del formulario del nombre del grupo: el error y lo que escribió la persona.
 * Si sale bien no hay estado, porque la acción redirige.
 */
export type GroupNameState = {
  fieldErrors?: { name?: string };
  formError?: string;
  values: { name: string };
} | null;

const nameFrom = (formData: FormData) => ({ name: String(formData.get("name") ?? "") });

/** "Crear grupo" (HU-04): crea el grupo y lleva a su página. */
export async function createGroupAction(
  _previous: GroupNameState,
  formData: FormData,
): Promise<GroupNameState> {
  const input = nameFrom(formData);
  const result = await createGroup(input);
  if (result.ok) redirect(`/grupos/${result.groupId}`);
  return { fieldErrors: result.fieldErrors, formError: result.formError, values: input };
}

/**
 * "Guardar" el nombre nuevo (HU-32) y volver al grupo. El id del grupo llega
 * atado con `bind` desde la página, no desde un campo del formulario.
 */
export async function renameGroupAction(
  groupId: string,
  _previous: GroupNameState,
  formData: FormData,
): Promise<GroupNameState> {
  const input = nameFrom(formData);
  const result = await renameGroup(groupId, input);
  if (result.ok) redirect(`/grupos/${groupId}`);
  return { fieldErrors: result.fieldErrors, formError: result.formError, values: input };
}

/** Estado del formulario "Agregar jugador": el error y lo que quedó escrito en el campo. */
export type AddPlayerState = {
  fieldErrors?: { name?: string };
  formError?: string;
  values: { name: string };
} | null;

/**
 * "+" Agregar jugador invitado (HU-08). Se queda en la misma página: `refresh()`
 * vuelve a pedirle al servidor la lista de jugadores, y el campo queda vacío.
 */
export async function addGuestPlayerAction(
  groupId: string,
  _previous: AddPlayerState,
  formData: FormData,
): Promise<AddPlayerState> {
  const input = nameFrom(formData);
  const result = await addGuestPlayer(groupId, input);
  if (result.ok) {
    refresh();
    return { values: { name: "" } };
  }
  return { fieldErrors: result.fieldErrors, formError: result.formError, values: input };
}

/**
 * "Guardar" el nombre nuevo de un invitado (HU-33) y volver al grupo. El grupo y
 * el jugador llegan atados con `bind` desde la página.
 */
export async function renameGuestPlayerAction(
  groupId: string,
  playerId: string,
  _previous: GroupNameState,
  formData: FormData,
): Promise<GroupNameState> {
  const input = nameFrom(formData);
  const result = await renameGuestPlayer(groupId, playerId, input);
  if (result.ok) redirect(`/grupos/${groupId}`);
  return { fieldErrors: result.fieldErrors, formError: result.formError, values: input };
}
