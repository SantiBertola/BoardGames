/** Datos generales de la app, compartidos por todas las pantallas. */
export const APP_NAME = "¿Quién Ganó?";

/** Slogan: aparece debajo del nombre. */
export const APP_TAGLINE = "Acá no hay amigos.";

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
