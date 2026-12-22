import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { AvatarFace } from "@/components/avatar-face";
import { cn } from "@/lib/utils";
import { initials } from "@/shared/initials";

/**
 * Piezas de las pantallas de partidas que se usan en el servidor y en el cliente
 * (por eso no llevan "use client" ni importan nada del servidor): el círculo de
 * cada jugador y la mesa (bocetos del Sprint 3, "Lo que eligió Santi").
 */

/** "‹ Partidas": volver, arriba de todo (como en la ficha de un juego). */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="-mt-2 -ml-2 flex min-h-10 items-center gap-0.5 self-start pr-3 text-sm font-semibold text-primary"
    >
      <ChevronLeft aria-hidden className="size-5" />
      {label}
    </Link>
  );
}

/** Un color de fichas ya resuelto para dibujar: su nombre y su hex. */
export type ColorSwatch = { label: string; hex: string };

/** El blanco necesita un borde gris para verse sobre el fondo claro. */
const isLight = (hex: string) => hex.toUpperCase() === "#F4F1EA";

/** El anillo del color de un jugador alrededor de su círculo, con un respiro blanco. */
export function ringStyle(color: ColorSwatch | null): React.CSSProperties | undefined {
  if (!color) return undefined;
  const outline = isLight(color.hex) ? ", 0 0 0 7px #B9BFCB" : "";
  return { boxShadow: `0 0 0 3px #fff, 0 0 0 6px ${color.hex}${outline}` };
}

/** Un círculo lleno de un color (para elegirlo y para mostrarlo en la lista). */
export function ColorDot({ color, className }: { color: ColorSwatch; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block size-6 flex-none rounded-full border-2", className)}
      style={{
        background: color.hex,
        borderColor: isLight(color.hex) ? "#B9BFCB" : "rgba(0,0,0,.15)",
      }}
    />
  );
}

/** El círculo con la inicial de un jugador: dorado el que arranca, y el anillo de su color. */
export function PlayerCircle({
  playerId,
  name,
  first,
  color,
  className,
}: {
  /** Para la foto de perfil (docs/bocetos/sprint-03-fotos.md). */
  playerId?: string;
  name: string;
  first?: boolean;
  color: ColorSwatch | null;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      style={ringStyle(color)}
      className={cn(
        "relative flex size-10 flex-none items-center justify-center rounded-full text-sm font-bold",
        first ? "bg-gold text-gold-foreground" : "bg-primary text-primary-foreground",
        className,
      )}
    >
      <AvatarFace playerId={playerId} highlight={first && !color}>
        {initials(name)}
      </AvatarFace>
    </span>
  );
}

export type TableSeat = { playerId: string; name: string; color: ColorSwatch | null };

/**
 * La mesa (boceto "En curso · B"): el juego en el centro y los jugadores alrededor,
 * en el orden en que juegan y hacia la derecha (como las agujas del reloj),
 * empezando arriba por el que arranca. En dorado va `highlightId`: en la partida
 * en curso, a quien le toca; si no se dice, el que arranca; con `null` (una
 * partida sin turnos), nadie.
 *
 * `size` es el ancho en píxeles: la grande en la partida en curso y la chica en
 * "¿Quién arranca?".
 */
export function TableView({
  seats,
  gameName,
  imageUrl,
  highlightId,
  size = 260,
}: {
  seats: readonly TableSeat[];
  gameName: string;
  imageUrl: string | null;
  highlightId?: string | null;
  size?: number;
}) {
  const gold = highlightId === undefined ? seats[0]?.playerId : highlightId;
  const radius = size / 2 - 26;
  const inner = size - 84;
  const imageSize = Math.round(inner * 0.62);
  // Con 2, 4 o 6 jugadores hay uno justo abajo: su nombre se pasa del cuadro y
  // pisaba el texto que sigue ("Arrancó…"). Se le deja ese lugar: un renglón, o
  // dos si el nombre no entra en 80 px (unas 11 letras).
  const bottomSeat = seats.length % 2 === 0 ? seats[seats.length / 2] : null;
  const bottomSpace = !bottomSeat ? undefined : bottomSeat.name.length > 11 ? 32 : 16;
  return (
    <div
      role="img"
      aria-label={`La mesa: ${seats.map((seat) => seat.name).join(", ")}`}
      className="relative mx-auto flex-none"
      style={{ width: size, height: size, marginBottom: bottomSpace }}
    >
      <div
        className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-secondary"
        style={{ width: inner, height: inner }}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            width={imageSize}
            height={imageSize}
            sizes={`${imageSize}px`}
            className="object-contain"
            style={{ width: imageSize, height: imageSize }}
          />
        ) : (
          <span className="line-clamp-3 px-6 text-center font-heading text-sm leading-tight font-bold break-all text-primary">
            {gameName}
          </span>
        )}
      </div>
      {seats.map((seat, index) => {
        // Arriba el primero, y los demás hacia la derecha.
        const angle = -Math.PI / 2 + (2 * Math.PI * index) / seats.length;
        const x = size / 2 + radius * Math.cos(angle);
        const y = size / 2 + radius * Math.sin(angle);
        return (
          <span
            key={seat.playerId}
            className="absolute flex w-20 -translate-x-1/2 -translate-y-5 flex-col items-center gap-1"
            style={{ left: x, top: y }}
          >
            <PlayerCircle
              playerId={seat.playerId}
              name={seat.name}
              first={seat.playerId === gold}
              color={seat.color}
            />
            <span
              className={cn(
                // Hasta dos renglones en 80 px; si ni así entra, recién ahí corta
                // (bocetos de los nombres largos, opción B, Santi 2026-12-17).
                "line-clamp-2 max-w-20 text-center text-xs leading-4 font-bold break-words",
                seat.playerId === gold && "rounded-md bg-gold px-1 text-gold-foreground",
              )}
            >
              {seat.name}
            </span>
          </span>
        );
      })}
    </div>
  );
}
