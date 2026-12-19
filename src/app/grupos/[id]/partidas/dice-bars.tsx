import type { DiceBar } from "@/modules/partidas";
import { cn } from "@/lib/utils";

/**
 * Cuánto salió cada número (bocetos `sprint-03-dados`, sección 4): una barra por
 * número, con las veces arriba y el número abajo. En dorado, el que más salió (si
 * empatan, todos los que empatan). Sirve para la partida en curso ("Ver cuánto
 * salió") y para el detalle de la finalizada.
 */
export function DiceBars({ bars, height = 110 }: { bars: DiceBar[]; height?: number }) {
  const max = Math.max(1, ...bars.map((bar) => bar.times));
  // Lo que queda para la barra, sin las veces de arriba ni el número de abajo.
  const room = height - 30;
  return (
    <ol aria-label="Cuánto salió cada número" className="flex items-end gap-1" style={{ height }}>
      {bars.map((bar) => (
        <li
          key={bar.total}
          aria-label={`${bar.total}: ${bar.times === 1 ? "1 vez" : `${bar.times} veces`}`}
          className="flex min-w-0 flex-1 flex-col items-center gap-0.5"
        >
          <span aria-hidden className="text-[10px] text-muted-foreground tabular-nums">
            {bar.times}
          </span>
          <span
            aria-hidden
            className={cn("w-full rounded-t-[4px]", bar.top ? "bg-gold" : "bg-primary")}
            style={{ height: Math.max(3, (bar.times / max) * room) }}
          />
          <span aria-hidden className="text-[11px] font-bold tabular-nums">
            {bar.total}
          </span>
        </li>
      ))}
    </ol>
  );
}
