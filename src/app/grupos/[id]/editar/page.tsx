import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { MAX_GROUP_NAME_LENGTH, canEditGroup, getMyGroup } from "@/modules/grupos";
import { getCurrentUser } from "@/modules/identidad";
import { renameGroupAction } from "../../actions";
import { GroupNameForm } from "../../group-name-form";
import { TopBar } from "../../top-bar";

export const metadata: Metadata = { title: "Cambiar nombre" };

/** Cambiar el nombre del grupo (HU-32). Solo administradores. */
export default function EditGroupPage({ params }: PageProps<"/grupos/[id]/editar">) {
  return (
    <Suspense fallback={<TopBar title="Cambiar nombre" />}>
      <EditGroup params={params} />
    </Suspense>
  );
}

async function EditGroup({ params }: Pick<PageProps<"/grupos/[id]/editar">, "params">) {
  const { id } = await params;
  if (!(await getCurrentUser())) redirect("/ingresar");
  const group = await getMyGroup(id);
  // Un miembro que no es administrador tampoco ve esta pantalla.
  if (!group || !canEditGroup(group.role)) notFound();

  return (
    <div className="flex flex-1 flex-col">
      <TopBar title="Cambiar nombre" backHref={`/grupos/${group.id}`} />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-6 py-6">
        <GroupNameForm
          action={renameGroupAction.bind(null, group.id)}
          maxLength={MAX_GROUP_NAME_LENGTH}
          defaultName={group.name}
          submitLabel="Guardar"
          pendingLabel="Guardando…"
        />
      </main>
    </div>
  );
}
