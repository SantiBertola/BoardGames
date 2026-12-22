"use client";

import { useActionState, useState } from "react";
import { ChevronLeft, CircleCheck, Plus } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import { Button } from "@/components/ui/button";
import { FormError, FormField } from "@/components/form-field";
import { cn } from "@/lib/utils";
import type { JoinState } from "../actions";
import { NEW_PLAYER } from "../new-player";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";
import { PhotoEditor } from "@/app/cuenta/photo-editor";

/** Los meeples a mano en la bienvenida (los del boceto). */
const WELCOME_PRESETS = ["ganador", "casi-gana", "calculador", "tramposo"] as const;

type PlayerRecord = { matches: number; wins: number; lastGame: string | null };
type Guest = { id: string; name: string; record: PlayerRecord };

type Props = {
  groupName: string;
  /** Los jugadores invitados (sin cuenta) y activos del grupo, con sus partidas. */
  guests: Guest[];
  /** El nombre de la cuenta: se propone si es nuevo. */
  suggestedName: string;
  /** Tu foto o tu meeple, si ya tenés (para la bienvenida). */
  avatarUrl: string | null;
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
 *
 * Desde el 2026-12-22 (pedido de Santi, opción A de docs/bocetos/sprint-03-bienvenida.md),
 * elegir tu tarjeta o "No, soy nuevo" lleva a la bienvenida "¡Hola, Fede!", que
 * reemplaza a "¿Con qué nombre jugás?": tu nombre para corregir, tu foto o un
 * meeple, y "Entrar al grupo". Recién ahí se une. "Ahora no" entra sin cambiar
 * el nombre (el del invitado, o el de tu cuenta si sos nuevo).
 */
export function JoinForm({ groupName, guests, suggestedName, avatarUrl, action }: Props) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, (_previous, formData: FormData) => ({
      error: CONNECTION_ERROR,
      name: String(formData.get("name") ?? "") || undefined,
    })),
    null,
  );
  const [choice, setChoice] = useState<string | null>(null);
  const [welcoming, setWelcoming] = useState(false);

  if (guests.length === 0 || (welcoming && choice !== null)) {
    const guest = guests.find((candidate) => candidate.id === choice);
    return (
      <Welcome
        key={choice ?? NEW_PLAYER}
        groupName={groupName}
        guest={guest ?? null}
        suggestedName={suggestedName}
        avatarUrl={avatarUrl}
        state={state}
        pending={pending}
        formAction={formAction}
        onBack={guests.length > 0 ? () => setWelcoming(false) : undefined}
      />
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
        {/* Todavía no se une: primero la bienvenida, con su nombre y su foto. */}
        <Button
          type="button"
          disabled={choice === null}
          onClick={() => setWelcoming(true)}
          className="h-12 w-full bg-gold text-base font-bold text-gold-foreground hover:bg-gold/90"
        >
          {chosen ? `Soy ${chosen.name}, seguir` : "Seguir"}
        </Button>
      </div>
    </form>
  );
}

/**
 * "¡Hola, Fede!" (opción A de docs/bocetos/sprint-03-bienvenida.md): el círculo
 * con la camarita (la hoja "Tu foto" de siempre), tu nombre en el grupo para
 * corregir, cuatro meeples a mano y "Entrar al grupo". La foto se guarda al
 * elegirla, en tu cuenta; el nombre, al entrar.
 */
function Welcome({
  groupName,
  guest,
  suggestedName,
  avatarUrl,
  state,
  pending,
  formAction,
  onBack,
}: {
  groupName: string;
  /** El invitado que eligió, o null si es nuevo. */
  guest: Guest | null;
  suggestedName: string;
  avatarUrl: string | null;
  state: JoinState;
  pending: boolean;
  formAction: (formData: FormData) => void;
  onBack?: () => void;
}) {
  const original = guest?.name ?? suggestedName;
  const [name, setName] = useState(state?.name ?? original);
  // El saludo, con el nombre de pila: "Santino Bertola" es "¡Hola, Santino!".
  const hello = (guest?.name ?? suggestedName.split(" ")[0]) || "";
  const matches = guest?.record.matches ?? 0;

  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col items-center gap-4">
      <input type="hidden" name="playerId" value={guest?.id ?? NEW_PLAYER} />
      <input type="hidden" name="originalName" value={original} />
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="-my-2 flex h-10 items-center gap-0.5 self-start text-sm font-semibold text-primary"
        >
          <ChevronLeft aria-hidden className="size-4" />
          Volver
        </button>
      ) : (
        <span className="h-2" />
      )}
      <h1 className="text-center text-3xl font-bold">{hello ? `¡Hola, ${hello}!` : "¡Hola!"}</h1>
      <p className="-mt-2 text-center text-sm text-muted-foreground">
        Estás entrando a <b className="text-foreground">{groupName}</b>. Fijate si te reconocen.
      </p>
      <PhotoEditor
        name={name || original}
        avatarUrl={avatarUrl}
        circleClassName="size-24 text-3xl"
        quickPresets={WELCOME_PRESETS}
        className="w-full gap-4"
      >
        <div className="w-full">
          <FormField
            name="name"
            label="¿Con qué nombre jugás?"
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={state?.field === "name" ? state.error : undefined}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Así te van a ver en la Tabla y en las partidas.
          </p>
        </div>
      </PhotoEditor>
      <FormError message={state && !state.field ? state.error : undefined} />
      <div className="mt-auto flex w-full flex-col gap-1">
        <JoinButton pending={pending} label="Entrar al grupo" />
        {guest && (
          <p className="text-center text-sm text-muted-foreground">
            {matches === 1 && "Te quedás con su partida. "}
            {matches > 1 && `Te quedás con sus ${matches} partidas. `}
            No se puede deshacer.
          </p>
        )}
        <Button
          type="submit"
          name="skip"
          value="1"
          variant="ghost"
          disabled={pending}
          className="h-10 text-base text-muted-foreground"
        >
          Ahora no
        </Button>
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
      {pending ? "Entrando…" : label}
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
