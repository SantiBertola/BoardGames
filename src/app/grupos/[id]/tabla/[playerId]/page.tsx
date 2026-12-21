import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerProfilePage } from "../../player-profile";

export const metadata: Metadata = { title: "Perfil" };

/** El perfil de un jugador, abierto desde la Tabla (HU-28): "volver" lleva a la Tabla. */
export default function StandingsPlayerPage({
  params,
}: PageProps<"/grupos/[id]/tabla/[playerId]">) {
  return (
    <Suspense fallback={null}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({ params }: Pick<PageProps<"/grupos/[id]/tabla/[playerId]">, "params">) {
  const { id, playerId } = await params;
  return (
    <PlayerProfilePage
      groupId={id}
      playerId={playerId}
      back={{ href: `/grupos/${id}/tabla`, label: "Tabla" }}
    />
  );
}
