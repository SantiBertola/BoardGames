import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BackTopBar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { getMyProfiles } from "@/modules/estadisticas";
import { LAST_GROUP_COOKIE, pickGroupToOpen } from "@/modules/grupos";
import { getCurrentUser, getMyAvatarUrl } from "@/modules/identidad";
import { signOutAction } from "../(cuenta)/actions";
import { ProfileNumbers } from "../grupos/[id]/player-profile";
import { MyGroupPicker } from "./group-picker";
import { PhotoEditor } from "./photo-editor";

export const metadata: Metadata = { title: "Vos" };

/**
 * "Vos" (boceto C de docs/bocetos/sprint-03-menu-cuenta.md, elegido por Santi el
 * 2026-12-19): se abre tocando tu inicial. Arriba vos (nombre y email), después
 * tu perfil completo en el grupo del que venís (el de la HU-28: tu lugar, los
 * cuatro números, el juego favorito y el mejor juego) y, al pie, "Cerrar sesión".
 *
 * Al probarlo (2026-12-21), Santi pidió que "Vos" sea directamente el perfil, en
 * lugar de la tarjeta chica con "Ver todo mi perfil" (que llevaba a la Tabla y
 * "volver" no traía acá), y sacar "Mi cuenta" hasta que tenga algo propio
 * (cambiar la contraseña llega con la HU-03).
 *
 * Arriba de los números, un selector (pedido de Santi ese mismo día) con "Todos
 * mis grupos" y cada grupo (`?grupo=`). Arranca en el último grupo que usaste:
 * la cookie que guarda cada pantalla del grupo (la misma que usa `/`), o sea el
 * grupo en el que tocaste tu inicial. Sin grupos, no hay perfil. Sin la barra de
 * abajo: es tuya, no del grupo.
 */
export default function YouPage({ searchParams }: PageProps<"/cuenta">) {
  return (
    <div className="flex flex-1 flex-col">
      {/* Volver va a `/`, que te devuelve a tu último grupo. */}
      <BackTopBar title="Vos" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-6">
        <Suspense fallback={<div className="h-14" />}>
          <You searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function You({ searchParams }: Pick<PageProps<"/cuenta">, "searchParams">) {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");
  const avatarUrl = await getMyAvatarUrl();

  return (
    <>
      <section className="flex items-center gap-3">
        {/* Tu foto: tocarla la cambia (docs/bocetos/sprint-03-fotos.md). */}
        <PhotoEditor name={user.name} avatarUrl={avatarUrl} />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-3xl font-bold">{user.name}</span>
          <span className="truncate text-sm text-muted-foreground">{user.email}</span>
        </div>
      </section>

      <MyProfile searchParams={searchParams} />

      <form action={signOutAction} className="mt-auto flex flex-col">
        <Button type="submit" variant="ghost" className="h-12 text-base font-semibold text-primary">
          Cerrar sesión
        </Button>
      </form>
    </>
  );
}

/** Tu perfil en el grupo elegido (o en todos): el selector, tu puesto, los números y los juegos. */
async function MyProfile({ searchParams }: Pick<PageProps<"/cuenta">, "searchParams">) {
  const [{ grupo }, cookieStore, { all, groups }] = await Promise.all([
    searchParams,
    cookies(),
    getMyProfiles(),
  ]);
  if (groups.length === 0) return null;
  // Sin `?grupo=` (o con uno que no es tuyo), el grupo en el que tocaste tu inicial.
  const ids = groups.map(({ groupId }) => ({ id: groupId ?? "" }));
  const wanted = typeof grupo === "string" ? grupo : undefined;
  const fallbackId = pickGroupToOpen(ids, cookieStore.get(LAST_GROUP_COOKIE)?.value);
  const selected =
    wanted === "todos"
      ? all
      : (groups.find((group) => group.groupId === wanted) ??
        groups.find((group) => group.groupId === fallbackId) ??
        groups[0]);
  const options = [
    { id: "todos", name: "Todos mis grupos", played: all.played, position: null },
    ...groups.map((group) => ({
      id: group.groupId ?? "",
      name: group.groupName ?? "",
      played: group.played,
      position: group.position,
    })),
  ];

  return (
    <section
      aria-label={
        selected.groupName ? `Tu perfil en ${selected.groupName}` : "Tu perfil en todos tus grupos"
      }
      className="flex flex-col gap-3"
    >
      <MyGroupPicker options={options} selectedId={selected.groupId ?? "todos"} />
      {selected.played > 0 ? (
        <ProfileNumbers profile={selected} you />
      ) : (
        <p className="text-sm text-muted-foreground">Todavía no jugaste ninguna partida.</p>
      )}
    </section>
  );
}
