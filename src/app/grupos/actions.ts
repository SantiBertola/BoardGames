"use server";

import { redirect } from "next/navigation";
import { createGroup, renameGroup } from "@/modules/grupos";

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
