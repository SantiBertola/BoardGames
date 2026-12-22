"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { GripVertical, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { moveTo } from "../../partidas/[matchId]/orden/seating";
import { useDragReorder } from "../../partidas/use-drag-reorder";
import type { AddGameState } from "../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

export type OrderGame = { id: string; name: string; thumbnail: React.ReactNode };

/**
 * La lista de "Ordenar los juegos" (HU-34, opción A): se arrastra desde las
 * rayitas (el mismo arrastre de "¿Quién arranca?") y el − rojo saca el juego de
 * la lista, sin confirmación: al tocar "Listo", en Juegos aparece "Sacaste
 * Codenames · Deshacer". Hasta "Listo" no se guarda nada.
 */
export function OrderGamesForm({
  games,
  cancelHref,
  action,
}: {
  games: OrderGame[];
  cancelHref: string;
  action: (state: AddGameState, formData: FormData) => Promise<AddGameState>;
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, { error: CONNECTION_ERROR }),
    null,
  );
  const [order, setOrder] = useState(() => games.map((game) => game.id));
  const [removed, setRemoved] = useState<string[]>([]);
  const byId = new Map(games.map((game) => [game.id, game]));
  const { dragging, handleProps, rowProps } = useDragReorder(order, (id, to) =>
    setOrder((current) => moveTo(current, id, to)),
  );

  function remove(id: string) {
    setOrder((current) => current.filter((gameId) => gameId !== id));
    setRemoved((current) => [...current, id]);
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {order.map((id) => (
        <input key={id} type="hidden" name="order" value={id} />
      ))}
      {removed.map((id) => (
        <input key={id} type="hidden" name="removed" value={id} />
      ))}

      <div className="-mt-2 flex items-center justify-between">
        <Link
          href={cancelHref}
          className="-ml-1 flex min-h-11 items-center px-1 text-base font-semibold text-primary"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="flex h-10 items-center rounded-xl bg-primary px-5 text-base font-bold text-primary-foreground disabled:opacity-60"
        >
          Listo
        </button>
      </div>
      <h2 className="text-2xl font-bold">Ordenar los juegos</h2>
      <p className="-mt-1 text-sm text-muted-foreground">
        Arrastrá desde las rayitas. Así se ven en Juegos y en &quot;Nueva partida&quot;.
      </p>
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}

      {order.length > 0 ? (
        <ol
          aria-label="Juegos del grupo"
          className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card"
        >
          {order.map((id) => {
            const game = byId.get(id);
            if (!game) return null;
            return (
              <li
                key={id}
                {...rowProps(id)}
                className={cn(
                  "flex min-h-16 items-center gap-2.5 bg-card pr-1 pl-2 first:rounded-t-2xl last:rounded-b-2xl",
                  dragging === id && "rounded-2xl",
                )}
              >
                <button
                  type="button"
                  onClick={() => remove(id)}
                  aria-label={`Sacar ${game.name} del grupo`}
                  className="flex size-10 flex-none items-center justify-center"
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-destructive text-white">
                    <Minus aria-hidden className="size-4" strokeWidth={3} />
                  </span>
                </button>
                {game.thumbnail}
                <span className="min-w-0 flex-1 truncate font-semibold">{game.name}</span>
                <button
                  type="button"
                  aria-label={`Mover ${game.name}`}
                  aria-describedby="como-mover-juegos"
                  {...handleProps(id)}
                  className="flex size-11 flex-none cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground active:cursor-grabbing"
                >
                  <GripVertical aria-hidden className="size-5" />
                </button>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">
          Sacaste todos los juegos. Tocá &quot;Listo&quot; para guardar o &quot;Cancelar&quot; para
          dejarlos.
        </p>
      )}
      <p id="como-mover-juegos" className="sr-only">
        Arrastralo, o usá las flechas para arriba y para abajo.
      </p>
    </form>
  );
}
