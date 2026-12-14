"use client";

import { useState } from "react";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { ChevronDown, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NameFormState } from "../actions";
import { NameEditor } from "../name-editor";

type Group = { id: string; name: string; role: "ADMIN" | "MEMBER" };

const ROLE_LABEL = { ADMIN: "Administrador", MEMBER: "Miembro" } as const;

/**
 * El nombre del grupo, arriba a la izquierda: abre la hoja "Tus grupos" (HU-30,
 * boceto 3a). Está siempre, aunque tengas un solo grupo: desde la hoja se crea otro.
 *
 * Si sos administrador, en la hoja también le cambiás el nombre al grupo en el
 * que estás (HU-32): su fila tiene "Editar", que abre una ventanita.
 */
export function GroupSwitcher({
  current,
  groups,
  rename,
  maxNameLength,
}: {
  current: Group;
  groups: Group[];
  /** La Server Action para renombrar este grupo; solo llega si sos administrador. */
  rename?: (previous: NameFormState, formData: FormData) => Promise<NameFormState>;
  maxNameLength: number;
}) {
  const [open, setOpen] = useState(false);
  // La sección en la que estás ("integrantes", "tabla"…; null en el inicio): al
  // elegir otro grupo vas a la misma sección del otro.
  const section = useSelectedLayoutSegment();
  const suffix = section ? `/${section}` : "";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {/* El nombre del grupo es el título de la pantalla, y a la vez el botón. */}
      <h1 className="min-w-0 flex-1">
        <SheetTrigger className="flex min-h-12 max-w-full items-center gap-1 rounded-lg px-1.5 text-left font-heading text-xl font-bold hover:bg-muted">
          <span className="truncate">{current.name}</span>
          <ChevronDown aria-hidden className="size-5 flex-none" strokeWidth={2.4} />
          <span className="sr-only">: cambiar de grupo</span>
        </SheetTrigger>
      </h1>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />
        <SheetTitle className="text-lg font-bold">Tus grupos</SheetTitle>
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {groups.map((group) => {
            if (group.id === current.id) {
              // El grupo en el que estás: fondo celeste y franja azul (sin tilde,
              // para que no compita con "Editar"). No es un link (ya estás ahí);
              // si sos administrador, tiene "Editar".
              const summary = <GroupSummary group={group} isCurrent />;
              return (
                <li
                  key={group.id}
                  aria-current="true"
                  // Una franja azul a la izquierda y el nombre en azul: se nota cuál
                  // es, sin un ícono que compita con "Editar".
                  className="border-l-4 border-l-primary bg-secondary"
                >
                  {rename ? (
                    <NameEditor
                      name={current.name}
                      action={rename}
                      maxLength={maxNameLength}
                      title="Cambiarle el nombre al grupo"
                      fieldLabel="Nombre del grupo"
                      editLabel="Editar el nombre del grupo"
                    >
                      {summary}
                    </NameEditor>
                  ) : (
                    <div className="flex min-h-14 items-center gap-3 px-4 py-2">{summary}</div>
                  )}
                </li>
              );
            }
            return (
              <li key={group.id}>
                <Link
                  href={`/grupos/${group.id}${suffix}`}
                  // Se cierra al elegir: si no, al volver atrás la hoja seguiría abierta.
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center gap-3 px-4 py-2 hover:bg-muted"
                >
                  <GroupSummary group={group} />
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href="/grupos/nuevo"
          onClick={() => setOpen(false)}
          className={buttonVariants({
            variant: "outline",
            className: "h-12 border-primary/30 bg-card text-base font-semibold text-primary",
          })}
        >
          <Plus aria-hidden className="size-5" />
          Crear otro grupo
        </Link>
      </SheetContent>
    </Sheet>
  );
}

/** El nombre del grupo y tu rol. Al actual, los lectores de pantalla le suman "estás acá". */
function GroupSummary({ group, isCurrent = false }: { group: Group; isCurrent?: boolean }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={isCurrent ? "truncate font-bold text-primary" : "truncate font-semibold"}>
          {group.name}
          {isCurrent && <span className="sr-only"> (estás acá)</span>}
        </span>
        <span className="text-sm text-muted-foreground">{ROLE_LABEL[group.role]}</span>
      </span>
    </>
  );
}
