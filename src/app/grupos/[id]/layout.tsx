import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { AvatarsProvider } from "@/components/avatar-face";
import { AccountLink, TopBarFrame } from "@/components/top-bar";
import {
  MAX_GROUP_NAME_LENGTH,
  canEditGroup,
  getMyGroup,
  getPlayerAvatars,
  lastGroupCookie,
  listMyGroups,
} from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import { renameGroupAction } from "../actions";
import { BottomNav } from "./bottom-nav";
import { GroupSwitcher } from "./group-switcher";
import { RememberLastGroup } from "./remember-last-group";

/**
 * El marco de todas las pantallas de un grupo (HU-30, docs/bocetos/sprint-02.md):
 * - arriba, el nombre del grupo (abre "Tus grupos") y tu inicial (abre tu cuenta);
 * - abajo, las cinco secciones: Inicio, Partidas, Tabla, Juegos y Grupo.
 *
 * Acá se cargan también las fotos de perfil de los jugadores (`AvatarsProvider`).
 *
 * Acá se chequea una sola vez que seas miembro: si no, "no encontrado", sea cual
 * sea la sección. Y se guarda este grupo como el último que usaste.
 *
 * El layout no es async: el `id` y la sesión se leen adentro del Suspense, así lo
 * fijo se muestra al instante (Cache Components).
 */
export default function GroupLayout({ children, params }: LayoutProps<"/grupos/[id]">) {
  return (
    <Suspense fallback={<GroupShellFallback />}>
      <GroupShell params={params}>{children}</GroupShell>
    </Suspense>
  );
}

async function GroupShell({
  children,
  params,
}: Pick<LayoutProps<"/grupos/[id]">, "children" | "params">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");
  const [group, myGroups, avatars] = await Promise.all([
    getMyGroup(id),
    listMyGroups(),
    getPlayerAvatars(id),
  ]);
  // Si no existe o no sos miembro, se ve igual: "no encontrado".
  if (!group) notFound();
  const me = group.players.find((player) => player.isMe);

  return (
    <div className="flex flex-1 flex-col">
      <TopBarFrame>
        <GroupSwitcher
          current={{ id: group.id, name: group.name, role: group.role }}
          groups={myGroups}
          rename={canEditGroup(group.role) ? renameGroupAction.bind(null, group.id) : undefined}
          maxNameLength={MAX_GROUP_NAME_LENGTH}
        />
        <AccountLink
          // Tu nombre en este grupo (el de tu jugador), no el de la cuenta: si entraste
          // como "Belén", arriba va "BE" y no las iniciales de tu cuenta (2026-12-22).
          userName={me?.name ?? user.name}
          avatarUrl={avatars[me?.id ?? ""]}
        />
      </TopBarFrame>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-4">
        {/* La foto de cada jugador, para todos los círculos del grupo. */}
        <AvatarsProvider avatars={avatars}>{children}</AvatarsProvider>
      </main>
      <BottomNav groupId={group.id} />
      <RememberLastGroup cookie={lastGroupCookie(group.id)} />
    </div>
  );
}

/** Mientras llega el grupo: las dos barras vacías, para que nada salte de lugar. */
function GroupShellFallback() {
  return (
    <div className="flex flex-1 flex-col">
      <TopBarFrame>
        <span className="h-12" />
      </TopBarFrame>
      <div className="flex-1" />
      <div className="sticky bottom-0 h-[61px] border-t border-border bg-card" />
    </div>
  );
}
