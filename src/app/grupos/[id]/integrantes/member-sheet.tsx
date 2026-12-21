"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ChevronRight, Crown, Info, Trophy } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { Role } from "@/modules/grupos";
import type { RoleFormState } from "../../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

type Props = {
  playerId: string;
  name: string;
  role: Role;
  isMe: boolean;
  /** Si podés dejar de ser administrador (queda otro). Solo importa en tu fila. */
  canStopBeingAdmin: boolean;
  /** Por qué no podés dejar de serlo, para mostrarlo debajo del botón apagado. */
  onlyAdminText: string;
  /** La Server Action que cambia el rol (ya atada al grupo, al jugador y al rol nuevo). */
  action: () => Promise<RoleFormState>;
  /** Su perfil (HU-28): la hoja suma "Ver su perfil" arriba del botón del rol. */
  profileHref: string;
  /** Lo que se ve en la fila (avatar, nombre, rol, "Vos"). */
  children: React.ReactNode;
};

/**
 * La fila de un integrante con cuenta, vista por un administrador (HU-07,
 * boceto 1A de docs/bocetos/sprint-03-administradores.html): toda la fila es un
 * botón con una flechita que abre una hoja, como la de "Tus grupos", con un solo
 * botón:
 * - a un miembro: "Nombrar administrador", sin confirmación;
 * - a otro administrador: "Sacarle el rol de administrador", sin confirmación
 *   (se deshace con un toque);
 * - a vos: "Dejar de ser administrador", con confirmación (es lo único que no
 *   podés deshacer solo), o apagado y con la explicación si sos el único.
 */
export function MemberSheet({ children, ...props }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="flex min-h-14 w-full items-center gap-3 px-4 py-1 text-left hover:bg-muted">
        {children}
        <ChevronRight aria-hidden className="size-5 flex-none text-muted-foreground/60" />
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      >
        <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />
        {/* Se arma cada vez que se abre la hoja: arranca sin el error de la vez anterior. */}
        <RoleForm {...props} onSaved={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function RoleForm({
  playerId,
  name,
  role,
  isMe,
  canStopBeingAdmin,
  onlyAdminText,
  action,
  profileHref,
  onSaved,
}: Omit<Props, "children"> & { onSaved: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(async () => {
    const next = await withConnectionError(action, { error: CONNECTION_ERROR })();
    if (next?.saved) onSaved();
    return next;
  }, null);

  const error = state?.error && (
    <p role="alert" className="text-sm font-medium text-destructive">
      {state.error}
    </p>
  );

  // Cada formulario con su `key`: si React reusara el botón "Dejar de ser
  // administrador" como el "Dejar de serlo" de la confirmación, el mismo toque
  // lo convertiría en submit y confirmaría sin preguntar.
  if (confirming) {
    return (
      <form key="confirmar" action={formAction} className="flex flex-col gap-3">
        <SheetTitle className="text-lg font-bold">¿Dejar de ser administrador?</SheetTitle>
        <p className="text-sm text-muted-foreground">
          No vas a poder armar ni finalizar partidas. Para volver a serlo, te tiene que nombrar otro
          administrador.
        </p>
        {error}
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 items-center justify-center rounded-xl bg-destructive text-base font-bold text-white disabled:opacity-60"
        >
          Dejar de serlo
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="flex h-12 items-center justify-center text-base font-semibold text-primary"
        >
          Cancelar
        </button>
      </form>
    );
  }

  const isAdmin = role === "ADMIN";
  return (
    <form key="rol" action={formAction} className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Avatar name={name} playerId={playerId} className="size-10 text-xs" />
        <span className="flex min-w-0 flex-col">
          <SheetTitle className="truncate text-lg font-bold">
            {name}
            {isMe && " (vos)"}
          </SheetTitle>
          <RoleLabel role={role} />
        </span>
      </div>
      {/* El perfil (HU-28, pedido por Santi el 2026-12-19: también desde Grupo). */}
      <Link
        href={profileHref}
        className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card text-base font-bold text-primary"
      >
        <Trophy aria-hidden className="size-5" />
        {isMe ? "Ver tu perfil" : "Ver su perfil"}
      </Link>
      {error}
      {!isAdmin ? (
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-base font-bold text-primary-foreground disabled:opacity-60"
        >
          <Crown aria-hidden className="size-5" />
          Nombrar administrador
        </button>
      ) : isMe ? (
        <button
          type="button"
          disabled={!canStopBeingAdmin}
          onClick={() => setConfirming(true)}
          className="flex h-12 items-center justify-center rounded-xl border border-destructive bg-background text-base font-bold text-destructive disabled:opacity-45"
        >
          Dejar de ser administrador
        </button>
      ) : (
        <button
          type="submit"
          disabled={pending}
          className="flex h-12 items-center justify-center rounded-xl border border-destructive bg-background text-base font-bold text-destructive disabled:opacity-60"
        >
          Sacarle el rol de administrador
        </button>
      )}
      <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
        {isMe && isAdmin && !canStopBeingAdmin && (
          <Info aria-hidden className="mt-0.5 size-4 flex-none" />
        )}
        {!isAdmin
          ? "Va a poder armar y finalizar partidas, agregar jugadores e invitar amigos."
          : !isMe
            ? "Sigue en el grupo como miembro."
            : canStopBeingAdmin
              ? "Vas a seguir en el grupo como miembro."
              : onlyAdminText}
      </p>
    </form>
  );
}

/** "Administrador" con la coronita, o "Miembro", debajo del nombre. */
export function RoleLabel({ role }: { role: Role }) {
  return role === "ADMIN" ? (
    <span className="flex items-center gap-1 text-sm font-bold text-primary">
      <Crown aria-hidden className="size-3.5 flex-none text-[#C9A400]" />
      Administrador
    </span>
  ) : (
    <span className="text-sm text-muted-foreground">Miembro</span>
  );
}
