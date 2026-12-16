"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import { cn } from "@/lib/utils";
import type { JoinState } from "../actions";
import { NEW_PLAYER } from "../new-player";

type Guest = { id: string; name: string; matches: number };

type Props = {
  groupName: string;
  /** Los jugadores invitados (sin cuenta) y activos del grupo, con sus partidas. */
  guests: Guest[];
  /** El nombre de la cuenta: se propone si es nuevo. */
  suggestedName: string;
  action: (previous: JoinState, formData: FormData) => Promise<JoinState>;
};

/**
 * "¿Sos alguno de estos jugadores?" (HU-06, boceto 3A): una fila por invitado,
 * con sus partidas, y "No, soy nuevo" al final. El botón dorado dice a quién
 * elegiste y, debajo, que no se deshace: es la única confirmación (decidido por
 * Santi el 2026-12-16).
 *
 * Si es nuevo, se usa el nombre de su cuenta. Si ya hay un jugador que se llama
 * así, o si el grupo no tiene invitados, pasa a "¿Con qué nombre jugás?" (boceto 4).
 */
export function JoinForm({ groupName, guests, suggestedName, action }: Props) {
  const [state, formAction, pending] = useActionState(action, null);
  const [choice, setChoice] = useState<string | null>(null);
  const askName = guests.length === 0 || state?.field === "name";

  if (askName) {
    return (
      <form action={formAction} noValidate className="flex flex-1 flex-col gap-4">
        <input type="hidden" name="playerId" value={NEW_PLAYER} />
        <p className="text-muted-foreground">Para unirte a {groupName}</p>
        <h1 className="-mt-3 text-2xl font-bold">¿Con qué nombre jugás?</h1>
        <p className="-mt-2 text-sm text-muted-foreground">
          Así te van a ver en las partidas de este grupo.
        </p>
        <FormField
          name="name"
          label="Tu nombre en el grupo"
          autoComplete="off"
          defaultValue={state?.name ?? suggestedName}
          error={state?.field === "name" ? state.error : undefined}
        />
        <FormError message={state && !state.field ? state.error : undefined} />
        <JoinButton pending={pending} label="Unirme" className="mt-auto" />
      </form>
    );
  }

  const chosen = guests.find((guest) => guest.id === choice);
  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-4">
      <input type="hidden" name="name" value={suggestedName} />
      <p className="text-muted-foreground">Para unirte a {groupName}</p>
      <fieldset className="flex flex-col gap-4">
        <legend className="-mt-3 mb-4 font-heading text-2xl font-bold">
          ¿Sos alguno de estos jugadores?
        </legend>
        <p className="-mt-2 text-sm text-muted-foreground">
          Si ya jugabas con ellos, elegite y te quedás con tus partidas.
        </p>
        <div className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {guests.map((guest) => (
            <Option
              key={guest.id}
              value={guest.id}
              checked={choice === guest.id}
              onChange={setChoice}
            >
              <Avatar name={guest.name} tone="soft" className="size-9 text-xs" />
              <span className="min-w-0 flex-1 truncate font-bold">{guest.name}</span>
              <span className="text-sm text-muted-foreground">{matchesText(guest.matches)}</span>
            </Option>
          ))}
          <Option value={NEW_PLAYER} checked={choice === NEW_PLAYER} onChange={setChoice}>
            <span
              aria-hidden
              className="flex size-9 flex-none items-center justify-center rounded-full border-2 border-dashed border-border text-muted-foreground"
            >
              <Plus className="size-4" />
            </span>
            <span className="flex-1">No, soy nuevo</span>
          </Option>
        </div>
      </fieldset>
      <FormError message={state?.error} />
      <div className="mt-auto flex flex-col gap-2">
        <JoinButton
          pending={pending}
          disabled={choice === null}
          label={chosen ? `Soy ${chosen.name}, unirme` : "Unirme"}
        />
        {chosen && (
          <p className="text-center text-sm text-muted-foreground">
            {chosen.matches === 1 && "Te quedás con su partida. "}
            {chosen.matches > 1 && `Te quedás con sus ${chosen.matches} partidas. `}
            No se puede deshacer.
          </p>
        )}
      </div>
    </form>
  );
}

/** Una fila de la lista: un radio de verdad (anda con el teclado y el lector de pantalla). */
function Option({
  value,
  checked,
  onChange,
  children,
}: {
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "flex min-h-14 cursor-pointer items-center gap-3 px-4 py-1",
        checked && "bg-gold/20",
      )}
    >
      <input
        type="radio"
        name="playerId"
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="size-5.5 flex-none accent-primary"
      />
      {children}
    </label>
  );
}

function JoinButton({
  pending,
  disabled,
  label,
  className,
}: {
  pending: boolean;
  disabled?: boolean;
  label: string;
  className?: string;
}) {
  return (
    <Button
      type="submit"
      disabled={pending || disabled}
      className={cn(
        "h-12 w-full bg-gold text-base font-bold text-gold-foreground hover:bg-gold/90",
        className,
      )}
    >
      {pending ? "Uniéndote…" : label}
    </Button>
  );
}

function matchesText(matches: number): string {
  return matches === 1 ? "1 partida" : `${matches} partidas`;
}
