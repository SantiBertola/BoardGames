"use client";

import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

/**
 * Las fotos de perfil (docs/bocetos/sprint-03-fotos.md). El marco del grupo carga
 * una sola vez la foto de cada jugador (`getPlayerAvatars`) y la reparte con este
 * contexto: así cada círculo (la mesa, el podio, la Tabla, finalizar…) solo
 * necesita el id del jugador, sin pasar la foto por cada pantalla.
 */
const AvatarsContext = createContext<Record<string, string>>({});

export function AvatarsProvider({
  avatars,
  children,
}: {
  avatars: Record<string, string>;
  children: React.ReactNode;
}) {
  return <AvatarsContext.Provider value={avatars}>{children}</AvatarsContext.Provider>;
}

/** La dirección de la foto de un jugador, o undefined si va su inicial. */
export function usePlayerAvatar(playerId: string | undefined): string | undefined {
  const avatars = useContext(AvatarsContext);
  return playerId ? avatars[playerId] : undefined;
}

/**
 * Lo de adentro de un círculo: la foto (de `src` o la del jugador) cubriéndolo
 * entero o, si no tiene, lo que venga en `children` (la inicial). El círculo de
 * afuera tiene que ser `relative`.
 */
export function AvatarFace({
  playerId,
  src,
  highlight,
  children,
}: {
  playerId?: string;
  src?: string | null;
  /**
   * Con foto, el dorado de fondo no se ve: un anillo dorado marca al que le toca
   * (o al que arranca) en la mesa.
   */
  highlight?: boolean;
  children: React.ReactNode;
}) {
  const fromGroup = usePlayerAvatar(playerId);
  const url = src ?? fromGroup;
  if (!url) return <>{children}</>;
  return (
    // Una <img> común: las fotos ya vienen de 256 × 256 y con caché larga.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      draggable={false}
      className={cn(
        "absolute inset-0 size-full rounded-full object-cover",
        highlight && "shadow-[0_0_0_3px_#fff,0_0_0_6px_var(--color-gold)]",
      )}
    />
  );
}
