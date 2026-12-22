"use client";

import { useActionState, useState } from "react";
import { GripVertical, Hand, Minus, Play, Plus, Shuffle } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { MatchFormState } from "../../actions";
import { type ColorSwatch, ColorDot, TableView } from "../../match-ui";
import { useDragReorder } from "../../use-drag-reorder";
import { moveTo, rotateToFirst } from "./seating";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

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
 * Debajo de "Sortear quién arranca", el interruptor "Llevar los turnos"
 * (pedido de Santi el 2026-12-18, bocetos `sprint-03-turnos`, opción A):
 * prendido por defecto; apagado, la partida no muestra "Le toca a…" ni "Pasar turno".
 *
 * Debajo, "Anotar los dados" (pedido de Santi el 2026-12-19, bocetos
 * `sprint-03-dados`, sección 1): viene prendido si el juego usa dados, y
 * prendido se elige "Cuántos dados" se tiran juntos (de 1 a 3).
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
  tracksTurns: initialTracksTurns,
  dice,
  action,
}: {
  players: OrderPlayer[];
  palette: PaletteColor[];
  gameName: string;
  imageUrl: string | null;
  starting: boolean;
  tracksTurns: boolean;
  dice: { tracksDice: boolean; diceCount: number; gameUsesDice: boolean; min: number; max: number };
  action: (state: MatchFormState, formData: FormData) => Promise<MatchFormState>;
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, { error: CONNECTION_ERROR }),
    null,
  );
  const [order, setOrder] = useState(() => players.map((player) => player.playerId));
  const [colors, setColors] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(players.map((player) => [player.playerId, player.color])),
  );
  const [picking, setPicking] = useState<string | null>(null);
  const [tracksTurns, setTracksTurns] = useState(initialTracksTurns);
  const [tracksDice, setTracksDice] = useState(dice.tracksDice);
  const [diceCount, setDiceCount] = useState(dice.diceCount);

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

  const { dragging, handleProps, rowProps } = useDragReorder(order, move);

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-4">
      {order.map((playerId) => (
        <span key={playerId}>
          <input type="hidden" name="order" value={playerId} />
          <input type="hidden" name={`color-${playerId}`} value={colors[playerId] ?? ""} />
        </span>
      ))}
      <input type="hidden" name="tracksTurns" value={tracksTurns ? "on" : "off"} />
      <input type="hidden" name="tracksDice" value={tracksDice ? "on" : "off"} />
      <input type="hidden" name="diceCount" value={diceCount} />

      <p className="flex gap-2 text-sm text-muted-foreground">
        <Hand aria-hidden className="mt-0.5 size-4 flex-none" />
        Tocá al que arranca y acomodá al resto en el orden en que juegan, arrastrando desde las
        rayitas. El círculo es el color de cada uno: es opcional.
      </p>

      <ol
        aria-label="Orden de la mesa"
        className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card"
      >
        {order.map((playerId, index) => {
          const name = names.get(playerId) ?? "";
          const color = swatch(playerId);
          return (
            <li
              key={playerId}
              {...rowProps(playerId)}
              className={cn(
                "flex min-h-14 items-center gap-2 bg-card pr-1 pl-3 first:rounded-t-2xl last:rounded-b-2xl",
                dragging === playerId && "rounded-2xl",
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
                {...handleProps(playerId)}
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

      <button
        type="button"
        role="switch"
        aria-checked={tracksTurns}
        aria-labelledby="turnos-titulo"
        aria-describedby="turnos-detalle"
        onClick={() => setTracksTurns((on) => !on)}
        className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 text-left"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span id="turnos-titulo" className="text-sm font-bold">
            Llevar los turnos
          </span>
          <span id="turnos-detalle" className="text-xs leading-snug text-muted-foreground">
            {tracksTurns
              ? "La app muestra a quién le toca y cualquiera lo pasa."
              : "Apagado: nadie pasa el turno. Para juegos en los que todos juegan a la vez."}
          </span>
        </span>
        <SwitchTrack on={tracksTurns} />
      </button>

      <div className="flex flex-col rounded-xl border border-border bg-card px-3 py-2.5">
        <button
          type="button"
          role="switch"
          aria-checked={tracksDice}
          aria-labelledby="dados-titulo"
          aria-describedby="dados-detalle"
          onClick={() => setTracksDice((on) => !on)}
          className="flex min-h-12 items-center gap-3 text-left"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span id="dados-titulo" className="text-sm font-bold">
              Anotar los dados
            </span>
            <span id="dados-detalle" className="text-xs leading-snug text-muted-foreground">
              {!tracksDice
                ? "Apagado: la partida no muestra dados."
                : dice.gameUsesDice
                  ? `${gameName} usa dados: en la partida anotan lo que sale en cada tirada.`
                  : "En la partida anotan lo que sale en cada tirada."}
            </span>
          </span>
          <SwitchTrack on={tracksDice} />
        </button>
        {tracksDice && (
          <div className="mt-1 flex items-center border-t border-secondary pt-2">
            <span id="cuantos-dados" className="flex-1 text-sm font-semibold">
              Cuántos dados
            </span>
            <span
              role="group"
              aria-labelledby="cuantos-dados"
              className="flex items-center gap-1 rounded-xl border border-border"
            >
              <button
                type="button"
                aria-label="Un dado menos"
                disabled={diceCount <= dice.min}
                onClick={() => setDiceCount((count) => Math.max(dice.min, count - 1))}
                className="flex size-10 items-center justify-center text-primary disabled:opacity-30"
              >
                <Minus aria-hidden className="size-4.5" />
              </button>
              <output
                aria-live="polite"
                className="w-5 text-center font-heading text-lg font-bold text-primary"
              >
                {diceCount}
              </output>
              <button
                type="button"
                aria-label="Un dado más"
                disabled={diceCount >= dice.max}
                onClick={() => setDiceCount((count) => Math.min(dice.max, count + 1))}
                className="flex size-10 items-center justify-center text-primary disabled:opacity-30"
              >
                <Plus aria-hidden className="size-4.5" />
              </button>
            </span>
          </div>
        )}
      </div>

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

/** El interruptor dibujado (prendido en azul, apagado en gris). */
function SwitchTrack({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative h-6.5 w-11 flex-none rounded-full transition-colors",
        on ? "bg-primary" : "bg-[#c7cedf]",
      )}
    >
      <span
        className={cn(
          "absolute top-0.75 left-0.75 size-5 rounded-full bg-white shadow transition-transform",
          on && "translate-x-4.5",
        )}
      />
    </span>
  );
}
