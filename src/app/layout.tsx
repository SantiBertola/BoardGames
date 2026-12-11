import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Geist_Mono } from "next/font/google";
import "./globals.css";
import { APP_DESCRIPTION, APP_NAME } from "@/shared/app-info";

/**
 * Tipografía (docs/identidad-visual.md):
 * - Bricolage Grotesque para títulos y el nombre: tiene personalidad, como un juego de mesa.
 * - Figtree para el resto: redonda, amable y muy legible en el celular.
 */
const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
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
      className={`${display.variable} ${sans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
