"use client";

import { useRef, useState } from "react";

/**
 * Ordenar una lista arrastrando desde las rayitas, con el dedo o el mouse, y con
 * las flechas del teclado. Lo usan "¿Quién arranca?" (HU-14) y finalizar (HU-15).
 *
 * La fila sigue al puntero y cambia de lugar cada vez que pasa la mitad de la de
 * al lado. `move(id, to)` es quien cambia la lista (el estado es de la pantalla).
 * Devuelve las props para el botón de las rayitas y cuál se está arrastrando.
 */
export function useDragReorder(order: readonly string[], move: (id: string, to: number) => void) {
  const [dragging, setDragging] = useState<string | null>(null);
  const drag = useRef<{ startY: number; rowHeight: number } | null>(null);

  function end() {
    drag.current = null;
    setDragging(null);
  }

  function handleProps(id: string) {
    return {
      onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
        const row = event.currentTarget.closest("li");
        if (!row) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { startY: event.clientY, rowHeight: row.offsetHeight };
        setDragging(id);
      },
      onPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
        if (!drag.current || dragging !== id) return;
        const steps = Math.round((event.clientY - drag.current.startY) / drag.current.rowHeight);
        if (steps === 0) return;
        const from = order.indexOf(id);
        const to = Math.min(Math.max(from + steps, 0), order.length - 1);
        if (to === from) return;
        drag.current.startY += (to - from) * drag.current.rowHeight;
        move(id, to);
      },
      onPointerUp: end,
      onPointerCancel: end,
      onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
        const from = order.indexOf(id);
        if (event.key === "ArrowUp" && from > 0) move(id, from - 1);
        else if (event.key === "ArrowDown" && from < order.length - 1) move(id, from + 1);
        else return;
        event.preventDefault();
      },
    };
  }

  return { dragging, handleProps };
}
