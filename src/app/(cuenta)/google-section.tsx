import { Suspense } from "react";
import {
  type GoogleSignInOrigin,
  googleSignInErrorMessage,
  isGoogleSignInEnabled,
} from "@/modules/identidad";
import { GoogleSignIn } from "./google-sign-in";

type Props = {
  origin: GoogleSignInOrigin;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * El bloque de Google de "Ingresar" y "Crear cuenta" (HU-02). Si Google no está
 * configurado (como en un entorno sin las variables), no se muestra nada.
 *
 * La pantalla se arma de antemano (es estática) y el posible `?error=` con el que
 * vuelve de Google se lee aparte, dentro de <Suspense>: mientras tanto se ve el
 * botón sin error. Así lo pide Next 16 (Cache Components).
 */
export function GoogleSection({ origin, searchParams }: Props) {
  if (!isGoogleSignInEnabled()) return null;
  return (
    <Suspense fallback={<GoogleSignIn origin={origin} />}>
      <GoogleSignInWithError origin={origin} searchParams={searchParams} />
    </Suspense>
  );
}

async function GoogleSignInWithError({ origin, searchParams }: Props) {
  const { error } = await searchParams;
  const message = googleSignInErrorMessage(typeof error === "string" ? error : undefined);
  return <GoogleSignIn origin={origin} error={message} />;
}
