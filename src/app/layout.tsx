import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces, Geist_Mono } from "next/font/google";
import "./globals.css";
import { APP_DESCRIPTION, APP_NAME } from "@/shared/app-info";

/**
 * Tipografía (docs/identidad-visual.md):
 * - Fraunces para títulos y el nombre: serif con curvas y un toque retro, como la caja
 *   de un juego de mesa con historia. Lo eligió Santi (docs/identidad-visual.md).
 * - Figtree para el resto: redonda, amable y muy legible en el celular.
 */
const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  // opsz: la letra se ajusta sola según el tamaño (más fina en grande, más robusta en chico).
  axes: ["opsz"],
});

const sans = Figtree({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Cada pantalla pone su título: "Ingresar · CasiGano". La de inicio, solo el nombre.
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: APP_DESCRIPTION,
};

/** Color de la barra del navegador en el celular: el azul de CasiGano. */
export const viewport: Viewport = { themeColor: "#25375e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${display.variable} ${sans.variable} ${geistMono.variable} antialiased`}
    >
      {/* `dvh`: el alto que se ve de verdad. En el iPhone, el 100% cuenta la barra del
          navegador escondida, la página quedaba más alta que la pantalla y se corría
          (se iba la barra de arriba y la de abajo quedaba flotando). */}
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
