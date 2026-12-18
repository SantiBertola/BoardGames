"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { MatchFormState } from "./actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

/** Cuánto queda a la vista el aviso, si nadie toca "Deshacer". */
const VISIBLE_MS = 7000;

/**
 * "Borraste la partida de Catan · Deshacer" (HU-22, boceto "Después de borrar · A"):
 * el aviso oscuro que aparece abajo, arriba de la barra, al volver a Partidas
 * después de borrar. Se va solo a los pocos segundos y saca `?borrada` de la
 * dirección, para que no vuelva a aparecer al recargar. "Deshacer" recupera la
 * partida en el momento.
 */
export function DeletedToast({
  gameName,
  restoreAction,
}: {
  gameName: string;
  restoreAction: () => Promise<MatchFormState>;
}) {
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pending) return;
    const timer = setTimeout(() => {
      setVisible(false);
      router.replace(pathname, { scroll: false });
    }, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [router, pathname, pending, error]);

  const undo = () =>
    startTransition(async () => {
      const result = await withConnectionError(restoreAction, { error: CONNECTION_ERROR })();
      if (result?.error) {
        setError(result.error);
        return;
      }
      setVisible(false);
      router.replace(pathname, { scroll: false });
    });

  if (!visible) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 mx-auto w-full max-w-md px-3">
      <div
        role="status"
        className="pointer-events-auto flex min-h-12 items-center gap-2.5 rounded-xl bg-foreground py-2 pr-2 pl-3.5 text-sm text-background shadow-lg"
      >
        <Trash2 aria-hidden className="size-4.5 flex-none" />
        <span className="min-w-0 flex-1">{error ?? `Borraste la partida de ${gameName}`}</span>
        <button
          type="button"
          onClick={undo}
          disabled={pending}
          className="flex h-10 flex-none items-center rounded-lg px-2.5 text-base font-bold text-gold disabled:opacity-60"
        >
          Deshacer
        </button>
      </div>
    </div>
  );
}
