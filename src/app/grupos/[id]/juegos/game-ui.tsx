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
export function GameThumbnail({ name, url }: { name: string; url: string | null | undefined }) {
  return url ? (
    // `unoptimized`: la foto chica de BGG ya viene del tamaño justo.
    <Image
      src={url}
      alt=""
      width={48}
      height={48}
      unoptimized
      className="size-12 flex-none rounded-lg bg-secondary object-cover"
    />
  ) : (
    <Avatar name={name} tone="soft" className="size-12 rounded-lg text-sm" />
  );
}

/**
 * La tapa del juego, grande (para la grilla). Las cajas no son todas cuadradas:
 * la foto va entera (`object-contain`) y el lugar que sobra se llena con la
 * misma foto, desenfocada. Así todas las tarjetas miden lo mismo y ninguna caja
 * se corta. La original de BGG pesa varios MB: Next la achica al ancho que hace
 * falta (`sizes`), y como las dos capas piden la misma, se descarga una vez.
 * Sin foto, las iniciales sobre el azul claro.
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
  return (
    <div className={cn("relative overflow-hidden rounded-xl bg-secondary", className)}>
      {src ? (
        <>
          <Image
            src={src}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="scale-125 object-cover opacity-70 blur-xl"
          />
          <Image
            src={src}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="object-contain p-2 drop-shadow-md"
          />
        </>
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-primary">
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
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
