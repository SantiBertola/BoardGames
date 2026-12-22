"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { Camera, ZoomIn, ZoomOut } from "lucide-react";
import { Avatar } from "@/components/top-bar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { PRESET_AVATARS, presetAvatarUrl } from "@/modules/identidad/browser";
import { CONNECTION_ERROR, isConnectionError } from "@/app/connection";
import { choosePresetAction, clearAvatarAction, uploadPhotoAction } from "./actions";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  type Point,
  type Size,
  clampOffset,
  clampZoom,
  displayScale,
  sourceSquare,
} from "./crop";

/** El lado de la foto que se guarda: alcanza para el círculo más grande (60 px) en pantallas 3x. */
const OUTPUT_SIZE = 256;
/** El círculo de "Acomodá tu foto", en píxeles de pantalla. */
const FRAME = 260;
const OPEN_ERROR = "No pudimos abrir esa foto. Probá con otra.";

/**
 * Tu círculo en "Vos", con la camarita dorada (docs/bocetos/sprint-03-fotos.md).
 * Tocarlo abre la hoja "Tu foto" (sección 5):
 * - "Subir una foto" abre el menú del propio celu, para sacarla o elegirla de la
 *   galería (1A), y después "Acomodá tu foto" (2B);
 * - "O elegí uno": los ocho meeples con cara (5B, elegida por Santi el 2026-12-21);
 * - "Volver a la inicial", si tenés foto o avatar.
 *
 * Al probarlo en el iPhone (2026-12-22), Santi pidió dos cosas: que la hoja no
 * desaparezca al tocar "Subir una foto" (queda abierta debajo del menú del celu
 * y se cierra recién cuando elegiste una foto; si cancelás, seguís en la hoja) y
 * que el cambio se vea enseguida: el círculo muestra la foto o el meeple nuevo
 * mientras se guarda por detrás (`useOptimistic`). Si falla, vuelve el de antes
 * y avisa debajo del círculo.
 *
 * También la usa la bienvenida del invitado (docs/bocetos/sprint-03-bienvenida.md):
 * con un círculo más grande (`circleClassName`), el nombre en el medio
 * (`children`) y cuatro meeples a mano debajo (`quickPresets`).
 */
