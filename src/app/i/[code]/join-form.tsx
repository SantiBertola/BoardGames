"use client";

import { useActionState, useState } from "react";
import { CircleCheck, Plus } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import { cn } from "@/lib/utils";
import type { JoinState } from "../actions";
import { NEW_PLAYER } from "../new-player";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

type PlayerRecord = { matches: number; wins: number; lastGame: string | null };
type Guest = { id: string; name: string; record: PlayerRecord };

type Props = {
  groupName: string;
  /** Los jugadores invitados (sin cuenta) y activos del grupo, con sus partidas. */
  guests: Guest[];
  /** El nombre de la cuenta: se propone si es nuevo. */
  suggestedName: string;
  action: (previous: JoinState, formData: FormData) => Promise<JoinState>;
};

/**
 * "¿Sos alguno de estos jugadores?" (HU-06, boceto 3C, elegido por Santi el
 * 2026-12-16 al probar la lista): una tarjeta por invitado con lo que jugó
 * (partidas, victorias y la última), para reconocerse, y "No, soy nuevo" aparte.
 * El botón dorado dice a quién elegiste y, debajo, que no se deshace: es la
 * única confirmación (decidido por Santi el 2026-12-16).
 *
 * "No, soy nuevo" lleva siempre a "¿Con qué nombre jugás?" (boceto 4), con el
 * nombre de la cuenta ya escrito: el de Google suele ser "Santino Bertola" y en
 * el grupo es "Santi" (pedido por Santi el 2026-12-16). Ahí hay un "Volver" a la
 * lista, por si lo tocó sin querer. Si el grupo no tiene invitados, va directo ahí.
 */
export function JoinForm({ groupName, guests, suggestedName, action }: Props) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, (_previous, formData: FormData) => ({
      error: CONNECTION_ERROR,
      name: String(formData.get("name") ?? "") || undefined,
    })),
    null,
  );
  const [choice, setChoice] = useState<string | null>(null);
  const [naming, setNaming] = useState(false);
  const askName = guests.length === 0 || naming;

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
        <div className="mt-auto flex flex-col gap-2">
          <JoinButton pending={pending} label="Unirme" />
          {guests.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setNaming(false)}
              className="h-10 text-base text-muted-foreground"
            >
              Volver
            </Button>
          )}
        </div>
      </form>
    );
  }

  const chosen = guests.find((guest) => guest.id === choice);
  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-4">
      <p className="text-muted-foreground">Para unirte a {groupName}</p>
      <fieldset className="flex flex-col gap-3">
        <legend className="-mt-3 mb-3 font-heading text-2xl font-bold">
          ¿Sos alguno de estos jugadores?
        </legend>
        {guests.map((guest) => (
          <Option
            key={guest.id}
            value={guest.id}
            checked={choice === guest.id}
            onChange={setChoice}
            className="min-h-16 px-3 py-2.5"
          >
            <Avatar name={guest.name} tone="soft" className="size-9 text-xs" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-bold">{guest.name}</span>
              <span className="text-sm text-muted-foreground">{recordText(guest.record)}</span>
            </span>
            {choice === guest.id && (
              <CircleCheck aria-hidden className="size-6 flex-none text-primary" />
            )}
          </Option>
        ))}
        <Option
          value={NEW_PLAYER}
          checked={choice === NEW_PLAYER}
          onChange={setChoice}
          className="h-12 justify-center gap-2 font-bold text-primary"
        >
          <Plus aria-hidden className="size-5" />
          No, soy nuevo
        </Option>
      </fieldset>
      <FormError message={state && !state.field ? state.error : undefined} />
      <div className="mt-auto flex flex-col gap-2">
        {choice === NEW_PLAYER ? (
          // Todavía no se une: primero elige su nombre en el grupo.
          <Button
            type="button"
            onClick={() => setNaming(true)}
            className="h-12 w-full bg-gold text-base font-bold text-gold-foreground hover:bg-gold/90"
          >
            Seguir
          </Button>
        ) : (
          <JoinButton
            pending={pending}
            disabled={choice === null}
            label={chosen ? `Soy ${chosen.name}, unirme` : "Unirme"}
          />
        )}
        {chosen && (
          <p className="text-center text-sm text-muted-foreground">
            {chosen.record.matches === 1 && "Te quedás con su partida. "}
            {chosen.record.matches > 1 && `Te quedás con sus ${chosen.record.matches} partidas. `}
            No se puede deshacer.
          </p>
        )}
      </div>
    </form>
  );
}

/**
 * Una tarjeta para elegir (boceto 3C): por dentro es un radio de verdad, invisible,
 * así anda con el teclado y el lector de pantalla. La elegida va con borde azul
 * y fondo amarillo suave.
 */
function Option({
  value,
  checked,
  onChange,
  className,
  children,
}: {
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        checked && "border-2 border-primary bg-gold/20",
        className,
      )}
    >
      <input
        type="radio"
        name="playerId"
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        // Transparente y del tamaño de toda la tarjeta: el toque cae en el radio.
        className="absolute inset-0 cursor-pointer appearance-none rounded-2xl outline-none"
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

/** "6 partidas · ganó 2 · última: Catan", para reconocerse (boceto 3C). */
function recordText({ matches, wins, lastGame }: PlayerRecord): string {
  if (matches === 0) return "Todavía no jugó";
  const parts = [matches === 1 ? "1 partida" : `${matches} partidas`];
  if (wins > 0) parts.push(`ganó ${wins}`);
  if (lastGame) parts.push(`última: ${lastGame}`);
  return parts.join(" · ");
}
