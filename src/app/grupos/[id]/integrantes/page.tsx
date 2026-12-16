import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/top-bar";
import {
  INVITATION_DAYS,
  MAX_PLAYER_NAME_LENGTH,
  canEditGroup,
  getMyGroup,
} from "@/modules/grupos";
import { addGuestPlayerAction, invitationLinkAction, renameGuestPlayerAction } from "../../actions";
import { NameEditor } from "../../name-editor";
import { AddPlayerForm } from "./add-player-form";
import { InviteSheet } from "./invite-sheet";

export const metadata: Metadata = { title: "Grupo" };

/**
 * Grupo: los jugadores (boceto 2c). Lo que antes estaba en la página del grupo:
 * la lista de jugadores (vos primero), agregar invitados (HU-08) y cambiarles el
 * nombre desde una ventanita (HU-33). Solo los administradores ven "Editar",
 * "Agregar" e "Invitar amigos" (HU-05). El nombre del grupo se cambia desde la
 * hoja "Tus grupos".
 */
export default function MembersPage({ params }: PageProps<"/grupos/[id]/integrantes">) {
  return (
    <Suspense fallback={null}>
      <Members params={params} />
    </Suspense>
  );
}

const rowText = "min-w-0 flex-1 truncate";
const tagText = "text-sm text-muted-foreground";

async function Members({ params }: Pick<PageProps<"/grupos/[id]/integrantes">, "params">) {
  const { id } = await params;
  // El layout ya chequeó que seas miembro; esta consulta se reusa (`cache`).
  const group = await getMyGroup(id);
  if (!group) notFound();
  const isAdmin = canEditGroup(group.role);

  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">Jugadores</h2>
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {group.players.map((player) => {
            const row = (
              <>
                <Avatar
                  name={player.name}
                  tone={player.isGuest ? "soft" : "primary"}
                  className="size-9 text-xs"
                />
                {player.isMe ? (
                  // Tu rol, debajo de tu nombre (como en la hoja "Tus grupos").
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{player.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {isAdmin ? "Administrador" : "Miembro"}
                    </span>
                  </span>
                ) : (
                  <span className={rowText}>{player.name}</span>
                )}
                {player.isMe && <span className={tagText}>Vos</span>}
                {player.isGuest && <span className={tagText}>Invitado</span>}
              </>
            );
            return (
              <li key={player.id}>
                {player.isGuest && isAdmin ? (
                  <NameEditor
                    name={player.name}
                    action={renameGuestPlayerAction.bind(null, group.id, player.id)}
                    maxLength={MAX_PLAYER_NAME_LENGTH}
                    title={`Cambiarle el nombre a ${player.name}`}
                    fieldLabel={`Nombre de ${player.name}`}
                    editLabel={`Editar a ${player.name}`}
                  >
                    {row}
                  </NameEditor>
                ) : (
                  <div className="flex min-h-14 items-center gap-3 px-4 py-1">{row}</div>
                )}
              </li>
            );
          })}
        </ul>
        {isAdmin && (
          <>
            <AddPlayerForm
              action={addGuestPlayerAction.bind(null, group.id)}
              maxLength={MAX_PLAYER_NAME_LENGTH}
            />
            <InviteSheet
              getLink={invitationLinkAction.bind(null, group.id)}
              days={INVITATION_DAYS}
            />
          </>
        )}
      </section>
    </>
  );
}
