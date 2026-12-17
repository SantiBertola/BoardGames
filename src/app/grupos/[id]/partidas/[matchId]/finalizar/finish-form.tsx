"use client";

import { useActionState, useEffect, useState } from "react";
import { Equal, GripVertical, Hand } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MatchFormState } from "../../actions";
import { useDragReorder } from "../../use-drag-reorder";
import { moveTo } from "../orden/seating";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

export type FinishPlayer = { playerId: string; name: string };

/**
 * Finalizar (HU-15, boceto 3 · A "tocar en orden", con arrastrar; sin el aviso
 * "¿Te equivocaste?", que Santi pidió sacar el 2026-12-15): se toca a los
 * jugadores en el orden en que terminaron y van subiendo a la lista. Ya cargados,
 * cada fila se arrastra desde las rayitas para corregir un toque sin querer. El
 * empate se marca o se quita en la fila. El puntaje del juego (puntos de victoria)
 * se ve siempre, en cada fila, y es opcional.
 *
 * Cuando están todos, aparecen los puntos de tabla: los calcula el servidor con la
 * misma función que los guarda, así nadie se sorprende con el empate.
 *
 * La reusa la partida ya jugada (HU-20), con otro botón y los datos de armar y la
 * fecha en `children` (campos ocultos).
 */
