"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Info, Play, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GameCategory } from "@/modules/catalogo";
import type { MatchFormState } from "../actions";
import { CategoryIcon } from "../../juegos/game-ui";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

export type FormPlayer = { id: string; name: string; busy: string | null };
export type FormGame = {
  id: string;
  name: string;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  minPlayers: number | null;
  maxPlayers: number | null;
  category: GameCategory;
  /** "3 a 4 jugadores", o null si BGG no lo dice. */
  players: string | null;
};
export type FormMode = { value: GameCategory; label: string; description: string };
/** Lo elegido al armar, para seguir con las posiciones (partida ya jugada, HU-20). */
export type MatchChoice = { playerIds: string[]; gameId: string; mode: GameCategory };

/**
 * "Nueva partida" (HU-13, boceto "Armar · C"): primero quiénes juegan y después
 * a qué. Al elegir a los jugadores, los juegos que no admiten esa cantidad se
 * apagan. El modo viene marcado con la categoría del juego.
 *
 * Todo lo elegido vive en el estado de este componente y viaja en campos ocultos.
 * Las reglas las vuelve a chequear el servidor (por ejemplo, que nadie esté en
 * otra partida en curso): si algo no da, el error aparece arriba de los botones
 * y lo elegido queda como estaba.
 *
 * Con `played` es la primera parte de cargar una partida ya jugada (HU-20): arriba
 * va la fecha (`top`), los jugadores que están en otra partida se pueden elegir, y
 * el único botón, "Seguir: cargar posiciones", no guarda nada: pasa lo elegido a
 * las posiciones. Todo se vuelve a chequear en el servidor al guardar.
 *
 * Con `rematch` es la revancha (boceto A, elegido por Santi el 2026-12-21): viene
 * todo elegido como en la partida anterior, sin ningún aviso arriba (pedido de
 * Santi), y la fila de juegos arranca corrida hasta el elegido. Viaja
 * `rematchOf`, para que "¿Quién arranca?" venga con la mesa de la anterior.
 */
