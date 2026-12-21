import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ChevronRight, UserRound } from "lucide-react";
import { Avatar, BackTopBar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { getPlayerProfile } from "@/modules/estadisticas";
import { LAST_GROUP_COOKIE, getMyGroup, listMyGroups, pickGroupToOpen } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import { signOutAction } from "../(cuenta)/actions";

export const metadata: Metadata = { title: "Vos" };

/**
 * "Vos" (boceto C de docs/bocetos/sprint-03-menu-cuenta.md, elegido por Santi el
 * 2026-12-19): se abre tocando tu inicial. Es "Tu cuenta" más grande: arriba vos,
 * después tus números en el grupo del que venís (con "Ver todo mi perfil", el de
 * la HU-28), la fila "Mi cuenta" y, al pie, "Cerrar sesión".
 *
 * El grupo es el último que usaste: la cookie que guarda cada pantalla del grupo
 * (la misma que usa `/`), así que es el grupo en el que tocaste tu inicial. Sin
 * grupos, no hay tarjeta de números. Sin la barra de abajo: es tuya, no del grupo.
 */
export default function YouPage() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Volver va a `/`, que te devuelve a tu último grupo. */}
      <BackTopBar title="Vos" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-6">
        <Suspense fallback={<div className="h-14" />}>
          <You />
        </Suspense>
      </main>
    </div>
  );
}

async function You() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");

  return (
    <>
      <section className="flex items-center gap-3">
        <Avatar name={user.name} className="size-14 text-xl" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-heading text-xl font-bold">{user.name}</span>
          <span className="truncate text-sm text-muted-foreground">{user.email}</span>
        </div>
      </section>

      <MyNumbers />

      <Link
        href="/cuenta/datos"
        className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2.5"
      >
        <span className="flex size-10 flex-none items-center justify-center rounded-xl bg-secondary text-primary">
          <UserRound aria-hidden className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-bold">Mi cuenta</span>
          {/* La contraseña llega con la HU-03: hasta entonces, solo nombre y email. */}
          <span className="text-sm text-muted-foreground">Nombre y email</span>
        </span>
        <ChevronRight aria-hidden className="size-5 text-border" />
      </Link>

      <form action={signOutAction} className="mt-auto flex flex-col">
        <Button type="submit" variant="ghost" className="h-12 text-base font-semibold text-primary">
          Cerrar sesión
        </Button>
      </form>
    </>
  );
}

/**
 * La tarjeta de tus números en el grupo: "En Los del jueves · 1.º", partidas,
 * victorias, % y puntos (contados como en la Tabla), el favorito y el mejor
 * juego, y "Ver todo mi perfil".
 */
async function MyNumbers() {
  const cookieStore = await cookies();
  const groupId = pickGroupToOpen(await listMyGroups(), cookieStore.get(LAST_GROUP_COOKIE)?.value);
  if (!groupId) return null;
  const group = await getMyGroup(groupId);
  const me = group?.players.find((player) => player.isMe);
  if (!group || !me) return null;
  const profile = await getPlayerProfile(group.id, me.id);
  if (!profile) return null;
  const { position, played, wins, points, favorite, best } = profile;

  return (
    <section
      aria-label={`Tus números en ${group.name}`}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3"
    >
      <h2 className="truncate text-xs font-bold tracking-wider text-muted-foreground uppercase">
        En {group.name}
        {position ? ` · ${position}.º` : ""}
      </h2>
      {played > 0 ? (
        <>
          <dl className="grid grid-cols-4 gap-1 text-center">
            <Stat value={played} label={played === 1 ? "Partida" : "Partidas"} />
            <Stat value={wins} label={wins === 1 ? "Victoria" : "Victorias"} />
            <Stat value={`${Math.round((100 * wins) / played)} %`} label="De victorias" />
            <Stat value={points} label={points === 1 ? "Punto" : "Puntos"} />
          </dl>
          <p className="text-sm text-muted-foreground">
            <b className="text-foreground">Favorito:</b> {favorite?.name ?? "todavía no"} ·{" "}
            <b className="text-foreground">Mejor:</b> {best?.name ?? "todavía no"}
          </p>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Todavía no jugaste ninguna partida.</p>
      )}
      <Link
        href={`/grupos/${group.id}/tabla/${me.id}`}
        className="flex h-11 items-center justify-center rounded-xl border border-border bg-background text-sm font-semibold text-primary"
      >
        Ver todo mi perfil
      </Link>
    </section>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-[11px] leading-tight font-semibold text-muted-foreground">{label}</dt>
      <dd className="font-heading text-2xl font-bold text-primary">{value}</dd>
    </div>
  );
}
