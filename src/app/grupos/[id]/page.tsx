import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Package, Users } from "lucide-react";
import { getMyGroup } from "@/modules/grupos";
import { countMatchesForInvitation, listOpenMatches } from "@/modules/partidas";
import {
  NewMatchLink,
  OpenMatchCards,
  PlayedMatchLink,
  anyInProgress,
} from "./partidas/match-cards";
import { WelcomeNotice } from "./welcome-notice";
import { HomeSkeleton } from "./skeletons";

export const metadata: Metadata = { title: "Inicio del grupo" };

/**
 * Inicio del grupo (bocetos 2a y 2b del Sprint 2): arriba, las partidas en curso
 * (la tarjeta azul) y las armadas sin comenzar, y "Nueva partida". Mientras el
 * grupo no tenga partidas, qué hacer primero. Debajo de "Nueva partida",
 * "Cargar una partida ya jugada" (HU-20, pedido de Santi el 2026-12-16). La tabla corta y las últimas
 * partidas llegan con la HU-24 y la HU-23.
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
  const [group, open] = await Promise.all([getMyGroup(id), listOpenMatches(id)]);
  if (!group || !open) notFound();
  const players = group.players.length;
  const noMatches = open.matches.length === 0 && !open.hasFinished;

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
      {noMatches ? (
        <section className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card px-4 py-5 text-center">
          <h2 className="text-2xl font-bold">Todavía no hay partidas</h2>
          <p className="text-muted-foreground">
            {open.canManage
              ? "Armá la primera: elegí quiénes juegan y a qué."
              : "Cuando un administrador arme la primera, la vas a ver acá."}
          </p>
          {open.canManage && (
            <>
              <NewMatchLink groupId={group.id} />
              <PlayedMatchLink groupId={group.id} />
            </>
          )}
        </section>
      ) : (
        open.canManage && (
          <>
            <NewMatchLink groupId={group.id} secondary={anyInProgress(open.matches)} />
            <PlayedMatchLink groupId={group.id} />
          </>
        )
      )}
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        <NextStep
          href={`/grupos/${group.id}/juegos`}
          icon={<Package aria-hidden className="size-5.5 text-primary" />}
          title="Agregá los juegos que juegan"
        />
        <NextStep
          href={`/grupos/${group.id}/integrantes`}
          icon={<Users aria-hidden className="size-5.5 text-primary" />}
          title="Sumá a los jugadores"
          detail={players === 1 ? "1 jugador" : `${players} jugadores`}
        />
      </ul>
    </>
  );
}

function NextStep({
  href,
  icon,
  title,
  detail,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  detail?: string;
}) {
  return (
    <li>
      <Link href={href} className="flex min-h-16 items-center gap-3 px-4 py-2 hover:bg-muted">
        {icon}
        <span className="flex flex-1 flex-col">
          <span className="font-semibold">{title}</span>
          {detail && <span className="text-sm text-muted-foreground">{detail}</span>}
        </span>
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </Link>
    </li>
  );
}