export function PhotoEditor({
  name,
  avatarUrl,
  circleClassName = "size-15 text-2xl",
  quickPresets,
  className,
  children,
}: {
  name: string;
  avatarUrl: string | null;
  circleClassName?: string;
  /** Las claves de los meeples que se muestran a mano, debajo de `children`. */
  quickPresets?: readonly string[];
  className?: string;
  children?: React.ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  // Lo que se ve en el círculo: la foto o el meeple nuevo mientras se guarda.
  const [shownUrl, showUrl] = useOptimistic(avatarUrl);

  function choose(file: File | undefined) {
    if (!file) return;
    setError(null);
    const url = URL.createObjectURL(file);
    const element = new Image();
    element.onload = () => {
      // Recién ahora se cierra la hoja: "Acomodá tu foto" queda arriba.
      setOpen(false);
      setImage(element);
    };
    element.onerror = () => {
      URL.revokeObjectURL(url);
      setError(OPEN_ERROR);
    };
    element.src = url;
  }

  function close() {
    if (image) URL.revokeObjectURL(image.src);
    setImage(null);
    // Para poder elegir la misma foto otra vez.
    if (input.current) input.current.value = "";
  }

  /**
   * Muestra `url` enseguida, cierra lo que esté abierto y guarda por detrás. Si
   * falla, el círculo vuelve solo al de antes (termina la transición) y avisa.
   */
  function save(url: string | null, action: () => Promise<{ ok: boolean; error?: string } | void>) {
    setError(null);
    startTransition(async () => {
      showUrl(url);
      setOpen(false);
      try {
        const result = await action();
        if (result && !result.ok) setError(result.error ?? OPEN_ERROR);
      } catch (caught) {
        if (!isConnectionError(caught)) throw caught;
        setError(CONNECTION_ERROR);
      }
    });
  }

  /** "Usar esta foto": se ve ya en el círculo y se sube por detrás. */
  function upload(blob: Blob) {
    const preview = URL.createObjectURL(blob);
    const data = new FormData();
    data.set("foto", blob, blob.type === "image/webp" ? "foto.webp" : "foto.jpg");
    close();
    save(preview, async () => {
      try {
        return await uploadPhotoAction(data);
      } finally {
        // Cuando termina, el círculo ya muestra la foto guardada (o la de antes).
        setTimeout(() => URL.revokeObjectURL(preview), 1000);
      }
    });
  }

  return (
    <div className={cn("flex flex-none flex-col items-center gap-0.5", className)}>
      <Sheet
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setError(null);
        }}
      >
        <SheetTrigger
          aria-label={shownUrl ? "Cambiar tu foto" : "Poner una foto"}
          className="relative rounded-full"
        >
          <Avatar name={name} src={shownUrl} className={circleClassName} />
          <span
            aria-hidden
            className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-background bg-gold text-gold-foreground"
          >
            <Camera className="size-3.5" />
          </span>
        </SheetTrigger>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="mx-auto max-h-[90dvh] max-w-md gap-3 overflow-y-auto rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          <span aria-hidden className="mx-auto mt-0.5 h-1.5 w-10 rounded-full bg-border" />
          <SheetTitle className="text-lg font-bold">Tu foto</SheetTitle>
          <button
            type="button"
            // La hoja queda abierta debajo del menú del celu (ver arriba).
            onClick={() => input.current?.click()}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground"
          >
            <Camera aria-hidden className="size-5" />
            Subir una foto
          </button>
          <h3 className="mt-1 font-sans text-xs font-bold tracking-wider text-muted-foreground uppercase">
            O elegí uno
          </h3>
          <ul className="grid grid-cols-4 gap-x-1.5 gap-y-3">
            {PRESET_AVATARS.map(({ key, label }) => {
              const current = shownUrl === presetAvatarUrl(key);
              return (
                <li key={key}>
                  <PresetButton
                    label={label}
                    url={presetAvatarUrl(key)}
                    current={current}
                    onClick={() => save(presetAvatarUrl(key), () => choosePresetAction(key))}
                  />
                </li>
              );
            })}
          </ul>
          {error && (
            <p role="alert" className="text-center text-sm text-destructive">
              {error}
            </p>
          )}
          {shownUrl && (
            <button
              type="button"
              onClick={() => save(null, clearAvatarAction)}
              className="flex h-12 items-center justify-center text-base font-semibold text-muted-foreground"
            >
              Volver a la inicial
            </button>
          )}
        </SheetContent>
      </Sheet>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-testid="elegir-foto"
        onChange={(event) => choose(event.target.files?.[0])}
      />
      {error && !open && !image && (
        <p role="alert" className="max-w-40 text-center text-xs text-destructive">
          {error}
        </p>
      )}
      {children}
      {quickPresets && (
        <section aria-label="O elegí uno" className="flex w-full flex-col gap-2">
          <h3 className="font-sans text-xs font-bold tracking-wider text-muted-foreground uppercase">
            O elegí uno
          </h3>
          <ul className="grid grid-cols-4 gap-x-1.5">
            {PRESET_AVATARS.filter(({ key }) => quickPresets.includes(key)).map(
              ({ key, label }) => (
                <li key={key}>
                  <PresetButton
                    label={label}
                    url={presetAvatarUrl(key)}
                    current={shownUrl === presetAvatarUrl(key)}
                    onClick={() => save(presetAvatarUrl(key), () => choosePresetAction(key))}
                  />
                </li>
              ),
            )}
          </ul>
        </section>
      )}
      {image && <CropScreen image={image} onClose={close} onSave={upload} />}
    </div>
  );
}

/** Un meeple para elegir: el círculo, con un anillo azul si es el que tenés, y su nombre. */
function PresetButton({
  label,
  url,
  current,
  onClick,
}: {
  label: string;
  url: string;
  current: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={current}
      onClick={onClick}
      className="flex w-full flex-col items-center gap-1 text-center text-[11px] leading-tight font-semibold"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt=""
        className={cn(
          "size-15 rounded-full",
          current && "shadow-[0_0_0_3px_var(--color-background),0_0_0_5px_var(--color-primary)]",
        )}
      />
      {label}
    </button>
  );
}

/**
 * "Acomodá tu foto" (opción 2B): la foto detrás de un círculo, se arrastra con el
 * dedo y se acerca con la barrita o pellizcando. "Usar esta foto" la recorta, la
 * achica a 256 × 256 en el celu y se la pasa a `onSave`, que la sube.
 */
