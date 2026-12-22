"use server";

import { redirect } from "next/navigation";
import { finishWelcome } from "@/modules/identidad";

/** El error de "Seguir", con lo que había escrito para no perderlo. */
export type WelcomeState = { error: string; name: string } | null;

/** "Seguir" en "¡Hola!": guarda el nombre y sigue al inicio de siempre. */
export async function finishWelcomeAction(
  _previous: WelcomeState,
  formData: FormData,
): Promise<WelcomeState> {
  const name = String(formData.get("name") ?? "");
  const result = await finishWelcome(name);
  if (!result.ok) return { error: result.error, name };
  redirect("/");
}
