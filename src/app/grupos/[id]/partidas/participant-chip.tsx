"use client";

import { usePlayerAvatar } from "@/components/avatar-face";
import { cn } from "@/lib/utils";
import { initials } from "@/shared/initials";

/**
 * Uno de los jugadores de la tarjeta azul de la partida en curso: la pastilla con
 * su inicial o, si tiene foto (docs/bocetos/sprint-03-fotos.md), un círculo con
 * la foto. Al que le toca, en dorado.
 */
export function ParticipantChip({
  playerId,
  name,
  isTurn,
}: {
  playerId: string;
  name: string;
  isTurn: boolean;
}) {
  const photo = usePlayerAvatar(playerId);
  if (photo) {
    return (
      <span title={name} className="flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo}
          alt=""
          className={cn(
            "size-7 rounded-full object-cover",
            isTurn ? "ring-2 ring-gold" : "ring-1 ring-white/40",
          )}
        />
        <span className="sr-only">{name}</span>
      </span>
    );
  }
  return (
    <span
      title={name}
      className={cn(
        "flex h-7 items-center rounded-full px-2.5 text-xs font-bold",
        isTurn ? "bg-gold text-gold-foreground" : "bg-white/15",
      )}
    >
      <span aria-hidden>{initials(name)}</span>
      <span className="sr-only">{name}</span>
    </span>
  );
}