function CropScreen({
  image,
  onClose,
  onSave,
}: {
  image: HTMLImageElement;
  onClose: () => void;
  onSave: (blob: Blob) => void;
}) {
  const size: Size = { width: image.naturalWidth, height: image.naturalHeight };
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Los dedos apoyados: uno arrastra, dos pellizcan.
  const pointers = useRef(new Map<number, Point>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);

  // Sin scroll detrás mientras está abierta.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function changeZoom(next: number) {
    const zoomed = clampZoom(next);
    setZoom(zoomed);
    setOffset((current) => clampOffset(current, size, FRAME, zoomed));
  }

  function onPointerDown(event: React.PointerEvent) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      pinch.current = { distance: pointerDistance(pointers.current), zoom };
    }
  }

  function onPointerMove(event: React.PointerEvent) {
    const last = pointers.current.get(event.pointerId);
    if (!last) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size >= 2 && pinch.current) {
      changeZoom(pinch.current.zoom * (pointerDistance(pointers.current) / pinch.current.distance));
      return;
    }
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    setOffset((current) =>
      clampOffset({ x: current.x + dx, y: current.y + dy }, size, FRAME, zoom),
    );
  }

  function onPointerUp(event: React.PointerEvent) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  }

  async function save() {
    setError(null);
    setSaving(true);
    const blob = await cropToBlob(image, size, zoom, offset);
    setSaving(false);
    if (blob) onSave(blob);
    else setError(OPEN_ERROR);
  }

  const scale = displayScale(size, FRAME, zoom);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="acomodar-titulo"
      // Arriba de la hoja "Tu foto" (z-50), que se cierra al abrirse esta.
      className="fixed inset-0 z-[60] flex flex-col bg-[#10141F]"
    >
      <header className="flex h-14 flex-none items-center border-b border-border bg-background px-2">
        <button
          type="button"
          onClick={onClose}
          className="h-12 w-24 rounded-lg text-left pl-2 text-base font-semibold text-muted-foreground"
        >
          Cancelar
        </button>
        <h2 id="acomodar-titulo" className="flex-1 text-center text-lg font-bold">
          Acomodá tu foto
        </h2>
        <span className="w-24" />
      </header>

      <div
        className="relative flex-1 touch-none overflow-hidden select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt=""
          draggable={false}
          className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
          style={{
            width: size.width * scale,
            height: size.height * scale,
            transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_9999px_rgba(16,20,31,0.62)]"
          style={{ width: FRAME, height: FRAME }}
        />
      </div>

      <div className="flex flex-none flex-col gap-3 bg-background px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <p className="text-center text-sm text-muted-foreground">
          Arrastrala con el dedo para centrarla.
        </p>
        <label className="flex items-center gap-3 text-muted-foreground">
          <ZoomOut aria-hidden className="size-5 flex-none" />
          <span className="sr-only">Acercar</span>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(event) => changeZoom(Number(event.target.value))}
            className="h-10 flex-1 accent-primary"
          />
          <ZoomIn aria-hidden className="size-5 flex-none" />
        </label>
        {error && (
          <p role="alert" className="text-center text-sm text-destructive">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex h-12 items-center justify-center rounded-xl bg-gold text-base font-bold text-gold-foreground disabled:opacity-60"
        >
          Usar esta foto
        </button>
      </div>
    </div>
  );
}

function pointerDistance(pointers: Map<number, Point>): number {
  const [a, b] = [...pointers.values()];
  return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
}

/**
 * Recorta el círculo y lo achica a 256 × 256. WebP si el navegador sabe hacerlo
 * (Safari a veces no y devuelve PNG): si no, JPEG, que pesa poco igual.
 */
async function cropToBlob(
  image: HTMLImageElement,
  size: Size,
  zoom: number,
  offset: Point,
): Promise<Blob | null> {
  const square = sourceSquare(size, FRAME, zoom, offset);
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    square.x,
    square.y,
    square.size,
    square.size,
    0,
    0,
    OUTPUT_SIZE,
    OUTPUT_SIZE,
  );
  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));
  const webp = await toBlob("image/webp");
  if (webp?.type === "image/webp") return webp;
  return toBlob("image/jpeg");
}
