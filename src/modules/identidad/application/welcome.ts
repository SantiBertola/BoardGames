import "server-only";
import { cache } from "react";
import { getDb } from "@/shared/db";
import { validateDisplayName } from "../domain/credentials";
import { getCurrentUser } from "./account";

/**
 * La bienvenida de la primera vez (pedido de Santi el 2026-12-22): al crear la
 * cuenta o al entrar por primera vez, "¡Hola, Santino!" pregunta con qué nombre
 * jugás y te deja poner una foto, como al entrar con una invitación. Así nadie se
 * queda con el nombre completo que trae Google ("Santino Román").
 */

/** Si a quien tiene la sesión iniciada todavía le falta la bienvenida. */
export const needsWelcome = cache(async (): Promise<boolean> => {
  const user = await getCurrentUser();
  if (!user) return false;
  const row = await getDb().user.findUnique({
    where: { id: user.id },
    select: { welcomedAt: true },
  });
  return row !== null && row.welcomedAt === null;
});

export type WelcomeResult = { ok: true } | { ok: false; error: string };

/** "Seguir" en la bienvenida: guarda tu nombre y la da por hecha. */
export async function finishWelcome(name: string): Promise<WelcomeResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "Tu sesión se cerró. Volvé a ingresar." };
  const validation = validateDisplayName(name);
  if (!validation.ok) return validation;
  await getDb().user.update({
    where: { id: user.id },
    data: { name: validation.value, welcomedAt: new Date() },
  });
  return { ok: true };
}

/**
 * Al entrar a un grupo con una invitación, su bienvenida ("¡Hola, Fede!") ya
 * preguntó el nombre y la foto: si era la primera vez, ese nombre pasa a ser el
 * de la cuenta y no se le vuelve a preguntar.
 */
export async function welcomeFromInvitation(name: string): Promise<void> {
  const user = await getCurrentUser();
  const validation = validateDisplayName(name);
  if (!user || !validation.ok) return;
  await getDb().user.updateMany({
    where: { id: user.id, welcomedAt: null },
    data: { name: validation.value, welcomedAt: new Date() },
  });
}
