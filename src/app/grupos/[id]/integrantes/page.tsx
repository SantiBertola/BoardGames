import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import {
  INVITATION_DAYS,
  MAX_PLAYER_NAME_LENGTH,
  ONLY_ADMIN_ERROR,
  canEditGroup,
  canStopBeingAdmin,
  getMyGroup,
} from "@/modules/grupos";
import {
  addGuestPlayerAction,
  changeRoleAction,
  invitationLinkAction,
  renameGuestPlayerAction,
} from "../../actions";
import { NameEditor } from "../../name-editor";
import { AddPlayerForm } from "./add-player-form";
import { InviteSheet } from "./invite-sheet";
import { MemberSheet, RoleLabel } from "./member-sheet";

export const metadata: Metadata = { title: "Grupo" };

/**
 * Grupo: los jugadores (boceto 2c). Lo que antes estaba en la página del grupo:
 * la lista de jugadores (vos primero), agregar invitados (HU-08) y cambiarles el
 * nombre desde una ventanita (HU-33). Solo los administradores ven "Editar",
 * "Agregar" e "Invitar amigos" (HU-05). El nombre del grupo se cambia desde la
 * hoja "Tus grupos".
 *
 * Debajo del nombre de cada uno con cuenta va su rol, y un administrador toca
 * su fila para nombrarlo administrador o sacarle el rol (HU-07, boceto 1A de
 * docs/bocetos/sprint-03-administradores.html).
 *
 * Cada jugador abre su perfil (HU-28, pedido por Santi el 2026-12-19): la fila
 * entera, o "Ver su perfil" en la hoja del administrador, o el nombre del
 * invitado (al lado de "Editar").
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
                  playerId={player.id}
                  tone={player.isGuest ? "soft" : "primary"}
                  className="size-9 text-xs"
                />
                {player.role ? (
                  // El rol de cada uno con cuenta, debajo de su nombre (HU-07).
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{player.name}</span>
                    <RoleLabel role={player.role} />
                  </span>
                ) : (
                  <span className={rowText}>{player.name}</span>
                )}
                {player.isMe && <span className={tagText}>Vos</span>}
                {player.isGuest && <span className={tagText}>Invitado</span>}
              </>
            );
            // Su perfil (HU-28, pedido por Santi el 2026-12-19: también desde Grupo).
            const profileHref = `/grupos/${group.id}/integrantes/${player.id}`;
            return (
              <li key={player.id}>
                {player.role && isAdmin ? (
                  <MemberSheet
                    playerId={player.id}
                    name={player.name}
                    role={player.role}
                    isMe={player.isMe}
                    canStopBeingAdmin={canStopBeingAdmin(group.adminCount)}
                    onlyAdminText={ONLY_ADMIN_ERROR}
                    profileHref={profileHref}
                    action={changeRoleAction.bind(
                      null,
                      group.id,
                      player.id,
                      player.role === "ADMIN" ? "MEMBER" : "ADMIN",
                    )}
                  >
                    {row}
                  </MemberSheet>
                ) : player.isGuest && isAdmin ? (
                  <NameEditor
                    name={player.name}
                    action={renameGuestPlayerAction.bind(null, group.id, player.id)}
                    maxLength={MAX_PLAYER_NAME_LENGTH}
                    title={`Cambiarle el nombre a ${player.name}`}
                    fieldLabel={`Nombre de ${player.name}`}
                    editLabel={`Editar a ${player.name}`}
                  >
                    <Link
                      href={profileHref}
                      className="flex min-h-12 min-w-0 flex-1 items-center gap-3"
                    >
                      {row}
                    </Link>
                  </NameEditor>
                ) : (
                  <Link
                    href={profileHref}
                    className="flex min-h-14 items-center gap-3 px-4 py-1 hover:bg-muted"
                  >
                    {row}
                    <ChevronRight
                      aria-hidden
                      className="size-5 flex-none text-muted-foreground/60"
                    />
                  </Link>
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
