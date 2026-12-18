/**
 * La línea de cada partida borrada (HU-22, boceto "La lista de borradas"):
 * "Jueves 17 · ganó Lu · borrada por Santi".
 */

/**
 * "Jueves 17" si es de este mes; si no, con el mes ("Jueves 20 de noviembre") y,
 * si no es de este año, también con el año. En la fecha del celular.
 */
export function formatShortDay(date: Date | string, now: Date = new Date()): string {
  const day = new Date(date);
  const sameYear = day.getFullYear() === now.getFullYear();
  const sameMonth = sameYear && day.getMonth() === now.getMonth();
  const text = day.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    ...(sameMonth ? {} : { month: "long" }),
    ...(sameYear ? {} : { year: "numeric" }),
  });
  return text.charAt(0).toUpperCase() + text.slice(1).replace(",", "");
}

/**
 * Junta el día, quién ganó y quién la borró. `winners` ya viene con los nombres
 * unidos ("Lu y Tomi"): si son varios, "ganaron". Lo que falta no se muestra.
 */
export function deletedLine({
  day,
  winners,
  severalWinners,
  deletedBy,
}: {
  day: string;
  winners: string;
  severalWinners: boolean;
  deletedBy: string | null;
}): string {
  return [
    day,
    winners && `${severalWinners ? "ganaron" : "ganó"} ${winners}`,
    deletedBy && `borrada por ${deletedBy}`,
  ]
    .filter(Boolean)
    .join(" · ");
}
