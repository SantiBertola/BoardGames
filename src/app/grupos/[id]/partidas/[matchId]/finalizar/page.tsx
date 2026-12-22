import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { canFinishMatch, getMatch } from "@/modules/partidas";
import { finishMatchAction, previewPointsAction } from "../../actions";
import { BackLink } from "../../match-ui";
import { FinishForm } from "./finish-form";
import { FinishingMark } from "./finishing-mark";

export const metadata: Metadata = { title: "Finalizar" };

/**
 * Finalizar una partida competitiva (HU-15). Se llega con "Finalizar y cargar
 * posiciones" desde la partida en curso o desde su tarjeta azul. Sin la barra de
 * abajo, como armar y "¿Quién arranca?".
 */
export default function FinishPage({
  params,
}: PageProps<"/grupos/[id]/partidas/[matchId]/finalizar">) {
  return (
    <Suspense fallback={null}>
      <Finish params={params} />
    </Suspense>
  );
}

async function Finish({
  params,
}: Pick<PageProps<"/grupos/[id]/partidas/[matchId]/finalizar">, "params">) {
  const { id, matchId } = await params;
  const match = await getMatch(id, matchId);
  if (!match) notFound();
  const matchUrl = `/grupos/${id}/partidas/${matchId}`;
  if (!match.canManage || !canFinishMatch(match.status)) redirect(matchUrl);

  return (
    <>
      <BackLink href={matchUrl} label={match.game.name} />
      <h2 className="-mt-2 text-2xl font-bold break-words">Finalizar · {match.game.name}</h2>
      {match.mode === "COMPETITIVE" && <FinishingMark url={`${matchUrl}/cargando`} />}
      {match.mode === "COMPETITIVE" ? (
        <FinishForm
          players={match.participants.map(({ playerId, name, isGuest }) => ({
            playerId,
            name,
            isGuest,
          }))}
          action={finishMatchAction.bind(null, id, matchId)}
          preview={previewPointsAction}
        />
      ) : (
        <p className="text-muted-foreground">
          Finalizar partidas por equipos o cooperativas llega más adelante.
        </p>
      )}
    </>
  );
}
