import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import {
  MAX_DICE,
  MIN_DICE,
  PIECE_COLORS,
  canArrangeTable,
  canStartMatch,
  getDiceDefaults,
  getMatch,
} from "@/modules/partidas";
import { arrangeTableAction } from "../../actions";
import { BackLink } from "../../match-ui";
import { TableOrderForm } from "./table-order-form";

export const metadata: Metadata = { title: "¿Quién arranca?" };

/**
 * "¿Quién arranca?" (HU-14): se llega con "Comenzar" (al armar la partida o desde
 * una partida en preparación) y, ya en curso, desde "Cambiar el orden" en su menú.
 * Sin la barra de abajo, como "Nueva partida".
 */
export default function TableOrderPage({
  params,
}: PageProps<"/grupos/[id]/partidas/[matchId]/orden">) {
  return (
    <Suspense fallback={null}>
      <TableOrder params={params} />
    </Suspense>
  );
}

async function TableOrder({
  params,
}: Pick<PageProps<"/grupos/[id]/partidas/[matchId]/orden">, "params">) {
  const { id, matchId } = await params;
  const match = await getMatch(id, matchId);
  if (!match) notFound();
  const matchUrl = `/grupos/${id}/partidas/${matchId}`;
  // Una partida terminada ya no se acomoda, y un miembro no la puede tocar.
  if (!match.canManage || !canArrangeTable(match.status)) redirect(matchUrl);
  const starting = canStartMatch(match.status);
  const dice = await getDiceDefaults(id, match);

  return (
    <>
      <BackLink href={matchUrl} label={match.game.name} />
      <h2 className="-mt-2 text-2xl font-bold">
        {starting ? "¿Quién arranca?" : "Cambiar el orden"}
      </h2>
      <TableOrderForm
        // Next guarda el estado de las pantallas ya visitadas: con esta `key`, si la
        // mesa cambió (por ejemplo, al volver desde "Cambiar el orden"), el
        // formulario arranca de nuevo con lo guardado y no con lo de la vez anterior.
        key={`${match.tracksTurns}|${dice.tracksDice}:${dice.diceCount}|${match.participants
          .map(({ playerId, seat, color }) => `${playerId}:${seat}:${color}`)
          .join()}`}
        players={match.participants.map(({ playerId, name, color }) => ({
          playerId,
          name,
          color,
        }))}
        palette={[...PIECE_COLORS]}
        gameName={match.game.name}
        imageUrl={match.game.thumbnailUrl ?? match.game.imageUrl}
        starting={starting}
        tracksTurns={match.tracksTurns}
        dice={{ ...dice, min: MIN_DICE, max: MAX_DICE }}
        action={arrangeTableAction.bind(null, id, matchId)}
      />
    </>
  );
}
