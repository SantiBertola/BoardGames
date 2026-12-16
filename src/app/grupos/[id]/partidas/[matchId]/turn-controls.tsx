"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronsRight } from "lucide-react";
import type { MatchFormState } from "../actions";

/**
 * "Le toca a Juli" y "Pasar turno" (pedido de Santi el 2026-12-15). El turno se
 * guarda en la base: lo ven todos los celulares de la mesa.
 */
export function TurnControls({
  name,
  action,
}: {
  name: string;
  action: () => Promise<MatchFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      action={formAction}
      aria-label="Turno"
      className="flex w-full flex-col gap-1 rounded-2xl border border-border bg-card p-3"
    >
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1">
          <span className="block text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Turno
          </span>
          <span className="block truncate font-heading text-xl font-bold">Le toca a {name}</span>
        </p>
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 flex-none items-center gap-1.5 rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-60"
        >
          Pasar turno
          <ChevronsRight aria-hidden className="size-5" />
        </button>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}

/**
 * Vuelve a pedir la partida cada tanto, mientras la pantalla está a la vista: así
 * el turno que pasó otro celular aparece solo.
 */
export function LiveRefresh({ seconds = 8 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
