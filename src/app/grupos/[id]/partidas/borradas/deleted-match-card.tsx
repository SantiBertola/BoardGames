"use client";

import Image from "next/image";
import { useActionState } from "react";
import { Undo2 } from "lucide-react";
import type { MatchFormState } from "../actions";
import { useInBrowser } from "../match-clock";
import { joinNames } from "../match-result";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";
import { deletedLine, formatShortDay } from "./deleted-line";

/**
 * Una partida borrada (HU-22): la foto del juego, "Catan", "Jueves 17 · ganó Lu ·
 * borrada por Santi" y "Recuperar". Al recuperarla, la lista se vuelve a pedir y
 * la partida deja de estar acá. El día se dibuja en el navegador (la zona del celular).
 */
export function DeletedMatchCard({
  gameName,
  imageUrl,
  day,
  winners,
  deletedBy,
  restoreAction,
}: {
  gameName: string;
  imageUrl: string | null;
  day: string;
  winners: string[];
  deletedBy: string | null;
  restoreAction: () => Promise<MatchFormState>;
}) {
  const inBrowser = useInBrowser();
  const [state, formAction, pending] = useActionState(
    withConnectionError(restoreAction, { error: CONNECTION_ERROR }),
    null,
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-2.5"
    >
      <div className="flex items-center gap-2.5">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            width={44}
            height={44}
            sizes="44px"
            className="size-11 flex-none object-contain"
          />
        ) : (
          <span aria-hidden className="size-11 flex-none rounded-lg bg-secondary" />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{gameName}</p>
          <p className="text-xs text-muted-foreground">
            {inBrowser &&
              deletedLine({
                day: formatShortDay(day),
                winners: joinNames(winners),
                severalWinners: winners.length > 1,
                deletedBy,
              })}
          </p>
        </div>
        <button
          type="submit"
          disabled={pending}
          aria-label={`Recuperar la partida de ${gameName}`}
          className="flex h-10 flex-none items-center gap-1 rounded-lg border border-border bg-card px-3 text-sm font-bold text-primary hover:bg-muted disabled:opacity-60"
        >
          <Undo2 aria-hidden className="size-4" />
          Recuperar
        </button>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
