import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORY_DESCRIPTIONS, describePlayers } from "@/modules/catalogo";
import { getMatchSetupOptions } from "@/modules/partidas";
import { createMatchAction } from "../actions";
import { BackLink } from "../match-ui";
import { type FormMode, NewMatchForm } from "./new-match-form";

export const metadata: Metadata = { title: "Nueva partida" };

/** Cortos, para que entren en la píldora (los mismos del filtro de Juegos). */
const MODES: FormMode[] = [
  { value: "COMPETITIVE", label: "Competitivo", description: CATEGORY_DESCRIPTIONS.COMPETITIVE },
  { value: "TEAMS", label: "Equipos", description: CATEGORY_DESCRIPTIONS.TEAMS },
  { value: "COOPERATIVE", label: "Cooperativo", description: CATEGORY_DESCRIPTIONS.COOPERATIVE },
];

/**
 * Armar una partida (HU-13). Solo los administradores: un miembro que llega
 * acá (por ejemplo, con un link) ve un aviso. La barra de abajo no se muestra
 * en esta pantalla, como en los bocetos: abajo van "Comenzar" y "Guardar sin comenzar".
 */
export default function NewMatchPage({ params }: PageProps<"/grupos/[id]/partidas/nueva">) {
  return (
    <Suspense fallback={null}>
      <NewMatch params={params} />
    </Suspense>
  );
}

async function NewMatch({ params }: Pick<PageProps<"/grupos/[id]/partidas/nueva">, "params">) {
  const { id } = await params;
  const options = await getMatchSetupOptions(id);
  if (!options) notFound();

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
          key={options.players.map((player) => (player.busy ? player.id : "")).join()}
          players={options.players}
          games={options.games.map((game) => ({
            ...game,
            players: describePlayers(game.minPlayers, game.maxPlayers),
          }))}
          modes={MODES}
          action={createMatchAction.bind(null, id)}
        />
      )}
    </>
  );
}
