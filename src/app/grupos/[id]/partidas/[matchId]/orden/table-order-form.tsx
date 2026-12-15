"use client";

import { useActionState, useRef, useState } from "react";
import { GripVertical, Hand, Play, Shuffle } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { MatchFormState } from "../../actions";
import { type ColorSwatch, ColorDot, TableView } from "../../match-ui";
import { moveTo, rotateToFirst } from "./seating";

export type OrderPlayer = { playerId: string; name: string; color: string | null };
export type PaletteColor = ColorSwatch & { value: string };

/**
 * "¿Quién arranca?" (HU-14, bocetos "Después de Comenzar: la mesa" y "El color
 * de cada uno"). Se toca al que arranca y el resto se acomoda arrastrando desde
 * las rayitas; "Sortear quién arranca" lo elige al azar. Tocando el círculo de
 * color se elige el de sus fichas (opcional, sin repetir).
 *
 * La mesa chica de abajo muestra cómo quedan sentados. Al guardar, el orden y
 * los colores viajan en campos ocultos y el servidor los vuelve a validar.
 *
 * `starting`: si la partida todavía no empezó ("Empezar a jugar") o ya está en
 * curso y se cambia el orden desde su menú ("Guardar el orden").
 */
export function TableOrderForm({
  players,
  palette,
  gameName,
  imageUrl,
  starting,
  action,
}: {
  players: OrderPlayer[];
  palette: PaletteColor[];
  gameName: string;
  imageUrl: string | null;
  starting: boolean;
  action: (state: MatchFormState, formData: FormData) => Promise<MatchFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const [order, setOrder] = useState(() => players.map((player) => player.playerId));
  const [colors, setColors] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(players.map((player) => [player.playerId, player.color])),
  );
  const [picking, setPicking] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const drag = useRef<{ startY: number; rowHeight: number } | null>(null);

  const names = new Map(players.map((player) => [player.playerId, player.name]));
  const swatch = (playerId: string) => palette.find((c) => c.value === colors[playerId]) ?? null;
  const pickingName = picking ? names.get(picking) : "";

  function draw() {
    const winner = order[Math.floor(Math.random() * order.length)];
    setOrder((current) => rotateToFirst(current, winner));
  }

  function move(playerId: string, to: number) {
    setOrder((current) => moveTo(current, playerId, to));
  }

  // Arrastrar desde las rayitas: con el dedo o el mouse, la fila sigue al puntero
  // y cambia de lugar cada vez que pasa la mitad de la fila de al lado.
  function onPointerDown(event: React.PointerEvent<HTMLButtonElement>, playerId: string) {
    const row = event.currentTarget.closest("li");
    if (!row) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { startY: event.clientY, rowHeight: row.offsetHeight };
    setDragging(playerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLButtonElement>, playerId: string) {
    if (!drag.current || dragging !== playerId) return;
    const steps = Math.round((event.clientY - drag.current.startY) / drag.current.rowHeight);
    if (steps === 0) return;
    const from = order.indexOf(playerId);
    const to = Math.min(Math.max(from + steps, 0), order.length - 1);
    if (to === from) return;
    drag.current.startY += (to - from) * drag.current.rowHeight;
    move(playerId, to);
  }

  function endDrag() {
    drag.current = null;
    setDragging(null);
  }

  // Con el teclado: las flechas suben y bajan al jugador.
  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, playerId: string) {
    const from = order.indexOf(playerId);
    if (event.key === "ArrowUp" && from > 0) move(playerId, from - 1);
    else if (event.key === "ArrowDown" && from < order.length - 1) move(playerId, from + 1);
    else return;
    event.preventDefault();
  }

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-4">
      {order.map((playerId) => (
        <span key={playerId}>
          <input type="hidden" name="order" value={playerId} />
          <input type="hidden" name={`color-${playerId}`} value={colors[playerId] ?? ""} />
        </span>
      ))}

      <p className="flex gap-2 text-sm text-muted-foreground">
        <Hand aria-hidden className="mt-0.5 size-4 flex-none" />
        Tocá al que arranca y acomodá al resto en el orden en que juegan, arrastrando desde las
        rayitas. El círculo es el color de cada uno: es opcional.
      </p>

      <ol
        aria-label="Orden de la mesa"
        className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card"
      >
        {order.map((playerId, index) => {
          const name = names.get(playerId) ?? "";
          const color = swatch(playerId);
          return (
            <li
              key={playerId}
              className={cn(
                "flex min-h-14 items-center gap-2 pr-1 pl-3 transition-colors",
                dragging === playerId && "bg-secondary shadow-inner",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-8 flex-none items-center justify-center rounded-full text-sm font-bold",
                  index === 0 ? "bg-gold text-gold-foreground" : "bg-secondary text-primary",
                )}
              >
                {index + 1}
              </span>
              <button
                type="button"
                onClick={() => setOrder((current) => rotateToFirst(current, playerId))}
                aria-label={index === 0 ? `${name} arranca` : `Que arranque ${name}`}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-2 text-left font-bold"
              >
                <span className="truncate">{name}</span>
                {index === 0 && (
                  <span className="rounded-md bg-gold px-1.5 py-0.5 text-[11px] font-bold text-gold-foreground">
                    Arranca
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setPicking(playerId)}
                aria-label={
                  color ? `Color de ${name}: ${color.label}` : `Elegir el color de ${name}`
                }
                className="flex size-11 flex-none items-center justify-center rounded-lg hover:bg-muted"
              >
                {color ? (
                  <ColorDot color={color} />
                ) : (
                  <span className="block size-6 rounded-full border-2 border-dashed border-border" />
                )}
              </button>
              <button
                type="button"
                aria-label={`Mover a ${name}`}
                aria-describedby="como-mover"
                onPointerDown={(event) => onPointerDown(event, playerId)}
                onPointerMove={(event) => onPointerMove(event, playerId)}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={(event) => onKeyDown(event, playerId)}
                className="flex size-11 flex-none cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground active:cursor-grabbing"
              >
                <GripVertical aria-hidden className="size-5" />
              </button>
            </li>
          );
        })}
      </ol>
      <p id="como-mover" className="sr-only">
        Arrastralo, o usá las flechas para arriba y para abajo.
      </p>

      <button
        type="button"
        onClick={draw}
        className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card text-sm font-bold text-primary"
      >
        <Shuffle aria-hidden className="size-4.5" />
        Sortear quién arranca
      </button>

      <TableView
        seats={order.map((playerId) => ({
          playerId,
          name: names.get(playerId) ?? "",
          color: swatch(playerId),
        }))}
        gameName={gameName}
        imageUrl={imageUrl}
        size={200}
      />

      <div className="sticky bottom-0 -mx-4 mt-auto flex flex-col gap-1 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {state?.error && (
          <p role="alert" className="pb-1 text-sm font-medium text-destructive">
            {state.error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground disabled:opacity-60"
        >
          {starting && <Play aria-hidden className="size-5" />}
          {starting ? "Empezar a jugar" : "Guardar el orden"}
        </button>
      </div>

      <Sheet open={picking !== null} onOpenChange={(open) => !open && setPicking(null)}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />
          <SheetTitle className="text-lg font-bold">Color de {pickingName}</SheetTitle>
          <SheetDescription>Los apagados ya los eligió otro.</SheetDescription>
          <ul className="grid grid-cols-4 gap-x-1.5 gap-y-3">
            {palette.map((option) => {
              const takenBy = order.find(
                (playerId) => playerId !== picking && colors[playerId] === option.value,
              );
              const current = picking !== null && colors[picking] === option.value;
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    disabled={takenBy !== undefined}
                    aria-pressed={current}
                    onClick={() => {
                      if (picking) setColors((all) => ({ ...all, [picking]: option.value }));
                      setPicking(null);
                    }}
                    className="flex w-full flex-col items-center gap-1 rounded-xl py-1 text-xs font-medium disabled:opacity-35"
                  >
                    <span
                      className={cn(
                        "flex rounded-full",
                        current && "ring-2 ring-primary ring-offset-3",
                      )}
                    >
                      <ColorDot color={option} className="size-10" />
                    </span>
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={() => {
              if (picking) setColors((all) => ({ ...all, [picking]: null }));
              setPicking(null);
            }}
            className="flex h-11 items-center justify-center text-sm font-semibold text-muted-foreground"
          >
            Sin color
          </button>
        </SheetContent>
      </Sheet>
    </form>
  );
}
