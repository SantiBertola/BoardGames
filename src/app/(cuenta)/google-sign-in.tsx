"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import type { GoogleSignInOrigin } from "@/modules/identidad";
import { googleSignInAction } from "./actions";
import { FormError } from "@/components/form-field";

type Props = {
  /** Pantalla a la que volver si la persona cancela o algo falla. */
  origin: GoogleSignInOrigin;
  /** Error con el que volvió de Google, ya traducido (o nada). */
  error?: string;
};

/**
 * "Continuar con Google" + el separador "o con tu email" (HU-02, ver docs/bocetos/sprint-01.md).
 * Es un formulario: al enviarlo, la Server Action manda a la persona a Google.
 */
export function GoogleSignIn({ origin, error }: Props) {
  return (
    <div className="mb-4 flex flex-col gap-4">
      <form action={googleSignInAction}>
        <input type="hidden" name="origin" value={origin} />
        <GoogleButton />
      </form>
      <FormError message={error} />
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />o con tu email
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}

function GoogleButton() {
  const { pending } = useFormStatus();
  return (
    // Colores del botón claro de las pautas de marca de Google: fondo blanco,
    // borde #747775 y texto #1F1F1F, con la "G" de cuatro colores sin modificar.
    <Button
      type="submit"
      variant="outline"
      disabled={pending}
      className="h-12 w-full gap-3 border-[#747775] bg-white text-base text-[#1F1F1F] hover:bg-[#F2F2F2] hover:text-[#1F1F1F]"
    >
      <GoogleLogo />
      {pending ? "Yendo a Google…" : "Continuar con Google"}
    </Button>
  );
}

/** Logo oficial de Google ("G" multicolor), tal cual lo publica Google. */
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="size-5">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
