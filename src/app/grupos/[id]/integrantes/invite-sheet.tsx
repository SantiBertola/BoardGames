"use client";

import { useState, useTransition } from "react";
import { Check, Copy, QrCode as QrCodeIcon, Share2 } from "lucide-react";
import { encode } from "uqr";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { FormError } from "@/components/form-field";
import type { InvitationLinkState } from "../../actions";
import { CONNECTION_ERROR, withConnectionError } from "@/app/connection";

type Props = {
  /** La Server Action que trae el link del grupo (con el id ya atado). */
  getLink: () => Promise<InvitationLinkState>;
  /** Cuántos días sirve un link, para el texto de abajo. */
  days: number;
};

/**
 * "Invitar amigos" (HU-05, boceto 1B de docs/bocetos/sprint-03-invitaciones.html):
 * el botón dorado debajo de los jugadores, que abre una hoja con un código QR
 * grande, "Compartir link" y "Copiar link". Solo lo ven los administradores.
 *
 * El link se pide al abrir la hoja (no al cargar la página): así solo se crea
 * uno cuando alguien de verdad va a invitar. La dirección completa se arma acá,
 * con la del navegador, para que sirva igual en local, en una preview o en producción.
 */
export function InviteSheet({ getLink, days }: Props) {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<InvitationLinkState | null>(null);
  const [loading, startLoading] = useTransition();

  function openSheet() {
    setOpen(true);
    startLoading(async () =>
      setLink(await withConnectionError(getLink, { error: CONNECTION_ERROR })()),
    );
  }

  const url = link && "code" in link ? `${window.location.origin}/i/${link.code}` : null;

  return (
    <>
      <button
        type="button"
        onClick={openSheet}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gold text-base font-bold text-gold-foreground shadow-sm"
      >
        <QrCodeIcon aria-hidden className="size-5" />
        Invitar amigos
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="mx-auto max-w-md gap-3 rounded-t-3xl border-0 bg-background px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          <span aria-hidden className="mx-auto mt-0.5 mb-1 h-1.5 w-10 rounded-full bg-border" />
          <SheetTitle className="text-lg font-bold">Invitá a tus amigos</SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Que escaneen el código con la cámara, o mandales el link.
          </SheetDescription>
          {link && "error" in link ? (
            <FormError message={link.error} />
          ) : (
            <>
              <div className="mx-auto flex size-56 items-center justify-center rounded-2xl border border-border bg-white p-3">
                {url && !loading ? (
                  <QrCode text={url} />
                ) : (
                  <span className="text-sm text-muted-foreground">Armando el link…</span>
                )}
              </div>
              <ShareButtons url={url} />
              {link && "code" in link && (
                <p className="text-sm text-muted-foreground">
                  Sirve para todos los que quieras durante {days} días (hasta el{" "}
                  {formatDay(link.expiresAt)}). Entran como miembros.
                </p>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

/** "Compartir link" abre el menú del celular (WhatsApp, Telegram…); "Copiar link", al portapapeles. */
function ShareButtons({ url }: { url: string | null }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  async function share() {
    if (!url) return;
    // En la compu muchas veces no existe el menú de compartir: ahí se copia.
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: "Sumate a CasiGano", url });
    } catch {
      // Cerró el menú sin elegir nada: no es un error.
    }
  }

  return (
    <>
      <Button type="button" onClick={share} disabled={!url} className="h-12 gap-2 text-base">
        <Share2 aria-hidden className="size-5" />
        Compartir link
      </Button>
      <Button
        type="button"
        variant="ghost"
        onClick={copy}
        disabled={!url}
        className="h-10 gap-2 text-base text-muted-foreground"
      >
        {copied ? (
          <Check aria-hidden className="size-5" />
        ) : (
          <Copy aria-hidden className="size-5" />
        )}
        {copied ? "¡Copiado!" : "Copiar link"}
      </Button>
    </>
  );
}

/**
 * El código QR del link, dibujado como un SVG: cada cuadradito negro es un
 * pedacito del camino. `uqr` calcula qué cuadraditos van; el dibujo es nuestro.
 */
function QrCode({ text }: { text: string }) {
  const { data, size } = encode(text, { border: 0 });
  let path = "";
  data.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) path += `M${x} ${y}h1v1h-1z`;
    }),
  );
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Código QR del link ${text}`}
      className="size-full"
      shapeRendering="crispEdges"
    >
      <path d={path} fill="#141C2E" />
    </svg>
  );
}

/** "miércoles 23", en la zona horaria del celular. */
function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric" }).format(
    new Date(iso),
  );
}
