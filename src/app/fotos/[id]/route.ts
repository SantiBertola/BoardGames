import { connection } from "next/server";
import { findPhoto } from "@/modules/identidad";

/**
 * Sirve una foto de perfil (docs/bocetos/sprint-03-fotos.md). Cada foto nueva tiene
 * otro id, así que el navegador la puede guardar para siempre: nunca cambia.
 *
 * Sin sesión, a propósito: es una `<img>` y el id es largo y difícil de adivinar,
 * como los links de las fotos de WhatsApp Web.
 */
export async function GET(_request: Request, { params }: RouteContext<"/fotos/[id]">) {
  await connection();
  const { id } = await params;
  const photo = /^[a-z0-9]+$/i.test(id) ? await findPhoto(id) : null;
  if (!photo) return new Response("No encontrada", { status: 404 });

  return new Response(Buffer.from(photo.data), {
    headers: {
      "Content-Type": photo.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