export function FinishForm({
  players,
  action,
  preview,
  submitLabel = "Confirmar resultado",
  children,
}: {
  players: FinishPlayer[];
  action: (state: MatchFormState, formData: FormData) => Promise<MatchFormState>;
  preview: (positions: number[]) => Promise<number[] | null>;
  submitLabel?: string;
  children?: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, { error: CONNECTION_ERROR }),
    null,
  );
  const [order, setOrder] = useState<string[]>([]);
  const [tied, setTied] = useState<string[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [points, setPoints] = useState<{ key: string; values: number[] | null } | null>(null);

  const names = new Map(players.map((player) => [player.playerId, player.name]));
  const missing = players.filter((player) => !order.includes(player.playerId));
  const complete = missing.length === 0;
  const positions = positionsOf(order, tied);
  const positionsKey = positions.join(",");

  const move = (playerId: string, to: number) =>
    setOrder((current) => moveTo(current, playerId, to));
  const { dragging, handleProps } = useDragReorder(order, move);

  // Con todos cargados, se piden los puntos de tabla de estas posiciones.
  useEffect(() => {
    if (!complete) return;
    let current = true;
    preview(positionsKey.split(",").map(Number))
      .then((values) => {
        if (current) setPoints({ key: positionsKey, values });
      })
      // Sin conexión no se ven los puntos, pero la pantalla sigue andando.
      .catch(() => {
        if (current) setPoints({ key: positionsKey, values: null });
      });
    return () => {
      current = false;
    };
  }, [complete, positionsKey, preview]);
  const shownPoints = complete && points?.key === positionsKey ? points.values : null;

  function toggleTie(playerId: string) {
    setTied((current) =>
      current.includes(playerId) ? current.filter((id) => id !== playerId) : [...current, playerId],
    );
  }

  function restart() {
    setOrder([]);
    setTied([]);
  }

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-4">
      {children}
      {/* Lo que se manda: el orden y los empates (los puntajes van en cada casillero). */}
      <div hidden>
        {order.map((playerId, index) => (
          <span key={playerId}>
            <input type="hidden" name="order" value={playerId} />
            {index > 0 && tied.includes(playerId) && (
              <input type="hidden" name="tied" value={playerId} />
            )}
          </span>
        ))}
      </div>

      {/* Mientras se cargan, la instrucción; ya completos, nada (Santi, 2026-12-15). */}
      {!complete && (
        <p className="flex gap-2 text-sm text-muted-foreground">
          <Hand aria-hidden className="mt-0.5 size-4 flex-none" />
          Tocá a los jugadores en el orden en que terminaron.
        </p>
      )}

      {order.length > 0 && (
        <ol
          aria-label="Posiciones"
          className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
        >
          {order.map((playerId, index) => {
            const name = names.get(playerId) ?? "";
            const isTied = index > 0 && tied.includes(playerId);
            const previous = index > 0 ? names.get(order[index - 1]) : null;
            return (
              <li
                key={playerId}
                className={cn(
                  "flex flex-col border-t border-border first:border-t-0",
                  dragging === playerId && "bg-secondary",
                )}
              >
                {isTied && (
                  <span className="flex h-8 items-center gap-1.5 bg-gold/20 px-3 text-xs font-bold text-primary">
                    <Equal aria-hidden className="size-3.5" />
                    Empate con {previous}
                    <button
                      type="button"
                      onClick={() => toggleTie(playerId)}
                      className="ml-auto h-8 px-1 font-semibold text-muted-foreground"
                      aria-label={`Quitar el empate de ${name}`}
                    >
                      Quitar
                    </button>
                  </span>
                )}
                <span className="flex min-h-14 items-center gap-2 pr-1 pl-3">
                  <span
                    className={cn(
                      "flex size-8 flex-none items-center justify-center rounded-full text-sm font-bold",
                      positions[index] === 1
                        ? "bg-gold text-gold-foreground"
                        : "bg-secondary text-primary",
                    )}
                  >
                    <span className="sr-only">Posición </span>
                    {positions[index]}
                  </span>
                  {/* El empate va debajo del nombre, para que el nombre tenga todo el
                      ancho (bocetos de los nombres largos, opción C, Santi 2026-12-17). */}
                  <span className="flex min-w-0 flex-1 flex-col items-start">
                    <span className="max-w-full truncate font-bold">{name}</span>
                    {index > 0 && !isTied && (
                      <button
                        type="button"
                        onClick={() => toggleTie(playerId)}
                        aria-label={`${name} empató con ${previous}`}
                        className="-my-1 flex max-w-full min-h-8 items-center gap-1 text-xs font-bold text-primary"
                      >
                        <Equal aria-hidden className="size-3.5 flex-none" />
                        <span className="truncate">Empató con {previous}</span>
                      </button>
                    )}
                  </span>
                  <input
                    name={`score-${playerId}`}
                    value={scores[playerId] ?? ""}
                    onChange={(event) =>
                      setScores((all) => ({ ...all, [playerId]: event.target.value }))
                    }
                    inputMode="numeric"
                    placeholder="PV"
                    aria-label={`Puntos de victoria de ${name}`}
                    className="h-10 w-14 flex-none rounded-lg border border-input bg-background text-center text-base"
                  />
                  <span className="w-7 flex-none text-right text-sm font-bold text-primary">
                    {shownPoints ? `+${shownPoints[index]}` : ""}
                  </span>
                  <button
                    type="button"
                    aria-label={`Mover a ${name}`}
                    {...handleProps(playerId)}
                    className="flex size-11 flex-none cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground active:cursor-grabbing"
                  >
                    <GripVertical aria-hidden className="size-5" />
                  </button>
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {!complete ? (
        <section aria-labelledby="faltan" className="flex flex-col gap-2">
          <h3
            id="faltan"
            className="font-sans text-xs font-bold tracking-wider text-muted-foreground uppercase"
          >
            Faltan
          </h3>
          <ul className="flex flex-wrap gap-2">
            {missing.map((player) => (
              <li key={player.playerId}>
                <button
                  type="button"
                  onClick={() => setOrder((current) => [...current, player.playerId])}
                  className="flex h-11 items-center gap-2 rounded-full border border-border bg-card py-0 pr-4 pl-1.5 text-[15px] font-semibold"
                >
                  <span
                    aria-hidden
                    className="flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary"
                  >
                    {player.name[0]}
                  </span>
                  {player.name}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            Si dos empataron, tocá &quot;Empató con…&quot; debajo del segundo después de sumarlo.
          </p>
        </section>
      ) : (
        <p className="text-sm text-muted-foreground">
          El casillero es el puntaje del juego (puntos de victoria): es opcional y no cambia la
          tabla.
          {!shownPoints &&
            points?.key === positionsKey &&
            " Los puntos de tabla todavía no se calculan."}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 mt-auto flex flex-col gap-1 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {state?.error && (
          <p role="alert" className="pb-1 text-sm font-medium text-destructive">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending || !complete}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground disabled:opacity-50"
        >
          {submitLabel}
        </button>
        {order.length > 0 && (
          <button
            type="button"
            onClick={restart}
            className="flex h-10 items-center justify-center text-sm font-semibold text-muted-foreground"
          >
            Empezar de nuevo
          </button>
        )}
      </div>
    </form>
  );
}

/**
 * Las posiciones para mostrar mientras se cargan: la misma regla que
 * `positionsFromOrder` del dominio (que no se importa en el navegador); la que se
 * guarda la calcula el servidor.
 */
function positionsOf(order: readonly string[], tied: readonly string[]): number[] {
  const positions: number[] = [];
  order.forEach((playerId, index) => {
    positions.push(index > 0 && tied.includes(playerId) ? positions[index - 1] : index + 1);
  });
  return positions;
}
