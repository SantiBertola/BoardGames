"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";
import { PhotoEditor } from "@/app/cuenta/photo-editor";
import type { WelcomeState } from "./actions";

/** Los meeples a mano, los mismos de la bienvenida de la invitación. */
const WELCOME_PRESETS = ["ganador", "casi-gana", "calculador", "tramposo"] as const;

/**
 * "¡Hola, Santino!" (pedido de Santi el 2026-12-22): la misma bienvenida que al
 * entrar con una invitación siendo nuevo (docs/bocetos/sprint-03-bienvenida.md,
 * opción A), pero sin grupo. La foto es opcional y se guarda al elegirla; el
 * nombre es obligatorio y arranca vacío, como eligió Santi para los nuevos.
 */
export function WelcomeForm({
  accountName,
  avatarUrl,
  action,
}: {
  accountName: string;
  avatarUrl: string | null;
  action: (previous: WelcomeState, formData: FormData) => Promise<WelcomeState>;
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, (_previous, formData: FormData) => ({
      error: CONNECTION_ERROR,
      name: String(formData.get("name") ?? ""),
    })),
    null,
  );
  const [name, setName] = useState(state?.name ?? "");
  // El saludo, con el nombre de pila: "Santino Román" es "¡Hola, Santino!".
  const hello = accountName.split(" ")[0] ?? "";
  // El error del nombre se va apenas lo cambia.
  const nameError =
    state && state.error !== CONNECTION_ERROR && name === state.name ? state.error : undefined;

  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col items-center gap-4">
      <span className="h-2" />
      <h1 className="text-center text-3xl font-bold">{hello ? `¡Hola, ${hello}!` : "¡Hola!"}</h1>
      <p className="-mt-2 text-center text-sm text-muted-foreground">
        Antes de empezar, elegí cómo te van a ver tus amigos.
      </p>
      <PhotoEditor
        name={name || accountName}
        avatarUrl={avatarUrl}
        circleClassName="size-24 text-3xl"
        quickPresets={WELCOME_PRESETS}
        className="w-full gap-4"
      >
        <div className="w-full">
          <FormField
            name="name"
            label="¿Con qué nombre jugás?"
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={nameError}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Así te van a ver en la Tabla y en las partidas. La foto es opcional.
          </p>
        </div>
      </PhotoEditor>
      <FormError message={state?.error === CONNECTION_ERROR ? state.error : undefined} />
      <Button
        type="submit"
        disabled={pending}
        className="mt-auto h-12 w-full bg-gold text-base font-bold text-gold-foreground hover:bg-gold/90"
      >
        {pending ? "Guardando…" : "Seguir"}
      </Button>
    </form>
  );
}
