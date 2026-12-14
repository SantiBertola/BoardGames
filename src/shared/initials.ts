/**
 * Las iniciales para el círculo de una persona: "Santi Bertola" → "SB";
 * "Santi" → "SA". Se usa en la barra de arriba, en la cuenta y en los jugadores.
 */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters =
    words.length > 1 ? [...words[0]][0] + [...words[1]][0] : [...words[0]].slice(0, 2).join("");
  return letters.toLocaleUpperCase("es");
}
