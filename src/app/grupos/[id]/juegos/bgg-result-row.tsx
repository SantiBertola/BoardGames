"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { AddGameState } from "./actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

/**
 * Una fila de "En BoardGameGeek" con su botón "Agregar" (boceto 4b). Si algo
 * falla (por ejemplo, BGG no responde), el error queda debajo, en la misma fila.
 */
export function BggResultRow({
  name,
  detail,
  thumbnail,
  action,
}: {
  name: string;
  detail: string;
  /** La foto, ya dibujada (a un componente de cliente no se le pasa una función). */
  thumbnail: React.ReactNode;
  action: () => Promise<AddGameState>;
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, { error: CONNECTION_ERROR }),
    null,
  );

  return (
    <form action={formAction} className="flex min-h-16 flex-col justify-center gap-1 px-3 py-2">
      <div className="flex items-center gap-3">
        {thumbnail}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{name}</span>
          {detail && <span className="text-sm text-muted-foreground">{detail}</span>}
        </span>
        <Button
          type="submit"
          variant="outline"
          disabled={pending}
          aria-label={`Agregar ${name}`}
          className="h-10 bg-card px-3 text-sm font-semibold text-primary"
        >
          {pending ? "Agregando…" : "Agregar"}
        </Button>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
