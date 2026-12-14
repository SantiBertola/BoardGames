import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/top-bar";
import {
  MAX_GROUP_NAME_LENGTH,
  MAX_PLAYER_NAME_LENGTH,
  canEditGroup,
  getMyGroup,
} from "@/modules/grupos";
import { addGuestPlayerAction, renameGroupAction, renameGuestPlayerAction } from "../../actions";
import { AddPlayerForm } from "./add-player-form";
import { InlineNameEditor } from "./inline-name-editor";

export const metadata: Metadata = { title: "Grupo" };

/**
 * Grupo: jugadores y ajustes (boceto 2c). Lo que antes estaba en la página del
 * grupo: la lista de jugadores, agregar invitados (HU-08), y cambiar el nombre de
 * los invitados (HU-33) y del grupo (HU-32), editándolos ahí mismo (2d).
 * Solo los administradores ven "Editar" y "Agregar".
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
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Jugadores</h2>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
            {isAdmin ? "Sos administrador" : "Sos miembro"}
          </span>
        </div>
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {group.players.map((player) => {
            const row = (
              <>
                <Avatar
                  name={player.name}
                  tone={player.isGuest ? "soft" : "primary"}
                  className="size-9 text-xs"
                />
                <span className={rowText}>{player.name}</span>
                {player.isMe && <span className={tagText}>Vos</span>}
                {player.isGuest && <span className={tagText}>Invitado</span>}
              </>
            );
            return (
              <li key={player.id}>
                {player.isGuest && isAdmin ? (
                  <InlineNameEditor
                    name={player.name}
                    action={renameGuestPlayerAction.bind(null, group.id, player.id)}
                    maxLength={MAX_PLAYER_NAME_LENGTH}
                    fieldLabel={`Nombre de ${player.name}`}
                    editLabel={`Editar a ${player.name}`}
                  >
                    {row}
                  </InlineNameEditor>
                ) : (
                  <div className="flex min-h-14 items-center gap-3 px-4 py-1">{row}</div>
                )}
              </li>
            );
          })}
        </ul>
        {isAdmin && (
          <AddPlayerForm
            action={addGuestPlayerAction.bind(null, group.id)}
            maxLength={MAX_PLAYER_NAME_LENGTH}
          />
        )}
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">Nombre del grupo</h2>
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {isAdmin ? (
            <InlineNameEditor
              name={group.name}
              action={renameGroupAction.bind(null, group.id)}
              maxLength={MAX_GROUP_NAME_LENGTH}
              fieldLabel="Nombre del grupo"
              editLabel="Editar el nombre del grupo"
            >
              <span className={rowText}>{group.name}</span>
            </InlineNameEditor>
          ) : (
            <div className="flex min-h-14 items-center px-4 py-1">
              <span className={rowText}>{group.name}</span>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
