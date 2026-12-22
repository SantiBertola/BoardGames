"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Cuánto tardan las otras filas en correrse, y cómo (boceto 4 · A de sprint-03-prueba-22). */
const SHIFT_MS = 200;
const EASE = "cubic-bezier(.2,.8,.2,1)";
/** La fila que agarrás: apenas más grande y con sombra, "levantada". */
const LIFTED = "scale(1.03)";
const LIFTED_SHADOW = "0 10px 24px rgba(20,28,46,.22)";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Ordenar una lista arrastrando desde las rayitas, con el dedo o el mouse, y con
 * las flechas del teclado. Lo usan "¿Quién arranca?" (HU-14), finalizar (HU-15) y
 * "Ordenar los juegos" (HU-34).
 *
 * La lista cambia de orden cada vez que la fila pasa la mitad de la de al lado
 * (así los números de posición cambian mientras arrastrás). `move(id, to)` es
 * quien cambia la lista (el estado es de la pantalla).
 *
 * El arrastre suave (boceto 4 · A de `docs/bocetos/sprint-03-prueba-22.*`, elegido
 * por Santi el 2026-12-22): la fila que agarrás se levanta y va pegada al dedo;
 * las otras se corren solas en 0,2 s y, al soltar, se acomoda en su lugar. Las
 * otras se animan con la técnica FLIP: después de cada cambio de orden se mide
 * dónde quedó cada fila, y se la anima desde donde estaba hasta ahí. Con
 * "reducir movimiento" en el celu, sin animación.
 *
 * Devuelve las props para el botón de las rayitas, las de cada fila (`rowProps`,
 * para medirla y levantarla) y cuál se está arrastrando.
 */
export function useDragReorder(order: readonly string[], move: (id: string, to: number) => void) {
  const [dragging, setDragging] = useState<string | null>(null);
  // Cuánto se corrió la fila agarrada desde su lugar en la lista, en píxeles.
  const [offset, setOffset] = useState(0);
  const drag = useRef<{ startY: number; rowHeight: number } | null>(null);
  const rows = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());

  // FLIP: las filas que cambiaron de lugar arrancan donde estaban y se deslizan.
  // La agarrada no: va pegada al dedo con `offset`.
  useLayoutEffect(() => {
    const animate = !reducedMotion();
    for (const [id, row] of rows.current) {
      const top = row.offsetTop;
      const before = tops.current.get(id);
      tops.current.set(id, top);
      if (!animate || before === undefined || before === top || id === dragging) continue;
      row.animate(
        [{ transform: `translateY(${before - top}px)` }, { transform: "translateY(0)" }],
        { duration: SHIFT_MS, easing: EASE },
      );
    }
  }, [order, dragging]);

  function end() {
    const id = dragging;
    const row = id ? rows.current.get(id) : undefined;
    // Al soltar, se acomoda en su lugar.
    if (row && !reducedMotion()) {
      row.animate(
        [
          { transform: `translateY(${offset}px) ${LIFTED}`, boxShadow: LIFTED_SHADOW },
          { transform: "none", boxShadow: "none" },
        ],
        { duration: SHIFT_MS, easing: EASE },
      );
    }
    drag.current = null;
    setDragging(null);
    setOffset(0);
  }

  function handleProps(id: string) {
    return {
      onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
        const row = event.currentTarget.closest("li");
        if (!row) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { startY: event.clientY, rowHeight: row.offsetHeight };
        setOffset(0);
        setDragging(id);
      },
      onPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
        if (!drag.current || dragging !== id) return;
        const steps = Math.round((event.clientY - drag.current.startY) / drag.current.rowHeight);
        const from = order.indexOf(id);
        const to = Math.min(Math.max(from + steps, 0), order.length - 1);
        if (to !== from) {
          // La fila cambia de lugar en la lista: lo que se corrió se descuenta.
          drag.current.startY += (to - from) * drag.current.rowHeight;
          move(id, to);
        }
        setOffset(event.clientY - drag.current.startY);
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

  /** Para cada fila (`<li>`): la mide y, si es la agarrada, la levanta y la pega al dedo. */
  function rowProps(id: string) {
    const lifted = dragging === id;
    return {
      ref(row: HTMLElement | null) {
        if (row) rows.current.set(id, row);
        else rows.current.delete(id);
      },
      style: lifted
        ? {
            transform: `translateY(${offset}px) ${LIFTED}`,
            boxShadow: LIFTED_SHADOW,
            position: "relative" as const,
            zIndex: 20,
            transition: "box-shadow 120ms ease",
          }
        : undefined,
    };
  }

  return { dragging, handleProps, rowProps };
}
