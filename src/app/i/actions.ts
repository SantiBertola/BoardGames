"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  PENDING_INVITATION_COOKIE,
  PENDING_INVITATION_MAX_AGE,
  isInvitationCode,
  joinGroupWithInvitation,
} from "@/modules/grupos";
import { welcomeFromInvitation } from "@/modules/identidad";
import { NEW_PLAYER } from "./new-player";

/**
 * "Crear mi cuenta" o "Ya tengo cuenta" desde una invitación (HU-06): guarda el
 * código en una cookie y lleva a la pantalla de siempre. Cuando termina de
 * entrar (con email o con Google), `/` ve la cookie y lo trae de vuelta al link.
 */
export async function signInFromInvitationAction(
  code: string,
  destination: "/registrarme" | "/ingresar",
): Promise<void> {
  if (isInvitationCode(code)) {
    (await cookies()).set(PENDING_INVITATION_COOKIE, code, {
      path: "/",
      maxAge: PENDING_INVITATION_MAX_AGE,
      sameSite: "lax",
      httpOnly: true,
    });
  }
  redirect(destination);
}

/** El error de "Unirme", si lo hubo: `field` dice si es del nombre. */
export type JoinState = { error: string; field?: "name"; name?: string } | null;

/**
 * "Entrar al grupo" o "Ahora no" en la bienvenida (HU-06; la bienvenida, pedida
 * por Santi el 2026-12-22). Con "Entrar al grupo" va el nombre que escribió (si
 * eligió un invitado y lo cambió, se lo cambia); "Ahora no" está solo para un
 * invitado y lo vincula con su nombre de antes. Un nuevo siempre escribe su
 * nombre (pedido por Santi el 2026-12-22). Si sale bien, borra la invitación
 * pendiente y lleva al inicio del grupo con el aviso de bienvenida (decidido por
 * Santi el 2026-12-16).
 */
export async function joinAction(
  code: string,
  _previous: JoinState,
  formData: FormData,
): Promise<JoinState> {
  const playerId = String(formData.get("playerId") ?? "");
  const name = String(formData.get("name") ?? "");
  if (playerId === "") return { error: 'Elegí quién sos, o "No, soy nuevo".' };
  const skip = formData.get("skip") !== null && playerId !== NEW_PLAYER;

  const result = await joinGroupWithInvitation(
    code,
    playerId === NEW_PLAYER ? { newName: name } : skip ? { playerId } : { playerId, rename: name },
  );
  if (!result.ok) return { error: result.error, field: result.field, name };

  // Si era su primera vez, el nombre que eligió acá es el de su cuenta, y no se
  // le vuelve a preguntar en "¡Hola!" (pedido de Santi el 2026-12-22).
  await welcomeFromInvitation(result.playerName);
  (await cookies()).delete(PENDING_INVITATION_COOKIE);
  redirect(`/grupos/${result.groupId}?bienvenida`);
}
