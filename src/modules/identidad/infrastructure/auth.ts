import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/shared/db";
import { APP_NAME } from "@/shared/app-info";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../domain/credentials";

/**
 * Configuración de Better Auth (ADR-0004).
 *
 * Lee del entorno:
 * - BETTER_AUTH_SECRET: firma las cookies de sesión (obligatoria en producción).
 * - BETTER_AUTH_URL: dirección pública de la app (en local, http://localhost:3000).
 */
function createAuth() {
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
