import Image from "next/image";
import { Handshake, Swords, UsersRound } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import type { GameCategory } from "@/modules/catalogo";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS = { COMPETITIVE: Swords, TEAMS: UsersRound, COOPERATIVE: Handshake };

/** El ícono de cada categoría: espadas, equipo o apretón de manos. */
export function CategoryIcon({
  category,
  className,
}: {
  category: GameCategory;
  className?: string;
}) {
  const Icon = CATEGORY_ICONS[category];
  return <Icon aria-hidden className={className} />;
}

/**
 * Piezas que comparten la pestaña Juegos y la ficha de un juego (HU-10 y HU-11).
 */

/** La foto chica del juego (para las listas); si no tiene, sus iniciales. */
export function GameThumbnail({
  name,
  url,
  className,
}: {
  name: string;
  url: string | null | undefined;
  /** Otro tamaño (por defecto, 48 px). */
  className?: string;
}) {
  return url ? (
    // `unoptimized`: la foto chica de BGG ya viene del tamaño justo.
    <Image
      src={url}
      alt=""
      width={48}
      height={48}
      unoptimized
      className={cn("size-12 flex-none rounded-lg bg-secondary object-cover", className)}
    />
  ) : (
    <Avatar name={name} tone="soft" className={cn("size-12 rounded-lg text-sm", className)} />
  );
}

/**
 * La tapa del juego, con su forma real (la grilla en mosaico, a prueba hasta que
 * opine el grupo; decidido por Santi el 2026-12-14). Las cajas no son todas
 * cuadradas: `width` y `height` solo reservan lugar y `h-auto` deja que mande la
 * forma de la foto. La original de BGG pesa varios MB: Next la achica al ancho
 * que hace falta (`sizes`). Sin foto, las iniciales en un cuadrado azul claro.
 */
export function GameCover({
  name,
  imageUrl,
  thumbnailUrl,
  sizes,
  priority,
  className,
}: {
  name: string;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const src = imageUrl ?? thumbnailUrl;
  return src ? (
    <Image
      src={src}
      alt=""
      width={220}
      height={220}
      sizes={sizes}
      priority={priority}
      className={cn("h-auto w-full rounded-xl bg-secondary", className)}
    />
  ) : (
    <span
      className={cn(
        "flex aspect-square items-center justify-center rounded-xl bg-secondary text-2xl font-bold text-primary",
        className,
      )}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

/**
 * "Powered by BGG": condición de uso de la API de BGG para las apps públicas.
 * El logo oficial (de la carpeta que enlaza boardgamegeek.com/using_the_xml_api),
 * legible y con link a BGG.
 */
export function PoweredByBgg() {
  return (
    <a
      href="https://boardgamegeek.com"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-8 items-center"
    >
      <Image src="/bgg/powered-by-bgg-rgb.svg" alt="Powered by BGG" width={99} height={22} />
    </a>
  );
}
