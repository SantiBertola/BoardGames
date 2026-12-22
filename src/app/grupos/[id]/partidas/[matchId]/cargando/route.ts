import { startFinishing, stopFinishing } from "@/modules/partidas";

/**
 * La marca de "Santi está cargando los resultados…" (pedido de Santi el
 * 2026-12-22): POST al abrir "Finalizar" y DELETE al salir. Es una ruta y no una
 * acción del servidor porque las acciones comparten la fila con la navegación de
 * Next: una que salía justo al tocar un link podía dejarte en la misma pantalla.
 * Las dos revisan la sesión y que seas del grupo (`startFinishing`, `stopFinishing`).
 */
type Context = RouteContext<"/grupos/[id]/partidas/[matchId]/cargando">;

export async function POST(_request: Request, { params }: Context) {
  const { id, matchId } = await params;
  await startFinishing(id, matchId);
  return new Response(null, { status: 204 });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id, matchId } = await params;
  await stopFinishing(id, matchId);
  return new Response(null, { status: 204 });
}
