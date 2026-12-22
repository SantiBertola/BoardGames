import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Flag, Hourglass, History, Play, Repeat } from "lucide-react";
import { CATEGORY_LABELS } from "@/modules/catalogo";
import {
  type MatchView,
  PIECE_COLORS,
  describeRollCount,
  describeRollsShort,
  describeTop,
  diceTotals,
  getMatch,
  offersRematch,
} from "@/modules/partidas";
import {
  cancelMatchAction,
  deleteMatchAction,
  passTurnAction,
  recordRollAction,
  undoRollAction,
} from "../actions";
import { DiceBars } from "../dice-bars";
import { LocalDay, LocalTime, MatchClock, StartTime } from "../match-clock";
import { Podium, ResultList, durationMinutes, formatDuration } from "../match-result";
import { BackLink, type ColorSwatch, PlayerCircle, TableView } from "../match-ui";
import { DeleteMatchMenu } from "./delete-match-menu";
import { type DiceControlsProps, DiceBox, DiceTurnControls } from "./dice-controls";
import { MatchMenu } from "./match-menu";
import { LiveRefresh, TurnControls } from "./turn-controls";

export const metadata: Metadata = { title: "Partida" };

/**
 * Una partida (HU-14). La misma página cambia según el estado
 * (docs/bocetos/sprint-03.md):
 * - en preparación: quiénes juegan y "Comenzar", que lleva a "¿Quién arranca?";
 * - en curso: la mesa con el reloj grande (boceto "En curso · B"), el turno, el
 *   botón dorado "Finalizar y cargar posiciones" (HU-15) y los tres puntos, con
 *   "Cambiar el orden" y "Cancelar partida" (HU-18, también sin comenzar);
 * - finalizada: el detalle con el podio (HU-23) y, para los administradores, los
 *   tres puntos con "Borrar partida" (HU-22) y, en la última del grupo, "Jugar la
 *   revancha" (2026-12-21).
 */
export default function MatchPage({ params }: PageProps<"/grupos/[id]/partidas/[matchId]">) {
  return (
    <Suspense fallback={null}>
      <Match params={params} />
    </Suspense>
  );
}

const colorOf = (value: string | null): ColorSwatch | null =>
  PIECE_COLORS.find((color) => color.value === value) ?? null;

