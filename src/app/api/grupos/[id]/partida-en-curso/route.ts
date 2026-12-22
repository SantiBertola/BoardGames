import { connection } from "next/server";
import { getLiveMatchCard } from "@/modules/partidas";

/**
 * La partida en curso del grupo, para la tarjeta flotante de las otras pestañas
 * (boceto 1 · C de `docs/bocetos/sprint-03-prueba-22.md`). La pide el navegador
 * al cambiar de pestaña y cada tanto: el marco del grupo no se vuelve a dibujar al
 * navegar, y así una partida que empezó en otro celu aparece sola.
 *
 * Sin sesión o sin ser del grupo responde `null`, como si no hubiera ninguna.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/grupos/[id]/partida-en-curso">,
) {
  await connection();
  const { id } = await params;
  const card = await getLiveMatchCard(id);
  return Response.json(card, { headers: { "Cache-Control": "no-store" } });
}
