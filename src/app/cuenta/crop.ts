/**
 * Las cuentas de "Acomodá tu foto" (docs/bocetos/sprint-03-fotos.md, opción 2B).
 *
 * La foto se ve detrás de un círculo de `frame` píxeles. Con zoom 1 la foto cubre
 * justo el círculo por su lado más corto; el zoom la agranda. `offset` es cuánto
 * se corrió el centro de la foto respecto del centro del círculo, en píxeles de
 * pantalla. La foto nunca deja un hueco adentro del círculo.
 */

export type Size = { width: number; height: number };
export type Point = { x: number; y: number };

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

/** Cuántos píxeles de pantalla ocupa un píxel de la foto. */
export function displayScale(image: Size, frame: number, zoom: number): number {
  return (frame / Math.min(image.width, image.height)) * clampZoom(zoom);
}

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return MIN_ZOOM;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

/** Corre la foto lo justo para que siga cubriendo el círculo. */
export function clampOffset(offset: Point, image: Size, frame: number, zoom: number): Point {
  const scale = displayScale(image, frame, zoom);
  const limitX = Math.max(0, (image.width * scale - frame) / 2);
  const limitY = Math.max(0, (image.height * scale - frame) / 2);
  const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value)) || 0;
  return { x: clamp(offset.x, limitX), y: clamp(offset.y, limitY) };
}

/** El cuadrado de la foto original (en sus píxeles) que queda adentro del círculo. */
export function sourceSquare(
  image: Size,
  frame: number,
  zoom: number,
  offset: Point,
): { x: number; y: number; size: number } {
  const scale = displayScale(image, frame, zoom);
  const { x, y } = clampOffset(offset, image, frame, zoom);
  const size = frame / scale;
  return {
    x: image.width / 2 - x / scale - size / 2,
    y: image.height / 2 - y / scale - size / 2,
    size,
  };
}
