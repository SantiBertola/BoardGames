/**
 * Reglas del ingreso con Google (HU-02).
 *
 * TypeScript puro, como credentials.ts: se testea en google.test.ts.
 */

/** Pantallas desde donde se puede empezar el ingreso con Google. */
export const GOOGLE_SIGN_IN_ORIGINS = ["/ingresar", "/registrarme"] as const;
export type GoogleSignInOrigin = (typeof GOOGLE_SIGN_IN_ORIGINS)[number];

/** A qué pantalla volver si algo falla. Cualquier otro valor vuelve a "Ingresar". */
export function googleSignInOrigin(value: unknown): GoogleSignInOrigin {
  return GOOGLE_SIGN_IN_ORIGINS.find((origin) => origin === value) ?? "/ingresar";
}

export type GoogleClient = { clientId: string; clientSecret: string };

/**
 * Los datos del cliente OAuth de Google, o null si falta alguno.
 * En el CI no existen: ahí la app funciona igual, sin el botón de Google.
 */
export function googleClient(env: Record<string, string | undefined>): GoogleClient | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

/**
 * Mensaje para mostrar cuando el ingreso con Google vuelve con un error
 * (Better Auth lo manda en `?error=` a la pantalla de origen).
 */
export function googleSignInErrorMessage(error: string | undefined): string | undefined {
  // La persona apretó "Cancelar" en Google: no es un error, vuelve tranquila (criterio de la HU-02).
  if (!error || error === "access_denied") return undefined;
  // Ya hay una cuenta con ese email y contraseña, sin el email verificado: Better Auth
  // no la vincula, por seguridad (ver docs/adr/0005-vincular-cuentas-google.md).
  if (error === "account_not_linked")
    return "Ya tenés una cuenta con ese email. Ingresá con tu email y contraseña.";
  return "No pudimos ingresar con Google. Probá de nuevo.";
}
