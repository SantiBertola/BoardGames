import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { describePlayers } from "@/modules/catalogo";
import { getMatchSetupOptions } from "@/modules/partidas";
import { previewPointsAction, recordPlayedMatchAction } from "../actions";
import { BackLink } from "../match-ui";
import { MODES } from "../nueva/modes";
import { PlayedMatchFlow } from "./played-match-flow";

export const metadata: Metadata = { title: "Partida ya jugada" };

/**
 * Cargar una partida ya jugada (HU-20, bocetos `sprint-03-partida-jugada`): las
 * que el grupo jugó sin la app o anotó en papel. Primero armar, con la fecha
 * arriba, y después las posiciones, como al finalizar. Se guarda todo junto, ya
 * finalizada. Solo los administradores. Sin la barra de abajo, como armar.
 */
export default function PlayedMatchPage({ params }: PageProps<"/grupos/[id]/partidas/ya-jugada">) {
  return (
    <Suspense fallback={null}>
      <PlayedMatch params={params} />
    </Suspense>
  );
}

async function PlayedMatch({
  params,
}: Pick<PageProps<"/grupos/[id]/partidas/ya-jugada">, "params">) {
  const { id } = await params;
  const options = await getMatchSetupOptions(id);
  if (!options) notFound();
  const back = <BackLink href={`/grupos/${id}/partidas`} label="Partidas" />;

  if (!options.canManage || options.games.length === 0) {
    return (
      <>
        {back}
        <h2 className="-mt-2 text-2xl font-bold">Partida ya jugada</h2>
        {!options.canManage ? (
          <p className="text-muted-foreground">
            Solo los administradores del grupo pueden cargar partidas.
          </p>
        ) : (
          <section className="flex flex-col items-start gap-3">
            <p className="text-muted-foreground">
              Para cargar una partida, primero agregá los juegos que juegan.
            </p>
            <Link
              href={`/grupos/${id}/juegos`}
              className={buttonVariants({ className: "h-12 px-5 text-base font-semibold" })}
            >
              Agregar los juegos
            </Link>
          </section>
        )}
      </>
    );
  }

  return (
    <PlayedMatchFlow
      back={back}
      players={options.players}
      games={options.games.map((game) => ({
        ...game,
        players: describePlayers(game.minPlayers, game.maxPlayers),
      }))}
      modes={MODES}
      action={recordPlayedMatchAction.bind(null, id)}
      preview={previewPointsAction}
    />
  );
}
