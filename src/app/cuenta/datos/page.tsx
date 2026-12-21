import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Avatar, BackTopBar } from "@/components/top-bar";
import { getCurrentUser } from "@/modules/identidad";

export const metadata: Metadata = { title: "Mi cuenta" };

/**
 * "Mi cuenta" (desde la fila de "Vos"): lo que antes era "Tu cuenta" (boceto 5a),
 * tu nombre y tu email. "Cerrar sesión" quedó en "Vos". Cambiar la contraseña
 * (HU-03), verificar el email (HU-31) y cambiar el nombre llegan con sus historias.
 */
export default function MyAccountPage() {
  return (
    <div className="flex flex-1 flex-col">
      <BackTopBar title="Mi cuenta" backHref="/cuenta" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-6">
        <Suspense fallback={<div className="h-14" />}>
          <Account />
        </Suspense>
      </main>
    </div>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");

  return (
    <dl className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={user.name} className="size-14 text-xl" />
        <div className="flex min-w-0 flex-col">
          <dt className="text-xs font-semibold text-muted-foreground">Nombre</dt>
          <dd className="truncate text-lg font-semibold">{user.name}</dd>
        </div>
      </div>
      <div className="flex flex-col rounded-2xl border border-border bg-card px-3 py-2.5">
        <dt className="text-xs font-semibold text-muted-foreground">Email</dt>
        <dd className="truncate">{user.email}</dd>
      </div>
    </dl>
  );
}
