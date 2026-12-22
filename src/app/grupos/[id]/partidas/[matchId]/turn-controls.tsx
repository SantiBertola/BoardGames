"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronsRight } from "lucide-react";
import type { MatchFormState } from "../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

/**
 * "Le toca a Juli" y "Pasar turno" (pedido de Santi el 2026-12-15). El turno se
 * guarda en la base: lo ven todos los celulares de la mesa.
 */
export function TurnControls({
  name,
  action,
}: {
  name: string;
  /** Null para el que no juega: solo mira de quién es el turno (2026-12-22). */
  action: (() => Promise<MatchFormState>) | null;
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(async () => (action ? action() : null), { error: CONNECTION_ERROR }),
    null,
  );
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
        {action && (
          <button
            type="submit"
            disabled={pending}
            className="flex h-12 flex-none items-center gap-1.5 rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-60"
          >
            Pasar turno
            <ChevronsRight aria-hidden className="size-5" />
          </button>
        )}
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
 *
 * Solo si hay conexión: si `refresh()` falla, Next recarga la página entera, y sin
 * red el celular quedaba en blanco (prueba de usuario del 2026-12-17). Por eso
 * antes pide un archivo chiquito de la app; si no llega, espera a la próxima vuelta
 * y la pantalla sigue como estaba.
 */
export function LiveRefresh({ seconds = 8 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      if (await isOnline()) router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}

async function isOnline(): Promise<boolean> {
  try {
    const response = await fetch("/manifest.webmanifest", {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
