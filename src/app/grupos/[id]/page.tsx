import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { MAX_PLAYER_NAME_LENGTH, canEditGroup, getMyGroup } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import { buttonVariants } from "@/components/ui/button";
import { addGuestPlayerAction } from "../actions";
import { TopBar } from "../top-bar";
import { AddPlayerForm } from "./add-player-form";

export const metadata: Metadata = { title: "Grupo" };

/**
 * Página del grupo, mínima por ahora (HU-04): el nombre, tu rol y los jugadores.
 * Los administradores pueden agregar jugadores invitados (HU-08) y cambiarles
 * el nombre (HU-33).
 *
 * La página no es async: el `id` de la dirección y la sesión se leen adentro del
 * Suspense, así la parte fija se muestra al instante (Cache Components).
 */
export default function GroupPage({ params }: PageProps<"/grupos/[id]">) {
  return (
    <Suspense fallback={<TopBar title="" />}>
      <Group params={params} />
    </Suspense>
  );
}

async function Group({ params }: Pick<PageProps<"/grupos/[id]">, "params">) {
  const { id } = await params;
  if (!(await getCurrentUser())) redirect("/ingresar");
  const group = await getMyGroup(id);
  // Si no existe o no sos miembro, se ve igual: "no encontrado".
  if (!group) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title={group.name} />
      <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-6 py-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {group.role === "ADMIN"
              ? "Sos administrador de este grupo."
              : "Sos miembro de este grupo."}
          </p>
          {canEditGroup(group.role) && (
            <Link
              href={`/grupos/${group.id}/editar`}
              className={buttonVariants({ variant: "outline", className: "h-12 px-4 text-base" })}
            >
              Cambiar nombre
            </Link>
          )}
        </div>
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">Jugadores</h2>
          <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
            {group.players.map((player) => (
              <li key={player.id} className="flex min-h-12 items-center gap-3 px-4 py-2">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {initials(player.name)}
                </span>
                <span className="flex-1">{player.name}</span>
                {player.isMe && <span className="text-sm text-muted-foreground">Vos</span>}
                {player.isGuest && <span className="text-sm text-muted-foreground">Invitado</span>}
                {player.isGuest && canEditGroup(group.role) && (
                  <Link
                    href={`/grupos/${group.id}/jugadores/${player.id}/editar`}
                    aria-label={`Editar a ${player.name}`}
                    className={buttonVariants({
                      variant: "ghost",
                      className: "-mr-2 h-12 px-3 text-base",
                    })}
                  >
                    Editar
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {canEditGroup(group.role) && (
            <AddPlayerForm
              action={addGuestPlayerAction.bind(null, group.id)}
              maxLength={MAX_PLAYER_NAME_LENGTH}
            />
          )}
        </section>
      </main>
    </div>
  );
}

/** "Santi Bertola" → "SB"; "Santi" → "SA". */
function initials(name: string): string {
  const words = name.split(" ").filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}
