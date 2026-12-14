import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BackTopBar } from "@/components/top-bar";
import { getCurrentUser } from "@/modules/identidad";
import { MAX_GROUP_NAME_LENGTH } from "@/modules/grupos";
import { createGroupAction } from "../actions";
import { GroupNameForm } from "../group-name-form";

export const metadata: Metadata = { title: "Nuevo grupo" };

/** Crear grupo (HU-04, boceto 4 de docs/bocetos/sprint-01.md). */
export default function NewGroupPage() {
  return (
    <div className="flex flex-1 flex-col">
      <BackTopBar title="Nuevo grupo" />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-6 py-6">
        <Suspense fallback={null}>
          <SignedInOnly>
            <GroupNameForm
              action={createGroupAction}
              maxLength={MAX_GROUP_NAME_LENGTH}
              hint="Vas a quedar como administrador y con tu jugador ya creado."
              submitLabel="Crear grupo"
              pendingLabel="Creando grupo…"
            />
          </SignedInOnly>
        </Suspense>
      </main>
    </div>
  );
}

/** Sin sesión no se puede crear un grupo: manda a ingresar. */
async function SignedInOnly({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");
  return children;
}
