import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { describePlayers } from "@/modules/catalogo";
import { getMatchSetupOptions, getRematchChoice } from "@/modules/partidas";
import { createMatchAction } from "../actions";
import { BackLink } from "../match-ui";
import { MODES } from "./modes";
import { NewMatchForm } from "./new-match-form";

export const metadata: Metadata = { title: "Nueva partida" };

/**
 * Armar una partida (HU-13). Solo los administradores: un miembro que llega
 * acá (por ejemplo, con un link) ve un aviso. La barra de abajo no se muestra
 * en esta pantalla, como en los bocetos: abajo van "Comenzar" y "Guardar sin comenzar".
 *
 * Con `?revancha=<partida>` (2026-12-21) viene todo elegido como en esa partida:
 * los jugadores que se pueden elegir, el juego (si sigue en el grupo) y el modo.
 */
export default function NewMatchPage({
  params,
  searchParams,
}: PageProps<"/grupos/[id]/partidas/nueva">) {
  return (
    <Suspense fallback={null}>
      <NewMatch params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function NewMatch({
  params,
  searchParams,
}: Pick<PageProps<"/grupos/[id]/partidas/nueva">, "params" | "searchParams">) {
  const { id } = await params;
  const { revancha } = await searchParams;
  const [options, choice] = await Promise.all([
    getMatchSetupOptions(id),
    typeof revancha === "string" ? getRematchChoice(id, revancha) : null,
  ]);
  if (!options) notFound();
  // El juego viene elegido solo si sigue entre los del grupo (HU-34).
  const rematchGame = choice && options.games.find((game) => game.id === choice.gameId);
  const rematch = choice && {
    matchId: choice.matchId,
    playerIds: choice.playerIds,
    gameId: rematchGame ? rematchGame.id : null,
    mode: rematchGame ? choice.mode : null,
  };

  return (
    <>
      <BackLink href={`/grupos/${id}/partidas`} label="Partidas" />
      <h2 className="-mt-2 text-2xl font-bold">Nueva partida</h2>
      {!options.canManage ? (
        <p className="text-muted-foreground">
          Solo los administradores del grupo pueden armar partidas.
        </p>
      ) : options.games.length === 0 ? (
        <section className="flex flex-col items-start gap-3">
          <p className="text-muted-foreground">
            Para armar una partida, primero agregá los juegos que juegan.
          </p>
          <Link
            href={`/grupos/${id}/juegos`}
            className={buttonVariants({ className: "h-12 px-5 text-base font-semibold" })}
          >
            Agregar los juegos
          </Link>
        </section>
      ) : (
        <NewMatchForm
          // Next guarda el estado de las pantallas ya visitadas: si cambió quién está
          // jugando otra partida, el formulario arranca de nuevo, sin jugadores
          // elegidos que ahora no se pueden elegir.
          key={`${rematch?.matchId ?? ""}|${options.players
            .map((player) => (player.busy ? player.id : ""))
            .join()}`}
          players={options.players}
          games={options.games.map((game) => ({
            ...game,
            players: describePlayers(game.minPlayers, game.maxPlayers),
          }))}
          modes={MODES}
          action={createMatchAction.bind(null, id)}
          rematch={rematch ?? undefined}
        />
      )}
    </>
  );
}
