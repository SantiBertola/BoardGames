import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { isAPIError } from "better-auth/api";
import {
  type FieldErrors,
  type RegistrationInput,
  type SignInInput,
  validateRegistration,
  validateSignIn,
} from "../domain/credentials";
import { type GoogleSignInOrigin, googleClient } from "../domain/google";
import { getAuth } from "../infrastructure/auth";

/** Lo que el resto de la app sabe del usuario: solo lo necesario. */
export type CurrentUser = { id: string; name: string; email: string };

/** Resultado de un formulario: ok, o errores por campo y/o un error general. */
export type FormResult<T> =
  { ok: true } | { ok: false; fieldErrors?: FieldErrors<T>; formError?: string };

const UNEXPECTED_ERROR = "Algo salió mal. Probá de nuevo en un rato.";

/** Crea la cuenta con email y contraseña y deja la sesión iniciada (HU-01). */
export async function registerWithEmail(
  input: RegistrationInput,
): Promise<FormResult<RegistrationInput>> {
  const validation = validateRegistration(input);
  if (!validation.ok) return { ok: false, fieldErrors: validation.errors };

  try {
    await getAuth().api.signUpEmail({ body: validation.value, headers: await headers() });
    return { ok: true };
  } catch (error) {
    const code = isAPIError(error) ? error.body?.code : undefined;
    if (code === "USER_ALREADY_EXISTS" || code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
      return { ok: false, fieldErrors: { email: "Ya existe una cuenta con ese email." } };
    }
    console.error("[identidad] Error al registrar", error);
    return { ok: false, formError: UNEXPECTED_ERROR };
  }
}

/** Inicia sesión con email y contraseña (HU-01). */
export async function signInWithEmail(input: SignInInput): Promise<FormResult<SignInInput>> {
  const validation = validateSignIn(input);
  if (!validation.ok) return { ok: false, fieldErrors: validation.errors };

  try {
    await getAuth().api.signInEmail({ body: validation.value, headers: await headers() });
    return { ok: true };
  } catch (error) {
    if (isAPIError(error) && error.body?.code === "INVALID_EMAIL_OR_PASSWORD") {
      // A propósito no decimos cuál de los dos falló: así nadie puede averiguar
      // qué emails tienen cuenta.
      return { ok: false, formError: "El email o la contraseña no son correctos." };
    }
    console.error("[identidad] Error al ingresar", error);
    return { ok: false, formError: UNEXPECTED_ERROR };
  }
}

/** Si el ingreso con Google está disponible (en el CI, por ejemplo, no lo está). */
export function isGoogleSignInEnabled(): boolean {
  return googleClient(process.env) !== null;
}

/**
 * Empieza el ingreso con Google (HU-02) y devuelve la dirección de Google a la
 * que hay que mandar a la persona. Sirve tanto para ingresar como para crear la
 * cuenta: si no existe, Better Auth la crea con el nombre y el email de Google.
 *
 * Al volver de Google: si salió bien, va al inicio; si canceló o falló, vuelve a
 * la pantalla de origen con `?error=...`.
 */
export async function startGoogleSignIn(origin: GoogleSignInOrigin): Promise<string> {
  const { url } = await getAuth().api.signInSocial({
    body: { provider: "google", callbackURL: "/", errorCallbackURL: origin },
    headers: await headers(),
  });
  if (!url) throw new Error("Better Auth no devolvió la dirección de Google");
  return url;
}

/** Cierra la sesión actual (borra la sesión de la base y la cookie). */
export async function signOut(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() });
}

/**
 * El usuario con la sesión iniciada, o null si no hay sesión.
 * Es la única puerta a la sesión para el resto de la app (ADR-0004): si algún
 * día cambiamos Better Auth, se cambia acá adentro y nada más.
 *
 * Con `cache` (de React), la sesión se lee una sola vez por pedido aunque la
 * pidan el marco del grupo, la página y los casos de uso.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id, name, email };
});
