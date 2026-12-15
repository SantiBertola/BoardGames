import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Dices } from "lucide-react";
import { listOpenMatches } from "@/modules/partidas";
import { NewMatchLink, OpenMatchCards, anyInProgress } from "./match-cards";

export const metadata: Metadata = { title: "Partidas" };

/**
 * Partidas (bocetos del Sprint 3, "Lo que eligió Santi", punto 5): arriba las
 * partidas en curso (la tarjeta azul) y las armadas sin comenzar. Mientras no
 * haya ninguna terminada, "Todavía no jugaron ninguna partida" y "Nueva partida",
 * sin más texto. El historial, agrupado por día, llega con la HU-23.
 */
export default function MatchesPage({ params }: PageProps<"/grupos/[id]/partidas">) {
  return (
    <Suspense fallback={null}>
      <Matches params={params} />
    </Suspense>
  );
}

async function Matches({ params }: Pick<PageProps<"/grupos/[id]/partidas">, "params">) {
  const { id } = await params;
  const open = await listOpenMatches(id);
  if (!open) notFound();

  return (
    <>
      <OpenMatchCards groupId={id} matches={open.matches} />
      {open.hasFinished ? (
        open.canManage && <NewMatchLink groupId={id} secondary={anyInProgress(open.matches)} />
      ) : (
        <section className="flex flex-1 flex-col items-center justify-center gap-3 px-2 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-secondary">
            <Dices aria-hidden className="size-10 text-primary" />
          </span>
          <h2 className="text-2xl font-bold">Todavía no jugaron ninguna partida</h2>
          {open.canManage && (
            <div className="mt-1 w-full">
              <NewMatchLink groupId={id} secondary={anyInProgress(open.matches)} />
            </div>
          )}
        </section>
      )}
    </>
  );
}
