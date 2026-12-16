/**
 * Los días de "¿Cuándo la jugaron?" (HU-20), como texto "2026-12-19": así los
 * usa el campo de fecha del celular y así viajan al servidor. Se cuentan en la
 * fecha del celular, no en UTC.
 */

const pad = (value: number) => String(value).padStart(2, "0");

/** El día de esa fecha en el calendario del celular: "2026-12-19". */
export function dayText(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Ese día como fecha (al mediodía, para que un cambio de horario no lo corra). */
function toDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
}

/** El día de antes o de después: shiftDays("2026-12-01", -1) = "2026-11-30". */
export function shiftDays(day: string, days: number): string {
  const date = toDate(day);
  date.setDate(date.getDate() + days);
  return dayText(date);
}

/** "Sáb 19", para el botón del calendario. Con el año si no es este: "Sáb 2 mar 2019". */
export function shortDay(day: string): string {
  const date = toDate(day);
  const text = date.toLocaleDateString("es-AR", {
    weekday: "short",
    day: "numeric",
    ...(date.getFullYear() === new Date().getFullYear() ? {} : { month: "short", year: "numeric" }),
  });
  const clean = text.replace(/[.,]/g, "");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}
