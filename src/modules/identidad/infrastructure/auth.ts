import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/shared/db";
import { APP_NAME } from "@/shared/app-info";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../domain/credentials";
import { googleClient } from "../domain/google";

/**
 * Configuración de Better Auth (ADR-0004).
 *
 * Lee del entorno:
 * - BETTER_AUTH_SECRET: firma las cookies de sesión (obligatoria en producción).
 * - BETTER_AUTH_URL: dirección pública de la app (en local, http://localhost:3000).
 * - GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET: el cliente OAuth "Casi Gano Web" (HU-02).
 *   Si faltan (como en el CI), Google no se registra y el botón no aparece.
 */
function createAuth() {
  const google = googleClient(process.env);
  return betterAuth({
    appName: APP_NAME,
    database: prismaAdapter(getDb(), { provider: "postgresql" }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      // Al registrarse, queda con la sesión iniciada (criterio de la HU-01).
      autoSignIn: true,
    },
    socialProviders: google
      ? {
          // Que Google pregunte siempre con qué cuenta entrar (útil si hay varias en el celular).
          google: { ...google, prompt: "select_account" },
        }
      : {},
    account: {
      accountLinking: {
        // Si alguien entra con Google y ya hay una cuenta con ese email, Better Auth
        // la vincula solo si ese email ya está verificado en CasiGano. Es el comportamiento
        // por defecto y lo dejamos así a propósito (ver docs/adr/0005-vincular-cuentas-google.md).
        enabled: true,
      },
    },
    // Las previews de Vercel tienen otra dirección: se aceptan como origen confiable.
    trustedOrigins: [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
      .filter((host): host is string => Boolean(host))
      .map((host) => `https://${host}`),
    // Permite que las Server Actions dejen la cookie de sesión en el navegador.
    // Tiene que ser el último plugin.
    plugins: [nextCookies()],
  });
}

type Auth = ReturnType<typeof createAuth>;
const globalForAuth = globalThis as unknown as { auth?: Auth };

/**
 * Se crea recién cuando se usa (y una sola vez), igual que getDb(): así el
 * build no necesita la base ni los secretos.
 */
export function getAuth(): Auth {
  if (!globalForAuth.auth) globalForAuth.auth = createAuth();
  return globalForAuth.auth;
}
