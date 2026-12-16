"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import {
  type Role,
  addGuestPlayer,
  changeRole,
  createGroup,
  getInvitationLink,
  renameGroup,
  renameGuestPlayer,
} from "@/modules/grupos";

/**
 * Estado de un formulario con un solo campo de nombre: el error (si hubo) y lo
 * que escribió la persona. `saved` avisa que se guardó, para que la edición en
 * el lugar (2d) vuelva a mostrar la fila.
 */
export type NameFormState = {
  fieldErrors?: { name?: string };
  formError?: string;
  values: { name: string };
  saved?: true;
} | null;

/** Los formularios de crear y renombrar el grupo usan el mismo estado. */
export type GroupNameState = NameFormState;
/** "Agregar jugador" también. */
export type AddPlayerState = NameFormState;

const nameFrom = (formData: FormData) => ({ name: String(formData.get("name") ?? "") });

/** "Crear grupo" (HU-04): crea el grupo y lleva a su inicio. */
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
 * "Guardar" el nombre nuevo del grupo (HU-32), editándolo ahí mismo en la hoja
 * "Tus grupos". Se queda en la misma página: `refresh()` vuelve a pedirle al servidor la
 * página y la barra de arriba, así el nombre nuevo aparece en los dos lados.
 * El id del grupo llega atado con `bind` desde la página, no desde un campo.
 */
export async function renameGroupAction(
  groupId: string,
  _previous: NameFormState,
  formData: FormData,
): Promise<NameFormState> {
  const input = nameFrom(formData);
  const result = await renameGroup(groupId, input);
  if (result.ok) {
    refresh();
    return { values: input, saved: true };
  }
  return { fieldErrors: result.fieldErrors, formError: result.formError, values: input };
}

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
    return { values: { name: "" }, saved: true };
  }
  return { fieldErrors: result.fieldErrors, formError: result.formError, values: input };
}

/**
 * "Guardar" el nombre nuevo de un invitado (HU-33), ahí mismo en la lista (2d).
 * El grupo y el jugador llegan atados con `bind` desde la página.
 */
export async function renameGuestPlayerAction(
  groupId: string,
  playerId: string,
  _previous: NameFormState,
  formData: FormData,
): Promise<NameFormState> {
  const input = nameFrom(formData);
  const result = await renameGuestPlayer(groupId, playerId, input);
  if (result.ok) {
    refresh();
    return { values: input, saved: true };
  }
  return { fieldErrors: result.fieldErrors, formError: result.formError, values: input };
}

/** El link de "Invitar amigos", listo para la hoja: el código y hasta cuándo sirve. */
export type InvitationLinkState = { code: string; expiresAt: string } | { error: string };

/**
 * "Invitar amigos" (HU-05): el link vigente del grupo, o uno nuevo si no hay.
 * La fecha viaja como texto: el navegador la escribe con su zona horaria.
 */
export async function invitationLinkAction(groupId: string): Promise<InvitationLinkState> {
  const result = await getInvitationLink(groupId);
  if (!result.ok) return { error: result.error };
  return { code: result.link.code, expiresAt: result.link.expiresAt.toISOString() };
}

/** Estado de la hoja de un integrante (HU-07): el error, si hubo. */
export type RoleFormState = { error?: string; saved?: true } | null;

/**
 * "Nombrar administrador", "Sacarle el rol de administrador" y "Dejar de ser
 * administrador" (HU-07), desde la hoja de cada integrante en Grupo. El grupo,
 * el jugador y el rol nuevo llegan atados con `bind` desde la página. Al
 * guardar, `refresh()` vuelve a pedir la lista (y tus permisos, si te lo sacaste).
 */
export async function changeRoleAction(
  groupId: string,
  playerId: string,
  role: Role,
): Promise<RoleFormState> {
  const result = await changeRole(groupId, playerId, role);
  if (result.ok) {
    refresh();
    return { saved: true };
  }
  return { error: result.formError };
}
