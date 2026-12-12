"use server";

import { redirect } from "next/navigation";
import { type CreateGroupInput, type CreateGroupResult, createGroup } from "@/modules/grupos";

/** Estado del formulario: el resultado y lo que escribió la persona. */
export type CreateGroupState = (CreateGroupResult & { values?: CreateGroupInput }) | null;

/** "Crear grupo" (HU-04): crea el grupo y lleva a su página. */
export async function createGroupAction(
  _previous: CreateGroupState,
  formData: FormData,
): Promise<CreateGroupState> {
  const input = { name: String(formData.get("name") ?? "") };
  const result = await createGroup(input);
  if (result.ok) redirect(`/grupos/${result.groupId}`);
  return { ...result, values: input };
}
