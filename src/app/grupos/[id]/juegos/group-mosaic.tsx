"use client";

import Link from "next/link";
import { useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";
import { moveTo } from "../partidas/[matchId]/orden/seating";
import type { AddGameState } from "./actions";
import { GameCover } from "./game-ui";
import { SectionTitle } from "./section-title";

export type MosaicGame = {
  id: string;
  name: string;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  /** "3 a 4 · 1 h", ya armado en el servidor. */
  detail: string;
};

/** Cuánto hay que mantener apretada una caja para que el mosaico empiece a temblar. */
const LONG_PRESS_MS = 450;
/** Si el dedo se corre más que esto antes, es que está bajando la pantalla. */
const MOVE_TOLERANCE_PX = 10;
/** Cerca del borde de arriba o de abajo, la pantalla baja o sube sola mientras arrastrás. */
const EDGE_PX = 96;

type Drag = {
  id: string;
  /** Dónde agarraste la caja, desde su esquina. */
  offsetX: number;
  offsetY: number;
  width: number;
  x: number;
  y: number;
};

/**
 * "Del grupo" en Juegos: el mosaico y ordenarlo ahí mismo (HU-34, opción B de
 * `docs/bocetos/sprint-03-juegos-del-grupo`, elegida por Santi el 2026-12-21).
 *
 * Se mantiene apretada una caja (450 ms sin mover el dedo) y todas tiemblan,
 * como los íconos del celular. Ahí se arrastran en el mismo mosaico, se ve tal
 * cual queda, y el − de cada caja la saca. "Listo" guarda todo junto (con la
 * misma acción que la lista con rayitas de "Ordenar", que sigue estando) y
 * "Cancelar" lo deja como estaba. Sacar con el − muestra después "Sacaste … ·
 * Deshacer", como en la lista.
 *
 * Solo se ordena viendo todos los juegos: con un filtro o una búsqueda, mantener
 * apretado no hace nada (no se sabe dónde caería un juego que no se ve).
 *
 * El arrastre: la caja que movés va pegada al dedo (una copia flotante) y, en su
 * lugar, queda un hueco. Cuando el dedo pasa por arriba de otra caja, la tuya
 * toma su lugar y las demás se corren. Para que el dedo arrastre en vez de bajar
 * la pantalla, mientras tiembla las cajas no dejan bajar (`touch-none`), y al
 * mantener apretado se frena el scroll a mano (`touchmove` con `preventDefault`).
 */
export function GroupMosaic({
  groupId,
  games,
  count,
  canReorder,
  orderHref,
  filter,
  emptyMessage,
  action,
}: {
  groupId: string;
  games: MosaicGame[];
  count: number;
  /** Sin búsqueda ni filtro: se ven todos y se puede ordenar. */
  canReorder: boolean;
  /** "Ordenar" (la lista con rayitas), o nada si no hay que mostrarlo. */
  orderHref: string | null;
  filter: React.ReactNode;
  emptyMessage: string;
  action: (state: AddGameState, formData: FormData) => Promise<AddGameState>;
}) {
  const [state, formAction, pending] = useActionState(
    withConnectionError(action, { error: CONNECTION_ERROR }),
    null,
  );
  const [editing, setEditing] = useState(false);
  const [order, setOrder] = useState(() => games.map((game) => game.id));
  const [removed, setRemoved] = useState<string[]>([]);
  const [drag, setDrag] = useState<Drag | null>(null);

  // Si llega otra lista (se guardó, se agregó un juego, se deshizo), se arranca de nuevo.
  const [shown, setShown] = useState(games);
  if (shown !== games) {
    setShown(games);
    setOrder(games.map((game) => game.id));
    setRemoved([]);
    setEditing(false);
    setDrag(null);
  }

  const byId = new Map(games.map((game) => [game.id, game]));
  const items = useRef(new Map<string, HTMLElement>());
  const container = useRef<HTMLDivElement>(null);
  const press = useRef<{
    timer: number;
    startX: number;
    startY: number;
    x: number;
    y: number;
    pointerId: number;
  } | null>(null);
  // Lo que necesitan los manejadores de la ventana sin volver a engancharse en cada render.
  const live = useRef({ order, drag, lastTarget: null as string | null });
  useLayoutEffect(() => {
    live.current.order = order;
    live.current.drag = drag;
  });

  const changed = removed.length > 0 || order.join() !== games.map((game) => game.id).join();

  function cancelPress() {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  }

  function startDrag(id: string, x: number, y: number, pointerId: number) {
    const element = items.current.get(id);
    if (!element) return;
    const rect = element.getBoundingClientRect();
    live.current.lastTarget = null;
    setDrag({ id, offsetX: x - rect.left, offsetY: y - rect.top, width: rect.width, x, y });
    // La caja que arrastrás cambia de columna y React la vuelve a crear: el dedo
    // queda enganchado al mosaico entero, que no se va, para no perderlo.
    try {
      container.current?.setPointerCapture(pointerId);
    } catch {
      // El dedo ya se levantó.
    }
  }

  function onPointerDown(id: string, event: React.PointerEvent<HTMLElement>) {
    if (!canReorder || pending || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (editing) {
      startDrag(id, event.clientX, event.clientY, event.pointerId);
      return;
    }
    cancelPress();
    const { clientX, clientY, pointerId } = event;
    press.current = {
      startX: clientX,
      startY: clientY,
      x: clientX,
      y: clientY,
      pointerId,
      timer: window.setTimeout(() => {
        const current = press.current;
        press.current = null;
        if (!current) return;
        navigator.vibrate?.(15);
        setEditing(true);
        startDrag(id, current.x, current.y, current.pointerId);
      }, LONG_PRESS_MS),
    };
  }

  // Mientras mantenés apretado: si el dedo se va, es que estás bajando la pantalla.
  useEffect(() => {
    function onMove(event: PointerEvent) {
      const current = press.current;
      if (!current || current.pointerId !== event.pointerId) return;
      current.x = event.clientX;
      current.y = event.clientY;
      if (
        Math.hypot(event.clientX - current.startX, event.clientY - current.startY) >
        MOVE_TOLERANCE_PX
      ) {
        cancelPress();
      }
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", cancelPress);
    window.addEventListener("pointercancel", cancelPress);
    return () => {
      cancelPress();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", cancelPress);
      window.removeEventListener("pointercancel", cancelPress);
    };
  }, []);

  // Con el dedo apoyado y arrastrando, el celular no tiene que bajar la pantalla.
  // Se engancha en cada caja (y no se saca): los eventos del dedo le siguen
  // llegando a la caja donde se apoyó aunque React la haya sacado del mosaico, y
  // tiene que estar desde antes de apoyar el dedo (si no, Chrome ya decidió que
  // no se puede frenar).
  const blocking = useRef(new WeakSet<HTMLElement>());
  function blockScrollWhileDragging(element: HTMLElement) {
    if (blocking.current.has(element)) return;
    blocking.current.add(element);
    element.addEventListener(
      "touchmove",
      (event) => {
        if (live.current.drag && event.cancelable) event.preventDefault();
      },
      { passive: false },
    );
  }

  // El arrastre: la copia sigue al dedo, la caja cambia de lugar y, cerca del
  // borde, la pantalla se mueve sola.
  const dragging = drag?.id ?? null;
  useEffect(() => {
    if (!dragging) return;
    let frame = 0;

    function reorderAt(x: number, y: number) {
      const { order: current, lastTarget } = live.current;
      const target = current.find((id) => {
        if (id === dragging) return false;
        const rect = items.current.get(id)?.getBoundingClientRect();
        return rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
      });
      if (!target) {
        live.current.lastTarget = null;
        return;
      }
      // Recién cambiada con esa caja: hasta que el dedo salga de ella, no se vuelve a cambiar.
      if (target === lastTarget) return;
      live.current.lastTarget = target;
      setOrder((order) => moveTo(order, dragging!, order.indexOf(target)));
    }

    function onMove(event: PointerEvent) {
      const x = event.clientX;
      const y = event.clientY;
      setDrag((drag) => drag && { ...drag, x, y });
      reorderAt(x, y);
    }

    function autoScroll() {
      const drag = live.current.drag;
      if (drag) {
        const speed =
          drag.y < EDGE_PX
            ? -((EDGE_PX - drag.y) / EDGE_PX) * 14
            : drag.y > window.innerHeight - EDGE_PX
              ? ((drag.y - (window.innerHeight - EDGE_PX)) / EDGE_PX) * 14
              : 0;
        if (speed !== 0) {
          window.scrollBy(0, speed);
          reorderAt(drag.x, drag.y);
        }
      }
      frame = window.requestAnimationFrame(autoScroll);
    }

    function onUp() {
      setDrag(null);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    frame = window.requestAnimationFrame(autoScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging]);

  function remove(id: string) {
    setOrder((current) => current.filter((gameId) => gameId !== id));
    setRemoved((current) => [...current, id]);
  }

  function cancel() {
    setOrder(games.map((game) => game.id));
    setRemoved([]);
    setEditing(false);
  }

  // Si ordena con el teclado (Tab hasta la caja, flechas): antes o después.
  function onKeyDown(id: string, event: React.KeyboardEvent<HTMLElement>) {
    const from = order.indexOf(id);
    const step =
      event.key === "ArrowLeft" || event.key === "ArrowUp"
        ? -1
        : event.key === "ArrowRight" || event.key === "ArrowDown"
          ? 1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    const to = from + step;
    if (to < 0 || to >= order.length) return;
    setOrder((current) => moveTo(current, id, to));
  }

  const end = editing ? (
    <span className="flex items-center gap-1">
      <button
        type="button"
        onClick={cancel}
        disabled={pending}
        className="flex min-h-10 items-center px-2 text-sm font-semibold text-primary"
      >
        Cancelar
      </button>
      <button
        type={changed ? "submit" : "button"}
        onClick={changed ? undefined : () => setEditing(false)}
        disabled={pending}
        className="flex h-9 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground disabled:opacity-60"
      >
        Listo
      </button>
    </span>
  ) : (
    orderHref && (
      <Link
        href={orderHref}
        className="flex min-h-10 items-center gap-1.5 text-sm font-bold text-primary"
      >
        <ArrowUpDown aria-hidden className="size-4.5" />
        Ordenar
      </Link>
    )
  );

  const dragged = drag && byId.get(drag.id);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      {editing && order.map((id) => <input key={id} type="hidden" name="order" value={id} />)}
      {editing && removed.map((id) => <input key={id} type="hidden" name="removed" value={id} />)}

      <SectionTitle id="del-grupo" title="Del grupo" count={count} end={end} />
      {/* Mientras tiembla, el filtro queda apagado pero en su lugar: si se fuera,
          el mosaico saltaría para arriba y la caja se iría de abajo del dedo. */}
      {filter && (
        <div inert={editing} className={cn("transition-opacity", editing && "opacity-40")}>
          {filter}
        </div>
      )}
      {state?.error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}

      {order.length > 0 ? (
        // Mosaico: dos columnas, cada tapa con su forma. Los juegos se reparten de a
        // uno por columna (izquierda, derecha…), así el orden del grupo se lee de
        // izquierda a derecha y de arriba abajo.
        <div
          ref={container}
          onContextMenu={canReorder ? (event) => event.preventDefault() : undefined}
          onDragStart={(event) => event.preventDefault()}
          className={cn(
            "grid grid-cols-2 items-start gap-3",
            canReorder && "select-none [-webkit-touch-callout:none]",
          )}
        >
          {[0, 1].map((column) => (
            <ul key={column} className="flex flex-col gap-4">
              {order
                .filter((_, index) => index % 2 === column)
                .map((id, index) => {
                  const game = byId.get(id);
                  if (!game) return null;
                  const isDragged = drag?.id === id;
                  return (
                    <li
                      key={id}
                      ref={(element) => {
                        if (!element) return;
                        items.current.set(id, element);
                        blockScrollWhileDragging(element);
                        return () => {
                          if (items.current.get(id) === element) items.current.delete(id);
                        };
                      }}
                      onPointerDown={(event) => onPointerDown(id, event)}
                      className={cn(
                        "relative",
                        editing && "touch-none",
                        editing &&
                          !isDragged &&
                          ((index + column) % 2 === 0 ? "animate-tiembla" : "animate-tiembla-2"),
                      )}
                    >
                      {/* El mismo elemento en los dos modos: si se cambiara al empezar a
                          temblar, el dedo que lo mantiene apretado quedaría suelto. */}
                      <Link
                        href={`/grupos/${groupId}/juegos/${game.id}`}
                        role={editing ? "button" : undefined}
                        aria-label={editing ? `Mover ${game.name}` : undefined}
                        aria-describedby={editing ? "como-mover-en-el-mosaico" : undefined}
                        onClick={editing ? (event) => event.preventDefault() : undefined}
                        onKeyDown={editing ? (event) => onKeyDown(id, event) : undefined}
                        draggable={false}
                        className={cn(
                          "group flex flex-col gap-1.5 rounded-xl outline-offset-4",
                          editing && "cursor-grab",
                          isDragged && "opacity-25",
                        )}
                      >
                        <CardBody game={game} priority={index < 2} />
                      </Link>
                      {editing && (
                        <button
                          type="button"
                          onPointerDown={(event) => event.stopPropagation()}
                          onClick={() => remove(id)}
                          aria-label={`Sacar ${game.name} del grupo`}
                          className="absolute -top-3 -left-3 flex size-10 items-center justify-center"
                        >
                          <span className="flex size-6 items-center justify-center rounded-full bg-destructive text-white shadow-md ring-2 ring-background">
                            <Minus aria-hidden className="size-4" strokeWidth={3} />
                          </span>
                        </button>
                      )}
                    </li>
                  );
                })}
            </ul>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {editing
            ? 'Sacaste todos los juegos. Tocá "Listo" para guardar o "Cancelar" para dejarlos.'
            : emptyMessage}
        </p>
      )}
      {editing && (
        <p id="como-mover-en-el-mosaico" className="sr-only">
          Arrastralo, o usá las flechas para llevarlo antes o después.
        </p>
      )}

      {/* La caja que estás arrastrando, pegada al dedo. */}
      {drag && dragged && (
        <div
          aria-hidden
          className="pointer-events-none fixed top-0 left-0 z-50 flex flex-col gap-1.5 rounded-xl bg-background/80 shadow-2xl"
          style={{
            width: drag.width,
            transform: `translate(${drag.x - drag.offsetX}px, ${drag.y - drag.offsetY}px) scale(1.05)`,
          }}
        >
          <CardBody game={dragged} priority={false} />
        </div>
      )}
    </form>
  );
}

/** La tapa, el nombre y "3 a 4 · 1 h". */
function CardBody({ game, priority }: { game: MosaicGame; priority: boolean }) {
  return (
    <>
      <GameCover
        name={game.name}
        imageUrl={game.imageUrl}
        thumbnailUrl={game.thumbnailUrl}
        // Dos columnas en el celular: cada tapa ocupa media pantalla (hasta 220 px).
        sizes="(max-width: 480px) 50vw, 220px"
        priority={priority}
        className="shadow-sm transition-transform group-active:scale-[0.98]"
      />
      <span className="line-clamp-2 leading-tight font-semibold">{game.name}</span>
      {game.detail && <span className="-mt-1 text-sm text-muted-foreground">{game.detail}</span>}
    </>
  );
}
