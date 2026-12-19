import { createServer } from "node:http";

/**
 * Un BGG de mentira para los tests E2E (HU-10). Con Google alcanzaba con
 * interceptar el pedido en el navegador; a BGG le pregunta el servidor de la app,
 * así que hace falta otro servidor que haga de BGG. La app le habla por
 * `BGG_API_URL` (ver playwright.config.ts). Nunca se llama al BGG real.
 *
 * Reglas:
 * - Sin "Authorization: Bearer …", responde 401, como el de verdad.
 * - `search?query=Q` devuelve un solo juego, "Juego Q", con un ID de BGG que sale de Q.
 * - Si Q empieza con "juego" (o sea, se busca el nombre completo de un juego de
 *   mentira), responde 503: así se prueba el aviso de "BGG no responde" (boceto 4c).
 * - Si Q empieza con "lento", tarda 2,5 s en responder, como BGG en un mal día: así
 *   se prueba que lo que se sigue escribiendo mientras tanto no se borra.
 * - `thing?id=N,M` devuelve el detalle de esos juegos (de 2 a 5 jugadores, 45 minutos, 10 votos,
 *   con una descripción de dos párrafos).
 *   Si el nombre tiene "coop", el juego tiene la mecánica "Cooperative Game" (HU-12).
 *   Si tiene "dados", la mecánica "Dice Rolling" (anotar los dados).
 *
 * Los IDs son altos (desde 990.000.000), para no chocar con juegos reales:
 * e2e/global-teardown.ts borra esos juegos al terminar.
 */

const FAKE_BGG_ID_BASE = 990_000_000;
const port = Number(process.env.FAKE_BGG_PORT ?? 3001);
const names = new Map<number, string>();

function idFor(query: string): number {
  let hash = 0;
  for (const char of query) hash = (hash * 31 + char.charCodeAt(0)) % 9_000_000;
  return FAKE_BGG_ID_BASE + hash;
}

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", `http://localhost:${port}`);
  const send = (status: number, body: string) => {
    response.writeHead(status, { "Content-Type": "text/xml; charset=utf-8" });
    response.end(body);
  };

  if (url.pathname === "/") return send(200, "<ok/>"); // Para que Playwright sepa que arrancó.
  if (!/^Bearer \S+$/.test(request.headers.authorization ?? "")) return send(401, "Unauthorized");

  if (url.pathname === "/xmlapi2/search") {
    const query = url.searchParams.get("query") ?? "";
    if (query.toLowerCase().startsWith("juego")) return send(503, "Service Unavailable");
    if (query.toLowerCase().startsWith("lento")) await new Promise((r) => setTimeout(r, 2500));
    const id = idFor(query);
    const name = `Juego ${query}`;
    names.set(id, name);
    return send(
      200,
      `<?xml version="1.0" encoding="utf-8"?><items total="1"><item type="boardgame" id="${id}"><name type="primary" value="${escape(name)}"/><yearpublished value="2024"/></item></items>`,
    );
  }

  if (url.pathname === "/xmlapi2/thing") {
    // Uno o varios IDs separados por coma (con `stats=1`, para ordenar por popularidad).
    const items = (url.searchParams.get("id") ?? "")
      .split(",")
      .map(Number)
      .filter((id) => names.has(id))
      .map(
        (id) =>
          `<item type="boardgame" id="${id}"><name type="primary" sortindex="1" value="${escape(names.get(id)!)}"/><yearpublished value="2024"/><minplayers value="2"/><maxplayers value="5"/><playingtime value="45"/><description>Un juego inventado para los tests.&amp;#10;&amp;#10;El segundo párrafo, detrás de Leer más.</description>${names.get(id)!.includes("coop") ? '<link type="boardgamemechanic" id="2023" value="Cooperative Game"/>' : ""}${names.get(id)!.includes("dados") ? '<link type="boardgamemechanic" id="2072" value="Dice Rolling"/>' : ""}<statistics page="1"><ratings><usersrated value="10"/></ratings></statistics></item>`,
      );
    return send(200, `<?xml version="1.0" encoding="utf-8"?><items>${items.join("")}</items>`);
  }

  send(404, "Not found");
});

server.listen(port, () => console.log(`[e2e] BGG de mentira en http://localhost:${port}`));
