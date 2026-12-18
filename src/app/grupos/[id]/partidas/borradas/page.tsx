import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { listDeletedMatches } from "@/modules/partidas";
import { restoreMatchAction } from "../actions";
import { BackLink } from "../match-ui";
import { DeletedMatchCard } from "./deleted-match-card";

export const metadata: Metadata = { title: "Partidas borradas" };

/**
 * "Partidas borradas" (HU-22, boceto "Dónde se recuperan · A"): se llega desde el
 * link al pie de Partidas. Cada una con el juego, el día, quién ganó, quién la
 * borró y "Recuperar". Solo para los administradores: a un miembro le dice que no
 * existe, como a alguien de afuera.
 */
export default function DeletedMatchesPage({
  params,
}: PageProps<"/grupos/[id]/partidas/borradas">) {
  return (
    <Suspense fallback={null}>
      <DeletedMatches params={params} />
    </Suspense>
  );
}

async function DeletedMatches({
  params,
}: Pick<PageProps<"/grupos/[id]/partidas/borradas">, "params">) {
  const { id } = await params;
  const deleted = await listDeletedMatches(id);
  if (!deleted) notFound();

  return (
    <div className="flex flex-col gap-3">
      <BackLink href={`/grupos/${id}/partidas`} label="Partidas" />
      <h2 className="-mt-2 text-3xl font-bold">Partidas borradas</h2>
      <p className="-mt-1 text-sm text-muted-foreground">
        No cuentan para la tabla. Si recuperás una, vuelve a contar como antes.
      </p>
      {deleted.length === 0 ? (
        <p className="py-6 text-center text-muted-foreground">No hay partidas borradas.</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {deleted.map((match) => {
            const winners = match.participants.filter((p) => p.position === 1);
            return (
              <li key={match.id}>
                <DeletedMatchCard
                  gameName={match.game.name}
                  imageUrl={match.game.thumbnailUrl ?? match.game.imageUrl}
                  day={(match.finishedAt ?? match.playedAt).toISOString()}
                  winners={winners.map((winner) => winner.name)}
                  deletedBy={match.deletedBy}
                  restoreAction={restoreMatchAction.bind(null, id, match.id)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
