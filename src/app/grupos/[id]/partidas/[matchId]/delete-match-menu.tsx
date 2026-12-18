"use client";

import { useActionState, useState } from "react";
import { Ellipsis, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { MatchFormState } from "../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

/**
 * Los tres puntos de una partida finalizada (HU-22, boceto "Dónde se borra · A"):
 * la misma hoja que en la partida en curso, con "Borrar partida" en rojo y debajo
 * cómo corregirla. Al tocarlo, la misma hoja pide confirmación.
 */
export function DeleteMatchMenu({
  gameName,
  deleteAction,
}: {
  gameName: string;
  deleteAction: () => Promise<MatchFormState>;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    withConnectionError(deleteAction, { error: CONNECTION_ERROR }),
    null,
  );

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setConfirming(false);
      }}
    >
      <SheetTrigger
        aria-label="Más opciones de la partida"
        className="-mt-2 -mr-2 flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
      >
        <Ellipsis aria-hidden className="size-6" />
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />
        {confirming ? (
          <form action={formAction} className="flex flex-col gap-3">
            <SheetTitle className="text-lg font-bold">¿Borrar la partida de {gameName}?</SheetTitle>
            <p className="text-sm text-muted-foreground">
              Deja de contar para la tabla y no aparece en el historial. Si te equivocaste, la
              recuperás en &quot;Partidas borradas&quot;.
            </p>
            {state?.error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {state.error}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="flex h-12 items-center justify-center rounded-xl bg-destructive text-base font-bold text-white disabled:opacity-60"
            >
              Sí, borrar
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConfirming(false);
              }}
              className="flex h-10 items-center justify-center text-base font-semibold text-muted-foreground"
            >
              No, dejarla
            </button>
          </form>
        ) : (
          <>
            <SheetTitle className="sr-only">{gameName}</SheetTitle>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-border bg-card px-4 font-bold text-destructive hover:bg-muted"
            >
              <Trash2 aria-hidden className="size-5" />
              Borrar partida
            </button>
            <p className="text-sm text-muted-foreground">
              ¿Se cargó mal? Borrala y cargala de nuevo con &quot;Cargar una partida ya
              jugada&quot;.
            </p>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
