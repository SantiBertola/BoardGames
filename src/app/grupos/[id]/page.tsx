import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronRight, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { countGamesOfGroup } from "@/modules/catalogo";
import { type StandingView, getStandings } from "@/modules/estadisticas";
import { getMyGroup } from "@/modules/grupos";
import {
  countMatchesForInvitation,
  listFinishedMatches,
  listOpenMatches,
} from "@/modules/partidas";
import {
  NewMatchLink,
  OpenMatchCards,
  PlayedMatchLink,
  anyInProgress,
} from "./partidas/match-cards";
import { winnersOf } from "./partidas/match-result";
import { type HomeMatch, HomeSummary } from "./home-summary";
import { WelcomeNotice } from "./welcome-notice";
import { HomeSkeleton } from "./skeletons";

export const metadata: Metadata = { title: "Inicio del grupo" };

/**
 * Inicio del grupo (bocetos `docs/bocetos/sprint-03-inicio.*`, aprobados por
 * Santi el 2026-12-18; antes, los 2a y 2b del Sprint 2). Arriba, las partidas en
 * curso y armadas, y "Nueva partida" con "Cargar una partida ya jugada" (solo
 * administradores).
 * - Sin partidas terminadas: "Preparen la primera juntada", con los pasos que se
 *   tachan solos (el miembro, que no puede hacerlos, ve un aviso).
 * - Con partidas: el campeón de la juntada (si hoy hubo dos o más), la tabla corta
 *   y las partidas de hoy o las últimas (`HomeSummary`).
 */
