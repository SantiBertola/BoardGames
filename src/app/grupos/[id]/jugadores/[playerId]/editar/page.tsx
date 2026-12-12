import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { MAX_PLAYER_NAME_LENGTH, getGuestPlayerForEdit } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import { renameGuestPlayerAction } from "../../../../actions";
import { GroupNameForm } from "../../../../group-name-form";
import { TopBar } from "../../../../top-bar";

export const metadata: Metadata = { title: "Cambiar nombre del jugador" };

type Props = PageProps<"/grupos/[id]/jugadores/[playerId]/editar">;

/** Cambiarle el nombre a un jugador invitado (HU-33). Solo administradores. */
export default function EditPlayerPage({ params }: Props) {
  return (
    <Suspense fallback={<TopBar title="Cambiar nombre" />}>
      <EditPlayer params={params} />
    </Suspense>
  );
}

async function EditPlayer({ params }: Pick<Props, "params">) {
  const { id, playerId } = await params;
  if (!(await getCurrentUser())) redirect("/ingresar");
  const player = await getGuestPlayerForEdit(id, playerId);
  // Si no sos administrador, o el jugador no es un invitado de este grupo: "no encontrado".
  if (!player) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Cambiar nombre" backHref={`/grupos/${player.groupId}`} />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-6 py-6">
        <GroupNameForm
          action={renameGuestPlayerAction.bind(null, player.groupId, player.id)}
          maxLength={MAX_PLAYER_NAME_LENGTH}
          label="Nombre del jugador"
          placeholder="Nombre"
          defaultName={player.name}
          submitLabel="Guardar"
          pendingLabel="Guardando…"
        />
      </main>
    </div>
  );
}