async function Match({ params }: Pick<PageProps<"/grupos/[id]/partidas/[matchId]">, "params">) {
  const { id, matchId } = await params;
  const match = await getMatch(id, matchId);
  if (!match) notFound();
  const matchUrl = `/grupos/${id}/partidas/${matchId}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="-mt-2 flex items-center justify-between">
        <BackLink href={`/grupos/${id}/partidas`} label="Partidas" />
        {match.canManage && (match.status === "IN_PROGRESS" || match.status === "SETUP") && (
          <MatchMenu
            gameName={match.game.name}
            orderHref={match.status === "IN_PROGRESS" ? `${matchUrl}/orden` : undefined}
            started={match.status === "IN_PROGRESS"}
            cancelAction={cancelMatchAction.bind(null, id, matchId)}
          />
        )}
        {match.canManage && match.status === "FINISHED" && (
          <DeleteMatchMenu
            gameName={match.game.name}
            deleteAction={deleteMatchAction.bind(null, id, matchId)}
          />
        )}
      </div>
      {match.status !== "FINISHED" && (
        <h2 className="-mt-3 text-center text-3xl font-bold break-words">{match.game.name}</h2>
      )}
      {match.status === "IN_PROGRESS" && match.startedAt ? (
        <InProgress
          match={match}
          startedAt={match.startedAt.toISOString()}
          groupId={id}
          matchUrl={matchUrl}
        />
      ) : match.status === "SETUP" ? (
        <Setup match={match} orderHref={`${matchUrl}/orden`} />
      ) : match.status === "FINISHED" ? (
        <Finished
          match={match}
          rematchHref={
            (await offersRematch(id, match))
              ? `/grupos/${id}/partidas/nueva?revancha=${matchId}`
              : null
          }
        />
      ) : (
        <p className="text-center text-muted-foreground">Esta partida se canceló.</p>
      )}
    </div>
  );
}

/**
 * En curso: el reloj grande arriba, la mesa en el orden en que se juega (en dorado,
 * a quién le toca), "Pasar turno" y el botón dorado para finalizar. Si la partida
 * no lleva los turnos, sin el dorado ni la caja del turno (`turnPlayerId` vacío).
 *
 * Si anota los dados (2026-12-19): con turnos, "Pasar turno" pasa a ser "Anotar
 * tirada"; sin turnos, una caja "Dados" con "Anotar tirada".
 *
 * Si otro está cargando los resultados en su celu (2026-12-22), en lugar del reloj
 * y de los botones, "Santi está cargando los resultados…": nadie anota nada
 * mientras tanto, y cuando confirma, esta misma pantalla pasa sola al podio.
 */
function InProgress({
  match,
  startedAt,
  groupId,
  matchUrl,
}: {
  match: MatchView;
  startedAt: string;
  groupId: string;
  matchUrl: string;
}) {
  const first = match.participants[0];
  const turnIndex = match.participants.findIndex((p) => p.playerId === match.turnPlayerId);
  const turn = match.participants[turnIndex];
  const next = match.participants[(turnIndex + 1) % match.participants.length];
  const finishing = match.finishingBy && !match.finishingBy.isMe ? match.finishingBy : null;
  const dice: DiceControlsProps | null = match.dice && {
    totals: diceTotals(match.diceCount),
    last: match.dice.last,
    bars: match.dice.summary.bars,
    summaryText: describeRollsShort(match.dice.summary),
    // El que no juega solo mira (2026-12-22): sin "Anotar tirada" ni "Deshacer".
    recordAction: match.canPlay
      ? recordRollAction.bind(null, groupId, match.id, turn?.playerId ?? null)
      : null,
    undoAction:
      match.canPlay && match.dice.last
        ? undoRollAction.bind(null, groupId, match.id, match.dice.last.id)
        : null,
  };
  const passAction =
    turn && match.canPlay ? passTurnAction.bind(null, groupId, match.id, turn.playerId) : null;
  return (
    <section aria-label="Partida en curso" className="flex flex-col items-center gap-3">
      <p className="flex items-center gap-2 text-sm font-bold text-primary">
        <span aria-hidden className="size-2.5 animate-pulse rounded-full bg-gold" />
        En curso
        <StartTime startedAt={startedAt} />
      </p>
      {finishing ? (
        <div
          role="status"
          className="flex w-full flex-col items-center gap-1 rounded-2xl bg-primary px-4 py-4 text-center text-primary-foreground"
        >
          <Hourglass aria-hidden className="size-7 animate-pulse text-gold" />
          <p className="text-lg font-bold">{finishing.name} está cargando los resultados…</p>
          <p className="text-sm opacity-80">Esperá: cuando termine, el podio aparece acá.</p>
        </div>
      ) : (
        <MatchClock
          startedAt={startedAt}
          className="font-heading text-6xl leading-none font-bold text-primary tabular-nums"
        />
      )}
      <TableView
        seats={match.participants.map((participant) => ({
          playerId: participant.playerId,
          name: participant.name,
          color: colorOf(participant.color),
        }))}
        gameName={match.game.name}
        imageUrl={match.game.thumbnailUrl ?? match.game.imageUrl}
        highlightId={finishing ? null : match.turnPlayerId}
        size={240}
      />
      {first && (
        <p className="-mt-1 text-center text-sm text-muted-foreground">
          Arrancó {first.name} y se juega hacia la derecha · {CATEGORY_LABELS[match.mode]}
        </p>
      )}
      {finishing ? null : turn && dice ? (
        <DiceTurnControls
          {...dice}
          name={turn.name}
          nextName={next?.name ?? turn.name}
          skipAction={passAction}
        />
      ) : turn ? (
        <TurnControls name={turn.name} action={passAction} />
      ) : (
        dice && <DiceBox {...dice} />
      )}
      {match.canManage && !finishing && (
        <Link
          href={`${matchUrl}/finalizar`}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground shadow-sm"
        >
          <Flag aria-hidden className="size-5" />
          Finalizar y cargar posiciones
        </Link>
      )}
      <LiveRefresh />
    </section>
  );
}

/**
 * Finalizada: el detalle (boceto 4 · B, con podio de escalones). Arriba la foto
 * del juego, la fecha y el modo; después el podio, la duración y el horario; abajo
 * el resultado completo con los puntos de victoria y de tabla.
 *
 * Debajo del podio, "Jugar la revancha" en dorado (boceto A de
 * `docs/bocetos/sprint-03-revancha.*`, elegido por Santi el 2026-12-21): abre
 * "Nueva partida" con todo elegido como en esta. Al finalizar, la app llega acá.
 */
function Finished({ match, rematchHref }: { match: MatchView; rematchHref: string | null }) {
  const minutes = durationMinutes(match);
  const image = match.game.thumbnailUrl ?? match.game.imageUrl;
  const day = match.startedAt ?? match.finishedAt ?? match.playedAt;
  // Cargada después (HU-20): sin horas de inicio y fin.
  const playedLater = match.finishedAt === null;
  return (
    <section aria-label="Partida finalizada" className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        {image ? (
          <Image
            src={image}
            alt=""
            width={64}
            height={64}
            sizes="64px"
            className="size-16 flex-none object-contain"
          />
        ) : (
          <span aria-hidden className="size-16 flex-none rounded-xl bg-secondary" />
        )}
        <div className="min-w-0">
          <h2 className="text-2xl leading-tight font-bold break-words">{match.game.name}</h2>
          <p className="text-sm text-muted-foreground">
            {day && <LocalDay date={day.toISOString()} />}
            {day && " · "}
            {CATEGORY_LABELS[match.mode]}
          </p>
        </div>
      </div>
      <Podium participants={match.participants} />
      {rematchHref && (
        <Link
          href={rematchHref}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground shadow-sm"
        >
          <Repeat aria-hidden className="size-5" />
          Jugar la revancha
        </Link>
      )}
      {playedLater ? (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <History aria-hidden className="size-4 flex-none" />
          Cargada después: sin duración ni horario.
        </p>
      ) : (
        <dl className="flex gap-2">
          <div className="flex-1 rounded-xl border border-border bg-card px-3 py-2">
            <dt className="text-xs text-muted-foreground">Duración</dt>
            <dd className="font-semibold">{minutes === null ? "–" : formatDuration(minutes)}</dd>
          </div>
          {match.startedAt && match.finishedAt && (
            <div className="flex-1 rounded-xl border border-border bg-card px-3 py-2">
              <dt className="text-xs text-muted-foreground">Horario</dt>
              <dd className="font-semibold">
                De <LocalTime date={match.startedAt.toISOString()} /> a{" "}
                <LocalTime date={match.finishedAt.toISOString()} />
              </dd>
            </div>
          )}
        </dl>
      )}
      <ResultList participants={match.participants} />
      {match.dice && (
        <section
          aria-label="Dados"
          className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3"
        >
          <div className="flex items-baseline">
            <h3 className="font-sans text-xs font-bold tracking-wider text-muted-foreground uppercase">
              Dados
            </h3>
            <span className="ml-auto text-sm text-muted-foreground">
              {describeRollCount(match.dice.summary.rolls)}
            </span>
          </div>
          <DiceBars bars={match.dice.summary.bars} />
          <p className="text-sm text-muted-foreground">{describeTop(match.dice.summary)}</p>
        </section>
      )}
    </section>
  );
}

/** En preparación: quiénes juegan y, para los administradores, "Comenzar". */
function Setup({ match, orderHref }: { match: MatchView; orderHref: string }) {
  return (
    <section aria-label="Partida en preparación" className="flex flex-col gap-4">
      <p className="text-center text-sm text-muted-foreground">
        Armada, todavía sin comenzar · {CATEGORY_LABELS[match.mode]}
      </p>
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {match.participants.map((participant) => (
          <li key={participant.playerId} className="flex min-h-14 items-center gap-3 px-4">
            <PlayerCircle
              playerId={participant.playerId}
              name={participant.name}
              color={null}
              className="size-9 text-xs"
            />
            <span className="truncate font-semibold">{participant.name}</span>
          </li>
        ))}
      </ul>
      {match.canManage && (
        <Link
          href={orderHref}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground"
        >
          <Play aria-hidden className="size-5" />
          Comenzar
        </Link>
      )}
    </section>
  );
}
