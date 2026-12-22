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
 * Vuelve a pedir la partida cada 3 segundos (eran 8 hasta el 2026-12-22, cuando
 * la app pasó a San Pablo, al lado de la base), mientras la pantalla está a la
 * vista: así el turno, las tiradas y "Santi está cargando los resultados…" que
 * vienen de otro celular aparecen solos.
 *
 * Solo si hay conexión: si `refresh()` falla, Next recarga la página entera, y sin
 * red el celular quedaba en blanco (prueba de usuario del 2026-12-17). Por eso
 * antes pide un archivo chiquito de la app; si no llega, espera a la próxima vuelta
 * y la pantalla sigue como estaba.
 */
export function LiveRefresh({ seconds = 3 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    // Un refresco que sale mientras se abre otra pantalla (tocaste "Finalizar")
    // puede pisar esa navegación y dejarte acá: después de tocar un link, se
    // espera unos segundos antes de volver a refrescar.
    let lastLinkTap = 0;
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) {
        lastLinkTap = Date.now();
      }
    };
    document.addEventListener("click", onClick, true);
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      const recentTap = () => Date.now() - lastLinkTap < 10_000;
      if (recentTap()) return;
      // Se vuelve a mirar después de la consulta, que puede tardar.
      if ((await isOnline()) && !recentTap()) router.refresh();
    }, seconds * 1000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("click", onClick, true);
    };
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
