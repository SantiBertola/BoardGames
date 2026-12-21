import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerProfilePage } from "../../player-profile";

export const metadata: Metadata = { title: "Perfil" };

/** El perfil de un jugador, abierto desde Grupo (HU-28, pedido por Santi el 2026-12-19): "volver" lleva a Grupo. */
export default function MemberProfilePage({
  params,
}: PageProps<"/grupos/[id]/integrantes/[playerId]">) {
  return (
    <Suspense fallback={null}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({
  params,
}: Pick<PageProps<"/grupos/[id]/integrantes/[playerId]">, "params">) {
  const { id, playerId } = await params;
  return (
    <PlayerProfilePage
      groupId={id}
      playerId={playerId}
      back={{ href: `/grupos/${id}/integrantes`, label: "Grupo" }}
    />
  );
}
