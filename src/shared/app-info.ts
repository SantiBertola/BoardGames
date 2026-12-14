/** Datos generales de la app, compartidos por todas las pantallas. */
export const APP_NAME = "CasiGano";

/** Slogan: aparece debajo del nombre. */
export const APP_TAGLINE = "Acá no hay amigos.";

/**
 * Qué hace la app, en una línea: va en la bienvenida, debajo del slogan, para
 * quien llega con un link y no sabe de qué se trata.
 */
export const APP_PITCH =
  "Anotá las partidas de juegos de mesa con tu grupo y que la tabla diga quién manda.";

/** Descripción para buscadores y para la vista previa al compartir el link. */
export const APP_DESCRIPTION =
  "Registrá las partidas de juegos de mesa de tu grupo y descubrí quién gana más.";

/** Página de un juego en BoardGameGeek (condición de uso de la API: linkear cada juego a BGG). */
export function bggGameUrl(bggId: number): string {
  if (!Number.isInteger(bggId) || bggId <= 0) {
    throw new Error(`ID de BGG inválido: ${bggId}`);
  }
  return `https://boardgamegeek.com/boardgame/${bggId}`;
}
