"use client";

import { useActionState, useState } from "react";
import { MinusCircle } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { AddGameState } from "../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

/**
 * "Sacar del grupo" en la ficha (HU-34, bocetos `sprint-03-juegos-del-grupo`,
 * sección 2, opción 1): el botón rojo con borde y una hoja que confirma y explica
 * que no se pierde nada, como "Cancelar partida".
 */
export function RemoveGameButton({
  gameName,
  action,
}: {
  gameName: string;
  action: () => Promise<AddGameState>;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, { error: CONNECTION_ERROR }),
    null,
  );
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card text-base font-bold text-destructive">
        <MinusCircle aria-hidden className="size-5" />
        Sacar del grupo
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />
        <form action={formAction} className="flex flex-col gap-3">
          <SheetTitle className="font-heading text-lg font-bold">
            ¿Sacar {gameName} de los juegos del grupo?
          </SheetTitle>
          <SheetDescription>
            Las partidas que jugaron quedan como están. Si lo buscan, vuelve con un toque.
          </SheetDescription>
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
            Sacar del grupo
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-12 items-center justify-center text-base font-semibold text-primary"
          >
            Cancelar
          </button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
