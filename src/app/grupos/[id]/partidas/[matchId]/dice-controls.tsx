"use client";

import { useActionState, useState } from "react";
import { Dices } from "lucide-react";
import type { DiceBar } from "@/modules/partidas";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { MatchFormState } from "../actions";
import { DiceBars } from "../dice-bars";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

type LastRoll = { id: string; total: number; playerName: string | null };

export type DiceControlsProps = {
  /** Los números que pueden salir con estos dados (del 2 al 12 con 2). */
  totals: number[];
  last: LastRoll | null;
  bars: DiceBar[];
  /** "33 tiradas · el que más salió: 7 (7 veces)". */
  summaryText: string;
  /**
   * Anota el número que llega en `total` (y, con turnos, pasa el turno). Null para
   * el que no juega: solo mira, sin "Anotar tirada" (2026-12-22).
   */
  recordAction: ((state: MatchFormState, formData: FormData) => Promise<MatchFormState>) | null;
  /** "Deshacer" la última tirada; null si no hay ninguna. */
  undoAction: (() => Promise<MatchFormState>) | null;
};

/**
 * Los dados de la partida en curso, con turnos (bocetos `sprint-03-dados`,
 * sección 4, idea de Santi): la caja del turno con "Anotar tirada" en lugar de
 * "Pasar turno". Abre "¿Qué sacó Juli?": al tocar un número, se anota a su
 * nombre y le toca al siguiente; "Pasar sin anotar" pasa el turno sin anotar.
 * Debajo, "Último: 8 · Santi" y "Ver cuánto salió".
 */
export function DiceTurnControls({
  name,
  nextName,
  skipAction,
  ...dice
}: DiceControlsProps & {
  name: string;
  nextName: string;
  /** "Pasar sin anotar": el "Pasar turno" de siempre (null para el que no juega). */
  skipAction: (() => Promise<MatchFormState>) | null;
}) {
  const [rolling, setRolling] = useState(false);
  const [showing, setShowing] = useState(false);
  const roll = useRoll(dice.recordAction, () => setRolling(false));
  const [skipState, skip, skipping] = useActionState(
    withConnectionError(
      async () => {
        const result = skipAction ? await skipAction() : null;
        if (!result?.error) setRolling(false);
        return result;
      },
      { error: CONNECTION_ERROR },
    ),
    null,
  );
  const error = roll.state?.error ?? skipState?.error;

  return (
    <section
      aria-label="Turno"
      className="flex w-full flex-col gap-1.5 rounded-2xl border border-border bg-card p-3"
    >
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1">
          <span className="block text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Turno
          </span>
          <span className="block truncate font-heading text-xl font-bold">Le toca a {name}</span>
        </p>
        {dice.recordAction && <RollButton onClick={() => setRolling(true)} />}
      </div>
      <div className="flex min-h-7 items-center gap-1.5 border-t border-secondary pt-1.5 text-xs">
        <LastRollLine last={dice.last} />
        {dice.last && <ShowButton onClick={() => setShowing(true)} />}
      </div>
      {error && !rolling && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <RollSheet
        open={rolling}
        onOpenChange={setRolling}
        title={`¿Qué sacó ${name}?`}
        description={`Después le toca a ${nextName}.`}
        totals={dice.totals}
        roll={roll}
        error={error}
      >
        <form action={skip}>
          <button
            type="submit"
            disabled={skipping || roll.pending}
            className="flex h-11 w-full items-center justify-center text-sm font-bold text-primary disabled:opacity-60"
          >
            Pasar sin anotar
          </button>
        </form>
      </RollSheet>
      <HistogramSheet open={showing} onOpenChange={setShowing} {...dice} />
    </section>
  );
}

/**
 * Sin turnos y con dados: la caja "Dados" con el último número y "Anotar tirada",
 * que abre la misma hoja, sin "Pasar sin anotar". Lo anotado no queda a nombre
 * de nadie.
 */
export function DiceBox(dice: DiceControlsProps) {
  const [rolling, setRolling] = useState(false);
  const [showing, setShowing] = useState(false);
  const roll = useRoll(dice.recordAction, () => setRolling(false));

  return (
    <section
      aria-label="Dados"
      className="flex w-full flex-col gap-1.5 rounded-2xl border border-border bg-card p-3"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <span className="block text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Dados
          </span>
          {dice.last ? (
            <span className="flex items-baseline gap-1.5">
              <span className="font-heading text-3xl leading-tight font-bold text-primary">
                {dice.last.total}
              </span>
              <span className="text-sm text-muted-foreground">último</span>
            </span>
          ) : (
            <span className="block text-sm text-muted-foreground">
              Todavía no anotaron tiradas.
            </span>
          )}
        </div>
        {dice.recordAction && <RollButton onClick={() => setRolling(true)} />}
      </div>
      {dice.last && (
        <div className="flex justify-end text-xs">
          <ShowButton onClick={() => setShowing(true)} />
        </div>
      )}
      {roll.state?.error && !rolling && (
        <p role="alert" className="text-sm text-destructive">
          {roll.state.error}
        </p>
      )}

      <RollSheet
        open={rolling}
        onOpenChange={setRolling}
        title="¿Qué salió?"
        totals={dice.totals}
        roll={roll}
        error={roll.state?.error}
      />
      <HistogramSheet open={showing} onOpenChange={setShowing} {...dice} />
    </section>
  );
}

/** Anotar una tirada; si sale bien, se cierra la hoja. */
function useRoll(
  recordAction: DiceControlsProps["recordAction"],
  onDone: () => void,
): { state: MatchFormState; action: (formData: FormData) => void; pending: boolean } {
  const [state, action, pending] = useActionState(
    withConnectionError(
      async (previous: MatchFormState, formData: FormData) => {
        const result = recordAction ? await recordAction(previous, formData) : null;
        if (!result?.error) onDone();
        return result;
      },
      { error: CONNECTION_ERROR },
    ),
    null,
  );
  return { state, action, pending };
}

function RollButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 flex-none items-center gap-1.5 rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground"
    >
      <Dices aria-hidden className="size-5" />
      Anotar tirada
    </button>
  );
}

function ShowButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="-my-1 ml-auto flex min-h-8 items-center font-bold text-primary"
    >
      Ver cuánto salió
    </button>
  );
}

/** "Último: 8 · Santi" (sin turnos, sin el nombre). */
function LastRollLine({ last, label = "Último:" }: { last: LastRoll | null; label?: string }) {
  if (!last) return <span className="text-muted-foreground">Todavía no anotaron tiradas.</span>;
  return (
    <>
      <span className="text-muted-foreground">{label}</span>
      <b className="font-heading text-base text-primary">{last.total}</b>
      {last.playerName && <span className="text-muted-foreground">· {last.playerName}</span>}
    </>
  );
}

const sheetClass =
  "mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]";

function Grabber() {
  return <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />;
}

/** La hoja con los números grandes: al tocar uno, se anota. */
function RollSheet({
  open,
  onOpenChange,
  title,
  description,
  totals,
  roll,
  error,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  totals: number[];
  roll: ReturnType<typeof useRoll>;
  error: string | undefined;
  children?: React.ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className={sheetClass}>
        <Grabber />
        <SheetTitle className="font-heading text-xl font-bold">{title}</SheetTitle>
        {description ? (
          <SheetDescription className="-mt-2">{description}</SheetDescription>
        ) : (
          <SheetDescription className="sr-only">Tocá el número que salió.</SheetDescription>
        )}
        <form action={roll.action} className="grid grid-cols-6 gap-2">
          {totals.map((total) => (
            <button
              key={total}
              type="submit"
              name="total"
              value={total}
              disabled={roll.pending}
              className="flex h-13 items-center justify-center rounded-[10px] border border-border bg-card font-heading text-[22px] font-bold text-primary active:bg-primary active:text-primary-foreground disabled:opacity-60"
            >
              {total}
            </button>
          ))}
        </form>
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        {children}
      </SheetContent>
    </Sheet>
  );
}

/**
 * "Ver cuánto salió": una barra por número y, abajo, la última tirada con
 * "Deshacer" (va acá y no en la caja del turno, para que la caja no se llene:
 * lo propuso Claude y Santi dijo que sí el 2026-12-19).
 */
function HistogramSheet({
  open,
  onOpenChange,
  bars,
  summaryText,
  last,
  undoAction,
}: DiceControlsProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [state, undo, undoing] = useActionState(
    withConnectionError(async () => (undoAction ? undoAction() : null), {
      error: CONNECTION_ERROR,
    }),
    null,
  );
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className={sheetClass}>
        <Grabber />
        <SheetTitle className="font-heading text-lg font-bold">Cuánto salió cada número</SheetTitle>
        <SheetDescription>{summaryText}</SheetDescription>
        <DiceBars bars={bars} height={130} />
        {last && undoAction && (
          <form
            action={undo}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1 text-sm"
          >
            <LastRollLine last={last} label="Última:" />
            <button
              type="submit"
              disabled={undoing}
              className="ml-auto flex min-h-10 items-center font-bold text-primary disabled:opacity-60"
            >
              Deshacer
            </button>
          </form>
        )}
        {state?.error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {state.error}
          </p>
        )}
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="flex h-12 items-center justify-center rounded-xl border border-border bg-card text-base font-bold text-primary"
        >
          Cerrar
        </button>
      </SheetContent>
    </Sheet>
  );
}
