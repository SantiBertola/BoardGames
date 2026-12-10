import { connection } from "next/server";
import { getDb } from "@/shared/db";

/**
 * Chequeo de salud: confirma que la app está viva y que llega a la base de datos.
 * Se usa para verificar cada deploy. No devuelve datos sensibles.
 */
export async function GET() {
  // Siempre se ejecuta en el momento del pedido (nunca se prerenderiza en el build).
  await connection();

  try {
    await getDb().$queryRaw`SELECT 1`;
    return Response.json({ status: "ok", database: "ok" });
  } catch {
    return Response.json({ status: "error", database: "unreachable" }, { status: 503 });
  }
}
