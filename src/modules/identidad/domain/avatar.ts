/**
 * Lo que se ve en el círculo de una persona con cuenta (docs/bocetos/sprint-03-fotos.md):
 * su foto, un avatar predeterminado o, si no eligió nada, su inicial.
 *
 * En la base (`users.avatar`) va un texto corto:
 * - "foto:<id>": una foto que subió (tabla `user_photos`), servida en `/fotos/<id>`;
 * - la clave de un avatar predeterminado, servido en `/avatares/<clave>.svg`;
 * - vacío: la inicial.
 *
 * La foto de Google (`users.image`) no se usa: Santi pidió que nadie arranque con ella.
 */

const PHOTO_PREFIX = "foto:";

/**
 * Los avatares para elegir: los meeples con cara (sección 5 de los bocetos, opción B,
 * elegida por Santi el 2026-12-21), en `public/avatares/<clave>.svg`. Una clave que
 * no está acá se ve como la inicial.
 */
export const PRESET_AVATARS = [
  { key: "ganador", label: "El ganador" },
  { key: "casi-gana", label: "El que casi gana" },
  { key: "calculador", label: "El calculador" },
  { key: "mal-perdedor", label: "El mal perdedor" },
  { key: "llora", label: "El que llora" },
  { key: "dormido", label: "El que se duerme" },
  { key: "tramposo", label: "El tramposo" },
  { key: "sorprendido", label: "El sorprendido" },
] as const;

/** Lo que se guarda en `users.avatar` para una foto subida. */
export function photoAvatar(photoId: string): string {
  return PHOTO_PREFIX + photoId;
}

/** El id de la foto, si el avatar es una foto subida. */
export function photoIdOf(avatar: string | null): string | null {
  if (!avatar?.startsWith(PHOTO_PREFIX)) return null;
  const id = avatar.slice(PHOTO_PREFIX.length);
  return /^[a-z0-9]+$/i.test(id) ? id : null;
}

/** Si es la clave de uno de los avatares predeterminados. */
export function isPresetAvatar(key: string): boolean {
  return PRESET_AVATARS.some((preset) => preset.key === key);
}

/** Dónde está el dibujo de un avatar predeterminado. */
export function presetAvatarUrl(key: string): string {
  return `/avatares/${key}.svg`;
}

/** La dirección de la imagen que va en el círculo, o null para la inicial. */
export function avatarUrl(avatar: string | null): string | null {
  if (!avatar) return null;
  const photoId = photoIdOf(avatar);
  if (photoId) return `/fotos/${photoId}`;
  return isPresetAvatar(avatar) ? presetAvatarUrl(avatar) : null;
}

/** Lo más que puede pesar una foto: el celu la manda de 256 × 256, unos 20 KB. */
export const MAX_PHOTO_BYTES = 300 * 1024;

export const PHOTO_ERROR = "No pudimos usar esa foto. Probá con otra.";

export type PhotoType = "image/webp" | "image/jpeg" | "image/png";

/**
 * Revisa que lo que llegó sea de verdad una foto chica, mirando sus primeros bytes
 * (no el tipo que dice el navegador, que se puede inventar). Devuelve el tipo.
 */
export function detectPhotoType(bytes: Uint8Array): PhotoType | null {
  if (bytes.length === 0 || bytes.length > MAX_PHOTO_BYTES) return null;
  const starts = (offset: number, signature: number[]) =>
    signature.every((byte, index) => bytes[offset + index] === byte);
  if (starts(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  // "RIFF" + tamaño + "WEBP".
  if (starts(0, [0x52, 0x49, 0x46, 0x46]) && starts(8, [0x57, 0x45, 0x42, 0x50])) {
    return "image/webp";
  }
  return null;
}