export default function GroupHomePage({ params, searchParams }: PageProps<"/grupos/[id]">) {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <GroupHome params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function GroupHome({
  params,
  searchParams,
}: Pick<PageProps<"/grupos/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  // `?bienvenida`: te acabás de unir con un link (HU-06).
  const welcome = "bienvenida" in (await searchParams);
  // El layout ya chequeó que seas miembro; esta consulta se reusa (`cache`).
  const [group, open, finished] = await Promise.all([
    getMyGroup(id),
    listOpenMatches(id),
    listFinishedMatches(id),
  ]);
  if (!group || !open || !finished) notFound();

  const me = group.players.find((player) => player.isMe);

  return (
    <>
      {welcome && me && (
        <WelcomeNotice
          name={me.name}
          matches={(await countMatchesForInvitation(group.id)).byPlayer[me.id]?.matches ?? 0}
        />
      )}
      <OpenMatchCards groupId={group.id} matches={open.matches} />
      {open.canManage && (
        <>
          <NewMatchLink groupId={group.id} secondary={anyInProgress(open.matches)} />
          <PlayedMatchLink groupId={group.id} />
        </>
      )}
      {finished.length === 0 ? (
        open.canManage ? (
          <FirstSteps
            groupId={group.id}
            players={group.players.length}
            someoneJoined={group.players.some((player) => !player.isGuest && !player.isMe)}
            gamesAdded={await countGamesOfGroup(group.id)}
          />
        ) : (
          <MemberEmpty groupId={group.id} withNotice={open.matches.length === 0} />
        )
      ) : (
        <HomeSummary
          groupId={group.id}
          playing={open.matches.length > 0}
          matches={finished.map((match): HomeMatch => ({
            id: match.id,
            gameName: match.game.name,
            imageUrl: match.game.thumbnailUrl ?? match.game.imageUrl,
            winners: winnersOf(match.participants),
            at: (match.finishedAt ?? match.playedAt).toISOString(),
            mode: match.mode,
            participants: match.participants.map(
              ({ playerId, name, position, standingPoints }) => ({
                playerId,
                name,
                position,
                standingPoints,
              }),
            ),
          }))}
          table={<ShortTable groupId={group.id} />}
        />
      )}
    </>
  );
}

/**
 * La tabla corta (boceto 2a del Sprint 2): los tres primeros y, si no estás entre
 * ellos, tu fila en amarillo suave ("Vos (Santi)"), como en la Tabla. Sin filas
 * (por ejemplo, si solo jugaron cooperativas), no se muestra.
 */
async function ShortTable({ groupId }: { groupId: string }) {
  const standings = await getStandings(groupId);
  if (!standings || standings.rows.length === 0) return null;
  const top = standings.rows.slice(0, 3);
  const mine = standings.rows.slice(3).find((row) => row.isMe);
  return (
    <section
      aria-label="Tabla"
      className="overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div className="flex items-baseline justify-between px-4 pt-3 pb-1">
        <h2 className="text-lg font-bold">Tabla</h2>
        <Link href={`/grupos/${groupId}/tabla`} className="text-sm font-bold text-primary">
          Ver completa ›
        </Link>
      </div>
      <ol className="flex flex-col divide-y divide-border">
        {[...top, ...(mine ? [mine] : [])].map((row) => (
          <ShortTableRow key={row.playerId} row={row} showMe={row === mine} />
        ))}
      </ol>
    </section>
  );
}

function ShortTableRow({ row, showMe }: { row: StandingView; showMe: boolean }) {
  return (
    <li className={cn("flex h-11 items-center gap-3 px-4", row.isMe && "bg-gold/15")}>
      <span
        className={cn(
          "flex size-7 flex-none items-center justify-center rounded-full text-xs font-bold",
          row.position === 1 ? "bg-gold text-gold-foreground" : "bg-secondary text-primary",
        )}
      >
        {row.position}
      </span>
      <span className="min-w-0 flex-1 truncate font-semibold">
        {showMe ? `Vos (${row.name})` : row.name}
        {row.isMe && !showMe && <span className="sr-only"> (vos)</span>}
      </span>
      <span className="text-sm font-semibold text-muted-foreground">
        {row.points === 1 ? "1 pt" : `${row.points} pts`}
      </span>
    </li>
  );
}

/**
 * "Preparen la primera juntada" (boceto "Un grupo sin partidas · A", elegido por
 * Santi el 2026-12-18): tres pasos que se tachan solos. Desaparece cuando el
 * grupo termina su primera partida.
 * - Jugadores: con dos o más.
 * - Invitar: cuando alguien entra con el link (un jugador con cuenta que no sos vos).
 * - Juegos: con el primer juego que el grupo trae de BGG (los que ya estaban en
 *   CasiGano no cuentan, hasta la HU-34).
 */
function FirstSteps({
  groupId,
  players,
  someoneJoined,
  gamesAdded,
}: {
  groupId: string;
  players: number;
  someoneJoined: boolean;
  gamesAdded: number;
}) {
  const steps = [
    {
      done: players >= 2,
      title: "Sumá a los jugadores",
      detail: players === 1 ? "1 jugador" : `${players} jugadores`,
      href: `/grupos/${groupId}/integrantes`,
    },
    {
      done: someoneJoined,
      title: "Invitá a tus amigos",
      detail: "Para que vean las partidas desde su celu",
      href: `/grupos/${groupId}/integrantes`,
    },
    {
      done: gamesAdded > 0,
      title: "Agregá los juegos que juegan",
      detail: null,
      href: `/grupos/${groupId}/juegos`,
    },
  ];
  const done = steps.filter((step) => step.done).length;

  return (
    <section
      aria-label="Preparen la primera juntada"
      className="overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div className="flex flex-col gap-1 px-4 pt-4 pb-3">
        <h2 className="text-xl font-bold">Preparen la primera juntada</h2>
        <span className="text-sm text-muted-foreground">
          {done} de {steps.length} listo
        </span>
        <span aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
          <span
            className="block h-full rounded-full bg-gold"
            style={{ width: `${(100 * done) / steps.length}%` }}
          />
        </span>
      </div>
      <ul className="flex flex-col divide-y divide-border border-t border-border">
        {steps.map((step) => (
          <li key={step.title}>
            <Link
              href={step.href}
              className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-muted"
            >
              <span
                className={cn(
                  "flex size-6 flex-none items-center justify-center rounded-full border-2",
                  step.done ? "border-[#2F8A4B] bg-[#2F8A4B] text-white" : "border-border",
                )}
              >
                {step.done && <Check aria-hidden className="size-4" strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span
                  className={cn(
                    "font-semibold",
                    step.done && "font-medium text-muted-foreground line-through",
                  )}
                >
                  {step.title}
                  {step.done && <span className="sr-only"> (listo)</span>}
                </span>
                {step.detail && (
                  <span className="text-[13px] text-muted-foreground">{step.detail}</span>
                )}
              </span>
              <ChevronRight aria-hidden className="size-5 flex-none text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Un miembro, en un grupo sin partidas terminadas (boceto "Un grupo sin partidas ·
 * A · El miembro"): no ve los pasos que no puede hacer. El aviso, solo si tampoco
 * hay ninguna armada o en curso.
 */
function MemberEmpty({ groupId, withNotice }: { groupId: string; withNotice: boolean }) {
  return (
    <>
      {withNotice && (
        <section className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card px-4 py-5 text-center">
          <h2 className="text-2xl font-bold">Todavía no hay partidas</h2>
          <p className="text-muted-foreground">
            Cuando un administrador arme la primera, la vas a ver acá.
          </p>
        </section>
      )}
      <Link
        href={`/grupos/${groupId}/juegos`}
        className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card px-4 py-2 hover:bg-muted"
      >
        <Package aria-hidden className="size-5.5 text-primary" />
        <span className="flex-1 font-semibold">Mirá los juegos del grupo</span>
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </Link>
    </>
  );
}