export function NewMatchForm({
  players,
  games,
  modes,
  action,
  played,
  rematch,
}: {
  players: FormPlayer[];
  games: FormGame[];
  modes: FormMode[];
  action?: (state: MatchFormState, formData: FormData) => Promise<MatchFormState>;
  played?: { top: React.ReactNode; onContinue: (choice: MatchChoice) => void };
  rematch?: {
    matchId: string;
    playerIds: string[];
    gameId: string | null;
    mode: GameCategory | null;
  };
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action ?? noAction, { error: CONNECTION_ERROR }),
    null,
  );
  const [playedError, setPlayedError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string[]>(rematch?.playerIds ?? []);
  const [gameId, setGameId] = useState<string | null>(rematch?.gameId ?? null);
  const [mode, setMode] = useState<GameCategory | null>(rematch?.mode ?? null);
  // En la revancha, el juego elegido puede estar más allá de lo que se ve de la
  // fila: se corre la fila (solo de costado) para que se vea.
  const chosenGameRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const item = chosenGameRef.current;
    const row = item?.parentElement;
    if (!rematch || !item || !row) return;
    row.scrollLeft = item.offsetLeft - row.offsetLeft - 16;
    // Solo al abrir la pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [query, setQuery] = useState("");
  // Lo que estaba elegido al tocar "Comenzar". El aviso de error es de esa elección:
  // si cambian el juego, los jugadores o el modo, se va (antes quedaba "Catan se juega
  // de 3 a 4" aunque ya hubieran elegido otro juego; lo vio una prueba del 2026-12-17).
  const choice = `${chosen.join(",")}|${gameId}|${mode}`;
  const [errorFor, setErrorFor] = useState<string | null>(null);

  const count = chosen.length;
  const game = games.find((candidate) => candidate.id === gameId) ?? null;
  // En una partida ya jugada no importa quién está jugando otra ahora.
  const busy = played ? [] : players.filter((player) => player.busy);
  const found = query.trim() ? games.filter((candidate) => matches(candidate.name, query)) : games;
  // Los que entran primero (en el orden de siempre); los apagados, al final de la fila.
  const shown =
    count === 0
      ? found
      : [
          ...found.filter((candidate) => fitsPlayers(candidate, count)),
          ...found.filter((candidate) => !fitsPlayers(candidate, count)),
        ];

  function togglePlayer(id: string) {
    setChosen((current) =>
      current.includes(id) ? current.filter((other) => other !== id) : [...current, id],
    );
  }

  function chooseGame(next: FormGame) {
    setGameId(next.id);
    // Viene marcada la categoría del juego; se puede cambiar (decidido por Santi el 2026-12-14).
    setMode(next.category);
  }

  /** "Seguir: cargar posiciones": lo mínimo para no llegar a las posiciones con algo que falta. */
  function continueToResult(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!played) return;
    const error =
      count === 0
        ? "Elegí quiénes juegan."
        : !game || !mode
          ? "Elegí a qué juegan."
          : !fitsPlayers(game, count)
            ? `${game.name} se juega ${game.players ?? "con otra cantidad"}, y eligieron ${count}.`
            : mode !== "COMPETITIVE"
              ? "Cargar partidas por equipos o cooperativas llega más adelante."
              : null;
    setPlayedError(error);
    setErrorFor(choice);
    if (!error && game && mode) played.onContinue({ playerIds: chosen, gameId: game.id, mode });
  }

  return (
    <form
      action={played ? undefined : formAction}
      onSubmit={played ? continueToResult : () => setErrorFor(choice)}
      className="flex flex-1 flex-col gap-5"
    >
      {played?.top}
      {chosen.map((id) => (
        <input key={id} type="hidden" name="playerIds" value={id} />
      ))}
      <input type="hidden" name="gameId" value={gameId ?? ""} />
      <input type="hidden" name="mode" value={mode ?? ""} />
      {rematch && <input type="hidden" name="rematchOf" value={rematch.matchId} />}

      <section aria-labelledby="quienes-juegan" className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 id="quienes-juegan" className="text-lg font-bold">
            ¿Quiénes juegan?
          </h3>
          {count > 0 && (
            <span className="text-sm font-semibold text-primary">
              {count === 1 ? "1 jugador" : `${count} jugadores`}
            </span>
          )}
        </div>
        <ul className="flex flex-wrap gap-2">
          {players.map((player) => {
            const on = chosen.includes(player.id);
            return (
              <li key={player.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={!played && player.busy !== null}
                  onClick={() => togglePlayer(player.id)}
                  className={cn(
                    "flex h-11 items-center gap-2 rounded-full border py-0 pr-4 pl-1.5 text-[15px] font-semibold transition-colors",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card",
                    !played && player.busy && "border-dashed opacity-50",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full text-xs font-bold",
                      on ? "bg-gold text-gold-foreground" : "bg-secondary text-primary",
                    )}
                  >
                    {on ? <Check className="size-4" strokeWidth={3} /> : player.name[0]}
                  </span>
                  {player.name}
                </button>
              </li>
            );
          })}
        </ul>
        {busy.map((player) => (
          <p key={player.id} className="flex gap-1.5 text-sm text-muted-foreground">
            <Info aria-hidden className="mt-0.5 size-4 flex-none" />
            {player.busy}
          </p>
        ))}
      </section>

      <section aria-labelledby="a-que-juegan" className="flex flex-col gap-2.5">
        <div className="flex flex-col">
          <h3 id="a-que-juegan" className="text-lg font-bold">
            {count > 0 ? `Juegos para ${count}` : "¿A qué juegan?"}
          </h3>
          {game?.players && (
            <span className="text-sm text-muted-foreground">
              {game.name}: {game.players}
            </span>
          )}
        </div>
        {games.length > 6 && (
          <label className="flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-muted-foreground focus-within:border-ring">
            <Search aria-hidden className="size-4.5 flex-none" />
            <span className="sr-only">Buscar un juego</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar un juego"
              className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none"
            />
          </label>
        )}
        {/* Una fila que se desliza (como en el boceto A): así "Cómo la juegan" y los
            botones entran en la pantalla sin bajar (pedido de Santi el 2026-12-15). */}
        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pt-0.5 pb-1">
          {shown.map((candidate) => {
            const on = candidate.id === gameId;
            const fits = count === 0 || fitsPlayers(candidate, count);
            return (
              <li
                key={candidate.id}
                ref={on ? chosenGameRef : undefined}
                className="relative w-[5.5rem] flex-none snap-start"
              >
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseGame(candidate)}
                  className={cn(
                    "flex w-full flex-col items-center gap-1 text-center text-[13px] leading-tight font-semibold",
                    !fits && !on && "opacity-40",
                  )}
                >
                  <GameTile game={candidate} on={on} />
                  <span className="line-clamp-2">{candidate.name}</span>
                  {!fits && (
                    <span className="text-xs font-medium text-muted-foreground">
                      No entra
                      <span className="sr-only"> · {candidate.players}</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {shown.length === 0 && (
          <p className="text-sm text-muted-foreground">Ningún juego se llama así.</p>
        )}
      </section>

      <fieldset disabled={!game} className="flex flex-col gap-2">
        <legend className="mb-2.5 font-heading text-lg font-bold">Cómo la juegan</legend>
        <div className="flex gap-1 rounded-full bg-secondary p-1">
          {modes.map((option) => {
            const active = option.value === mode;
            return (
              <label
                key={option.value}
                className={cn(
                  "flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full text-sm font-bold transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                  active
                    ? "flex-1 bg-primary px-4 text-primary-foreground shadow-md"
                    : "w-12 flex-none text-primary",
                )}
              >
                <input
                  type="radio"
                  name="mode-choice"
                  value={option.value}
                  checked={active}
                  onChange={() => setMode(option.value)}
                  className="sr-only"
                />
                <CategoryIcon
                  category={option.value}
                  className={cn("size-5 flex-none", active ? "text-gold" : "text-primary")}
                />
                <span className={active ? undefined : "sr-only"}>{option.label}</span>
              </label>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">
          {!game || !mode
            ? "Elegí el juego: viene marcado cómo se juega, y lo podés cambiar."
            : modes.find((option) => option.value === mode)?.description}
          {game && mode === game.category && ` Así es ${game.name}.`}
          {mode === "TEAMS" && " Por ahora, sin repartir en equipos: eso llega más adelante."}
        </p>
      </fieldset>

      <div className="sticky bottom-0 -mx-4 mt-auto flex flex-col gap-1 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {errorFor === choice && (played ? playedError : state?.error) && (
          <p role="alert" className="pb-1 text-sm font-medium text-destructive">
            {played ? playedError : state?.error}
          </p>
        )}
        {played ? (
          <button
            type="submit"
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground"
          >
            Seguir: cargar posiciones
            <ArrowRight aria-hidden className="size-5" />
          </button>
        ) : (
          <LiveButtons pending={pending} />
        )}
      </div>
    </form>
  );
}

/** "Comenzar" y "Guardar sin comenzar", los de una partida que se va a jugar ahora. */
function LiveButtons({ pending }: { pending: boolean }) {
  return (
    <>
      <button
        type="submit"
        name="intent"
        value="start"
        disabled={pending}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground disabled:opacity-60"
      >
        <Play aria-hidden className="size-5" />
        Comenzar
      </button>
      <button
        type="submit"
        name="intent"
        value="save"
        disabled={pending}
        className="flex h-10 items-center justify-center text-sm font-semibold text-muted-foreground disabled:opacity-60"
      >
        Guardar sin comenzar
      </button>
    </>
  );
}

async function noAction(): Promise<MatchFormState> {
  return null;
}

/**
 * Si la cantidad entra en el juego, para apagar los que no. Es la misma regla que
 * `fitsPlayerCount` del dominio (que no se puede importar en el navegador); la que
 * manda es la del servidor, al guardar.
 */
function fitsPlayers(game: FormGame, count: number): boolean {
  return count >= Math.max(game.minPlayers ?? 1, 1) && (game.maxPlayers ?? count) >= count;
}

/** Buscar sin distinguir mayúsculas ni acentos. */
function matches(name: string, query: string): boolean {
  const key = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLocaleLowerCase("es");
  return key(name).includes(key(query.trim()));
}

function GameTile({ game, on }: { game: FormGame; on: boolean }) {
  const ring = on ? "border-primary ring-2 ring-gold" : "border-border";
  const src = game.thumbnailUrl ?? game.imageUrl;
  return src ? (
    <Image
      src={src}
      alt=""
      width={96}
      height={96}
      // La foto chica de BGG ya viene del tamaño justo; la grande, Next la achica.
      unoptimized={game.thumbnailUrl !== null}
      sizes="96px"
      className={cn("aspect-square w-full rounded-xl border-2 bg-card object-contain p-1", ring)}
    />
  ) : (
    <span
      className={cn(
        "flex aspect-square w-full items-center justify-center rounded-xl border-2 bg-secondary text-lg font-bold text-primary",
        ring,
      )}
    >
      {game.name.slice(0, 2).toUpperCase()}
    </span>
  );
}
