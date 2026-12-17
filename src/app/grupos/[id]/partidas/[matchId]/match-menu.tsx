"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Ban, Ellipsis, ListOrdered } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { MatchFormState } from "../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

/**
 * Los tres puntos de la partida (boceto "En curso · B"): una hoja que sube desde
 * abajo. En curso tiene "Cambiar el orden" (HU-14); sin comenzar y en curso,
 * "Cancelar partida" (HU-18), que siempre pide confirmación en la misma hoja.
 */
export function MatchMenu({
  gameName,
  orderHref,
  started,
  cancelAction,
}: {
  gameName: string;
  orderHref?: string;
  started: boolean;
  cancelAction: () => Promise<MatchFormState>;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    withConnectionError(cancelAction, { error: CONNECTION_ERROR }),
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
            <SheetTitle className="text-lg font-bold">
              ¿Cancelar la partida de {gameName}?
            </SheetTitle>
            <p className="text-sm text-muted-foreground">
              {started
                ? "No va a contar para la tabla ni el historial. No se puede deshacer."
                : "Se borra la partida armada: no va a aparecer en ningún lado. No se puede deshacer."}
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
              Sí, cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConfirming(false);
              }}
              className="flex h-12 items-center justify-center text-base font-semibold text-primary"
            >
              {started ? "No, seguir jugando" : "No, dejarla armada"}
            </button>
          </form>
        ) : (
          <>
            <SheetTitle className="text-lg font-bold">{gameName}</SheetTitle>
            <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {orderHref && (
                <li>
                  <Link
                    href={orderHref}
                    onClick={() => setOpen(false)}
                    className="flex min-h-14 items-center gap-3 px-4 font-semibold hover:bg-muted"
                  >
                    <ListOrdered aria-hidden className="size-5 text-primary" />
                    Cambiar el orden
                  </Link>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className="flex min-h-14 w-full items-center gap-3 px-4 font-semibold text-destructive hover:bg-muted"
                >
                  <Ban aria-hidden className="size-5" />
                  Cancelar partida
                </button>
              </li>
            </ul>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
