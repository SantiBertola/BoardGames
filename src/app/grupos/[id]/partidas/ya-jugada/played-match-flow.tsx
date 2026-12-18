"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { gameDay } from "@/modules/estadisticas/browser";
import type { MatchFormState } from "../actions";
import { formatDay, useInBrowser } from "../match-clock";
import { FinishForm } from "../[matchId]/finalizar/finish-form";
import {
  type FormGame,
  type FormMode,
  type FormPlayer,
  type MatchChoice,
  NewMatchForm,
} from "../nueva/new-match-form";
import { shiftDays, shortDay } from "./played-day";

/**
 * Los dos pasos de una partida ya jugada (HU-20): primero armar con la fecha
 * arriba (boceto 2 · A) y después las posiciones, como al finalizar. Nada se guarda
 * hasta "Guardar partida", que manda todo junto.
 *
 * Armar queda en la página, escondido, mientras se cargan las posiciones: así
 * "Volver" lo encuentra como estaba.
 *
 * Es de cliente porque "hoy" es el del celular (a las 22:00 en Argentina, en el
 * servidor ya es mañana).
 *
 * "Hoy" es el día de juego, que corta a las 6 de la mañana como la juntada
 * (2026-12-18): a la 1, una partida de la juntada del martes se carga con "Hoy" y
 * queda el martes, no el miércoles. Igual "Ayer" y el máximo del calendario.
 */
export function PlayedMatchFlow({
  back,
  players,
  games,
  modes,
  action,
  preview,
}: {
  back: React.ReactNode;
  players: FormPlayer[];
  games: FormGame[];
  modes: FormMode[];
  action: (state: MatchFormState, formData: FormData) => Promise<MatchFormState>;
  preview: (positions: number[]) => Promise<number[] | null>;
}) {
  const inBrowser = useInBrowser();
  // null = "Hoy" (se resuelve al usarlo, por si la pantalla queda abierta hasta pasada la medianoche).
  const [day, setDay] = useState<string | null>(null);
  const [choice, setChoice] = useState<MatchChoice | null>(null);
  if (!inBrowser) return back;

  const today = gameDay(new Date());
  const chosenDay = day ?? today;
  const game = choice ? games.find((candidate) => candidate.id === choice.gameId) : null;
  const names = new Map(players.map((player) => [player.id, player.name]));

  return (
    <>
      <div className={choice ? "hidden" : "contents"}>
        {back}
        <h2 className="-mt-2 text-2xl font-bold">Partida ya jugada</h2>
        <NewMatchForm
          players={players}
          games={games}
          modes={modes}
          played={{
            top: <DayPicker today={today} day={chosenDay} onChange={setDay} />,
            onContinue: setChoice,
          }}
        />
      </div>

      {choice && game && (
        <>
          <button
            type="button"
            onClick={() => setChoice(null)}
            className="-mt-2 -ml-2 flex min-h-10 items-center gap-0.5 self-start pr-3 text-sm font-semibold text-primary"
          >
            <ChevronLeft aria-hidden className="size-5" />
            Volver
          </button>
          <div className="-mt-2 flex flex-col">
            <h2 className="text-2xl font-bold break-words">Resultado · {game.name}</h2>
            <p className="text-sm text-muted-foreground">
              {formatDay(`${chosenDay}T12:00:00`)} ·{" "}
              {modes.find((mode) => mode.value === choice.mode)?.label}
            </p>
          </div>
          <FinishForm
            key={choice.playerIds.join()}
            players={choice.playerIds.map((playerId) => ({
              playerId,
              name: names.get(playerId) ?? "",
            }))}
            action={action}
            preview={preview}
            submitLabel="Guardar partida"
          >
            {choice.playerIds.map((playerId) => (
              <input key={playerId} type="hidden" name="playerIds" value={playerId} />
            ))}
            <input type="hidden" name="gameId" value={choice.gameId} />
            <input type="hidden" name="mode" value={choice.mode} />
            <input type="hidden" name="day" value={chosenDay} />
            <input type="hidden" name="timezoneOffset" value={new Date().getTimezoneOffset()} />
          </FinishForm>
        </>
      )}
    </>
  );
}

/**
 * "¿Cuándo la jugaron?": "Hoy", "Ayer" y otro día con el calendario del celular
 * (decidido por Santi el 2026-12-16). El calendario es un campo de fecha
 * transparente encima del tercer botón: al tocarlo, se abre el del celular. No deja
 * elegir los días que no pasaron (`max`); el servidor lo vuelve a chequear.
 */
function DayPicker({
  today,
  day,
  onChange,
}: {
  today: string;
  day: string;
  onChange: (day: string | null) => void;
}) {
  const yesterday = shiftDays(today, -1);
  const other = day !== today && day !== yesterday;
  const pill = (on: boolean) =>
    cn(
      "relative flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border text-[15px] font-bold transition-colors",
      on
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-card text-primary",
    );

  return (
    <section aria-labelledby="cuando" className="flex flex-col gap-2.5">
      <h3 id="cuando" className="text-lg font-bold">
        ¿Cuándo la jugaron?
      </h3>
      <div className="flex gap-2">
        <button
          type="button"
          aria-pressed={day === today}
          onClick={() => onChange(null)}
          className={pill(day === today)}
        >
          Hoy
        </button>
        <button
          type="button"
          aria-pressed={day === yesterday}
          onClick={() => onChange(yesterday)}
          className={pill(day === yesterday)}
        >
          Ayer
        </button>
        <label
          className={cn(pill(other), "has-focus-visible:ring-3 has-focus-visible:ring-ring/50")}
        >
          <CalendarDays aria-hidden className="size-4.5 flex-none" />
          {other ? shortDay(day) : "Otro día"}
          <input
            type="date"
            aria-label="Otro día"
            max={today}
            value={day}
            onChange={(event) => {
              const value = event.target.value;
              // Vaciarlo (la "x" del calendario) vuelve a "Hoy"; uno del futuro no se acepta.
              onChange(value && value <= today ? (value === today ? null : value) : null);
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </section>
  );
}
