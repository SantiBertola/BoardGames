import { expect, type Page, test } from "@playwright/test";
import { registerTestUser, addGuestPlayers } from "./test-users";

/**
 * HU-13 · Armar una partida y HU-14 · Comenzar una partida (bocetos del Sprint 3):
 * armar → "¿Quién arranca?" → la partida en curso.
 *
 * Cada test arma su grupo con invitados y agrega un juego desde el BGG de mentira
 * (e2e/fake-bgg-server.mts), que siempre es "de 2 a 5 jugadores". Los grupos (y
 * sus partidas, en cascada) y los juegos se borran al terminar (global-teardown.ts).
 *
 * Son recorridos largos (registrarse, armar el grupo, agregar el juego y jugar):
 * con `next dev` tardan más que los 30 s de cada test.
 */
test.describe.configure({ timeout: 90_000 });

const nav = (page: Page) => page.getByRole("navigation", { name: "Secciones del grupo" });

/** Un grupo nuevo con su administrador y estos invitados. Devuelve la dirección del grupo. */
async function groupWithGuests(page: Page, guests: string[]): Promise<string> {
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("La juntada");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "La juntada", level: 1 })).toBeVisible();
  const groupUrl = page.url();
  await nav(page).getByRole("link", { name: "Grupo" }).click();
  await addGuestPlayers(page, guests);
  return groupUrl;
}

/** Agrega al catálogo un juego con un nombre que no usa ningún otro test. */
async function addGame(page: Page, testInfo: { project: { name: string } }): Promise<string> {
  const query = `partida${testInfo.project.name}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await nav(page).getByRole("link", { name: "Juegos" }).click();
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(query);
  const name = `Juego ${query}`;
  await page
    .getByRole("region", { name: "En BoardGameGeek" })
    .getByRole("button", { name: `Agregar ${name}` })
    .click();
  await expect(page.getByRole("region", { name: "Del grupo" })).toContainText(name);
  return name;
}

const player = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const game = (page: Page, name: string) =>
  page.getByRole("region", { name: /Juegos para|¿A qué juegan?/ }).getByRole("button", { name });

test("armo una partida, elijo quién arranca, el orden y los colores, y queda en curso", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Santi Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Juli"]);
  const gameName = await addGame(page, testInfo);

  // Partidas, la primera vez: sin "Muy pronto", y con "Nueva partida".
  await nav(page).getByRole("link", { name: "Partidas" }).click();
  await expect(
    page.getByRole("heading", { name: "Todavía no jugaron ninguna partida" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Nueva partida" }).click();
  await expect(page.getByRole("heading", { name: "Nueva partida" })).toBeVisible();
  // Armar es una pantalla de un solo paso: sin la barra de abajo.
  await expect(nav(page)).toHaveCount(0);

  // Sin elegir nada, pide los jugadores.
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Elegí quiénes juegan.");

  // Con uno solo no entra: el error dice cuántos permite el juego.
  await player(page, "Santi Prueba").click();
  await expect(player(page, "Santi Prueba")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Juegos para 1" })).toBeVisible();
  await game(page, gameName).click();
  await expect(game(page, gameName)).toContainText("No entra · 2 a 5 jugadores");
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    `${gameName} se juega de 2 a 5 jugadores, y eligieron 1.`,
  );

  // Al cambiar la elección, el aviso se va: era de lo que estaba elegido antes.
  await player(page, "Tomi").click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);

  // Con tres, sí. El modo viene marcado con la categoría del juego.
  await player(page, "Juli").click();
  await expect(game(page, gameName)).not.toContainText("No entra");
  await expect(page.getByRole("radio", { name: "Competitivo" })).toBeChecked();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();

  // ¿Quién arranca? Sin la barra de abajo, con los jugadores por nombre.
  await expect(page.getByRole("heading", { name: "¿Quién arranca?" })).toBeVisible();
  await expect(nav(page)).toHaveCount(0);
  const order = page.getByRole("list", { name: "Orden de la mesa" }).getByRole("listitem");
  await expect(order).toHaveText([/Juli/, /Santi Prueba/, /Tomi/]);

  // Tocar a Tomi lo hace arrancar, sin que nadie cambie de silla.
  await page.getByRole("button", { name: "Que arranque Tomi" }).click();
  await expect(order).toHaveText([/Tomi.*Arranca/, /Juli/, /Santi Prueba/]);

  // Con el teclado (o arrastrando), Santi pasa a jugar después de Tomi.
  await page.getByRole("button", { name: "Mover a Santi Prueba" }).press("ArrowUp");
  await expect(order).toHaveText([/Tomi/, /Santi Prueba/, /Juli/]);

  // Los colores son opcionales y no se repiten.
  await page.getByRole("button", { name: "Elegir el color de Tomi" }).click();
  const colors = page.getByRole("dialog", { name: "Color de Tomi" });
  await colors.getByRole("button", { name: "Rojo" }).click();
  await expect(page.getByRole("button", { name: "Color de Tomi: Rojo" })).toBeVisible();
  await page.getByRole("button", { name: "Elegir el color de Juli" }).click();
  const juliColors = page.getByRole("dialog", { name: "Color de Juli" });
  await expect(juliColors.getByRole("button", { name: "Rojo" })).toBeDisabled();
  await juliColors.getByRole("button", { name: "Azul" }).click();
  await expect(page.getByRole("button", { name: "Color de Juli: Azul" })).toBeVisible();

  await page.getByRole("button", { name: "Empezar a jugar" }).click();

  // En curso: el reloj y la mesa en el orden elegido.
  const inProgress = page.getByRole("region", { name: "Partida en curso" });
  await expect(inProgress).toBeVisible();
  await expect(page.getByRole("heading", { name: gameName })).toBeVisible();
  await expect(inProgress.getByLabel("Tiempo de juego")).toHaveText(/^0:\d\d$/);
  await expect(
    inProgress.getByRole("img", { name: "La mesa: Tomi, Santi Prueba, Juli" }),
  ).toBeVisible();
  await expect(inProgress).toContainText("Arrancó Tomi y se juega hacia la derecha");
  const matchUrl = page.url();

  // El turno arranca con el que arranca, y "Pasar turno" se lo da al siguiente.
  const turn = page.getByRole("form", { name: "Turno" });
  await expect(turn).toContainText("Le toca a Tomi");
  await turn.getByRole("button", { name: "Pasar turno" }).click();
  await expect(turn).toContainText("Le toca a Santi Prueba");

  // Sin conexión, "Pasar turno" avisa y la pantalla sigue ahí (antes quedaba trabada
  // en el error de Next, en inglés). Cuando vuelve la red, anda de nuevo.
  await page.context().setOffline(true);
  await turn.getByRole("button", { name: "Pasar turno" }).click();
  await expect(turn.getByRole("alert")).toHaveText("No hay conexión. Probá de nuevo.");
  await expect(turn).toContainText("Le toca a Santi Prueba");
  await page.context().setOffline(false);
  await turn.getByRole("button", { name: "Pasar turno" }).click();
  await expect(turn).toContainText("Le toca a Juli");
  await expect(turn.getByRole("alert")).toHaveCount(0);

  // En las otras pestañas, la tarjeta flotante de la partida en curso lleva a ella
  // (boceto 1 · C de sprint-03-prueba-22). En Inicio no: ahí está la tarjeta azul.
  await nav(page).getByRole("link", { name: "Tabla" }).click();
  const live = page.getByRole("link", { name: new RegExp(`${gameName} · en curso`) });
  await expect(live).toContainText(/Le toca a Juli · \d+ min/);
  await nav(page).getByRole("link", { name: "Inicio" }).click();
  await expect(live).toHaveCount(0);
  await nav(page).getByRole("link", { name: "Juegos" }).click();
  await live.click();
  await expect(page).toHaveURL(matchUrl);
  await expect(live).toHaveCount(0);

  // Desde los tres puntos se cambia el orden; los colores siguen como estaban.
  await page.getByRole("button", { name: "Más opciones de la partida" }).click();
  await page.getByRole("link", { name: "Cambiar el orden" }).click();
  await expect(page.getByRole("heading", { name: "Cambiar el orden" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Color de Juli: Azul" })).toBeVisible();
  await page.getByRole("button", { name: "Que arranque Juli" }).click();
  await page.getByRole("button", { name: "Guardar el orden" }).click();
  await expect(page).toHaveURL(matchUrl);
  await expect(page.getByRole("img", { name: "La mesa: Juli, Tomi, Santi Prueba" })).toBeVisible();
  // Cambiar el orden no le saca el turno a nadie.
  await expect(turn).toContainText("Le toca a Juli");

  // En el inicio del grupo aparece la tarjeta azul, con a quién le toca y "Finalizar".
  await page.goto(groupUrl);
  const card = page.getByRole("article").filter({ hasText: gameName });
  await expect(card).toContainText("En curso");
  await expect(card).toContainText("Le toca a Juli");
  await card.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();

  // Finalizar (HU-15): sin la barra de abajo; se toca en el orden en que terminaron.
  await expect(page.getByRole("heading", { name: `Finalizar · ${gameName}` })).toBeVisible();
  await expect(nav(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Confirmar resultado" })).toBeDisabled();
  const faltan = page.getByRole("region", { name: "Faltan" });
  await faltan.getByRole("button", { name: "Juli" }).click();
  await faltan.getByRole("button", { name: "Santi Prueba" }).click();
  await faltan.getByRole("button", { name: "Tomi" }).click();
  const positions = page.getByRole("list", { name: "Posiciones" }).getByRole("listitem");
  await expect(positions).toHaveText([/1JUJuli/, /2SPSanti Prueba/, /3TOTomi/]);

  // Me equivoqué: Tomi terminó antes que Santi (con el teclado, o arrastrando).
  await page.getByRole("button", { name: "Mover a Tomi" }).press("ArrowUp");
  await expect(positions).toHaveText([/1JUJuli/, /2TOTomi/, /3SPSanti Prueba/]);
  // Y empató con Juli: el "=" entre las dos filas. Comparten el 1.º y se saltea el 2.º.
  const tie = page.getByRole("button", { name: "Tomi empató con Juli" });
  await tie.click();
  await expect(positions).toHaveText([/1JUJuli/, /1TOTomi/, /3SPSanti Prueba/]);
  // Tocarlo de nuevo lo quita, y otra vez lo pone.
  await page.getByRole("button", { name: "Quitar el empate de Tomi" }).click();
  await expect(positions).toHaveText([/1JUJuli/, /2TOTomi/, /3SPSanti Prueba/]);
  await tie.click();
  await expect(page.getByRole("button", { name: "Quitar el empate de Tomi" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(positions).toHaveText([/1JUJuli/, /1TOTomi/, /3SPSanti Prueba/]);
  await page.getByRole("textbox", { name: "Puntos de victoria de Juli" }).fill("10");
  await page.getByRole("textbox", { name: "Puntos de victoria de Tomi" }).fill("10");
  await page.getByRole("button", { name: "Confirmar resultado" }).click();

  // Queda finalizada: el detalle con el podio (los empatados, los dos en el 1) y el resultado.
  await expect(page).toHaveURL(matchUrl);
  const finished = page.getByRole("region", { name: "Partida finalizada" });
  await expect(finished.getByRole("heading", { name: gameName })).toBeVisible();
  await expect(finished.getByRole("list", { name: "Podio" }).getByRole("listitem")).toHaveText([
    /Tomi.*1/,
    /Juli.*1/,
    /Santi Prueba.*3/,
  ]);
  await expect(finished).toContainText("Duración");
  const result = page.getByRole("region", { name: "Resultado" }).getByRole("listitem");
  // Puntos de tabla con 3 jugadores: los dos primeros se reparten 3 + 2 → 2 cada uno.
  await expect(result).toHaveText([
    /1Juliempate10 PV\+2$/,
    /1Tomiempate10 PV\+2$/,
    /3Santi Prueba\+1$/,
  ]);

  // Ya no está en curso: el inicio vuelve a ofrecer "Nueva partida" en dorado.
  await page.goto(groupUrl);
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Nueva partida" })).toBeVisible();

  // Y aparece en el historial de Partidas, en el día de hoy (abierto), con quiénes ganaron.
  await page.goto(`${groupUrl}/partidas`);
  const history = page.getByRole("region", { name: "Historial" });
  await expect(history.getByRole("button", { expanded: true })).toContainText("1 partida");
  const historyCard = history.getByRole("link", { name: new RegExp(gameName) });
  await expect(historyCard).toContainText("Juli y Tomi");
  await expect(historyCard).toContainText("Juli, Tomi y Santi Prueba");
  // El día se cierra y se abre tocándolo.
  await history.getByRole("button", { expanded: true }).click();
  await expect(historyCard).toHaveCount(0);
  await history.getByRole("button", { expanded: false }).click();
  await historyCard.click();
  await expect(page).toHaveURL(matchUrl);

  // La revancha (boceto A, 2026-12-21): debajo del podio, abre "Nueva partida" con
  // los mismos jugadores, juego y modo ya elegidos, sin ningún aviso arriba.
  await page.getByRole("link", { name: "Jugar la revancha" }).click();
  await expect(page.getByRole("heading", { name: "Nueva partida" })).toBeVisible();
  for (const name of ["Juli", "Tomi", "Santi Prueba"]) {
    await expect(player(page, name)).toHaveAttribute("aria-pressed", "true");
  }
  await expect(game(page, gameName)).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("radio", { name: "Competitivo" })).toBeChecked();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();

  // "¿Quién arranca?" viene con la mesa de la anterior: el mismo orden y los mismos colores.
  await expect(page.getByRole("heading", { name: "¿Quién arranca?" })).toBeVisible();
  await expect(order).toHaveText([/Juli.*Arranca/, /Tomi/, /Santi Prueba/]);
  await expect(page.getByRole("button", { name: "Color de Tomi: Rojo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Color de Juli: Azul" })).toBeVisible();

  // Con la revancha ya armada, la partida anterior no la ofrece de nuevo.
  await page.goto(matchUrl);
  await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Jugar la revancha" })).toHaveCount(0);
});

test("nadie puede estar en dos partidas en curso, y una partida se puede guardar sin comenzar", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Lu Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Juli", "Fede"]);
  const gameName = await addGame(page, testInfo);

  // Primera partida, en curso: Lu y Tomi.
  await page.goto(`${groupUrl}/partidas/nueva`);
  await player(page, "Lu Prueba").click();
  await player(page, "Tomi").click();
  await game(page, gameName).click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();
  await expect(page.getByRole("region", { name: "Partida en curso" })).toBeVisible();

  // En otra, Lu y Tomi aparecen apagados, con el aviso.
  await page.goto(`${groupUrl}/partidas/nueva`);
  await expect(player(page, "Tomi")).toBeDisabled();
  await expect(player(page, "Lu Prueba")).toBeDisabled();
  await expect(
    page.getByText(`Tomi ya está jugando ${gameName}. Finalizala o cancelala antes.`),
  ).toBeVisible();

  // Juli y Fede sí: la guardo sin comenzar y queda en preparación.
  await player(page, "Juli").click();
  await player(page, "Fede").click();
  await game(page, gameName).click();
  // La píldora del modo: se toca el ícono (el botón de opción está escondido adentro).
  await page.locator("label", { has: page.getByRole("radio", { name: "Cooperativo" }) }).click();
  await expect(page.getByRole("radio", { name: "Cooperativo" })).toBeChecked();
  // La fila de juegos se desliza adentro: la página no se ensancha (si no, el celular se aleja).
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
  await page.getByRole("button", { name: "Guardar sin comenzar" }).click();
  const setup = page.getByRole("region", { name: "Partida en preparación" });
  await expect(setup).toContainText("Armada, todavía sin comenzar · Cooperativo");
  await expect(setup.getByRole("listitem")).toHaveText([/Fede/, /Juli/]);

  // En Partidas se ven las dos: primero la en curso y después la sin comenzar.
  await page.goto(`${groupUrl}/partidas`);
  await expect(page.getByRole("main").getByRole("link", { name: gameName })).toHaveCount(2);
  await expect(
    page.getByRole("main").getByRole("listitem").filter({ hasText: gameName }),
  ).toHaveText([/En curso/, /Sin comenzar.*Fede, Juli/]);

  // Se comienza desde la partida: pregunta quién arranca.
  await page.getByRole("link", { name: /Sin comenzar/ }).click();
  await expect(page.getByRole("region", { name: "Partida en preparación" })).toBeVisible();
  await page.getByRole("link", { name: "Comenzar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "¿Quién arranca?" })).toBeVisible();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();
  await expect(page.getByRole("region", { name: "Partida en curso" })).toBeVisible();

  // Una partida en curso se cancela desde los tres puntos, con confirmación (HU-18).
  await page.getByRole("button", { name: "Más opciones de la partida" }).click();
  await page.getByRole("button", { name: "Cancelar partida" }).click();
  await page.getByRole("button", { name: "No, seguir jugando" }).click();
  await expect(page.getByRole("region", { name: "Partida en curso" })).toBeVisible();
  await page.getByRole("button", { name: "Más opciones de la partida" }).click();
  await page.getByRole("button", { name: "Cancelar partida" }).click();
  await page.getByRole("button", { name: "Sí, cancelar" }).click();
  await expect(page).toHaveURL(`${groupUrl}/partidas`);
  await expect(page.getByRole("main").getByRole("link", { name: gameName })).toHaveCount(1);
});

test("una partida armada sin comenzar se puede cancelar", async ({ page }, testInfo) => {
  await registerTestUser(page, testInfo, "Caro Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi"]);
  const gameName = await addGame(page, testInfo);

  await page.goto(`${groupUrl}/partidas/nueva`);
  await player(page, "Caro Prueba").click();
  await player(page, "Tomi").click();
  await game(page, gameName).click();
  await page.getByRole("button", { name: "Guardar sin comenzar" }).click();
  await expect(page.getByRole("region", { name: "Partida en preparación" })).toBeVisible();

  await page.getByRole("button", { name: "Más opciones de la partida" }).click();
  // Sin comenzar no hay orden para cambiar: solo cancelar.
  await expect(page.getByRole("link", { name: "Cambiar el orden" })).toHaveCount(0);
  await page.getByRole("button", { name: "Cancelar partida" }).click();
  await expect(page.getByRole("dialog")).toContainText("no va a aparecer en ningún lado");
  await page.getByRole("button", { name: "Sí, cancelar" }).click();

  // No queda en ningún lado, y los jugadores quedan libres.
  await expect(page).toHaveURL(`${groupUrl}/partidas`);
  await expect(
    page.getByRole("heading", { name: "Todavía no jugaron ninguna partida" }),
  ).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: gameName })).toHaveCount(0);
});

test("una partida sin turnos no muestra a quién le toca, y se pueden prender con la partida en curso", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Fede Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Juli"]);
  const gameName = await addGame(page, testInfo);

  await page.goto(`${groupUrl}/partidas/nueva`);
  await player(page, "Fede Prueba").click();
  await player(page, "Tomi").click();
  await player(page, "Juli").click();
  await game(page, gameName).click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "¿Quién arranca?" })).toBeVisible();

  // "Llevar los turnos" viene prendido; apagado, el texto explica qué pasa.
  const turns = page.getByRole("switch", { name: "Llevar los turnos" });
  await expect(turns).toBeChecked();
  await expect(turns).toContainText("La app muestra a quién le toca y cualquiera lo pasa.");
  await turns.click();
  await expect(turns).not.toBeChecked();
  await expect(turns).toContainText(
    "Apagado: nadie pasa el turno. Para juegos en los que todos juegan a la vez.",
  );
  // El juego no usa dados: "Anotar los dados" viene apagado.
  await expect(page.getByRole("switch", { name: "Anotar los dados" })).not.toBeChecked();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();

  // En curso, sin la caja del turno; el resto como siempre.
  const inProgress = page.getByRole("region", { name: "Partida en curso" });
  await expect(inProgress).toBeVisible();
  await expect(inProgress).toContainText("Arrancó Fede Prueba y se juega hacia la derecha");
  await expect(page.getByRole("form", { name: "Turno" })).toHaveCount(0);
  await expect(page.getByText(/Le toca a/)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Finalizar y cargar posiciones" })).toBeVisible();
  const matchUrl = page.url();

  // En la tarjeta azul del inicio, "3 jugadores" en lugar de a quién le toca.
  await page.goto(groupUrl);
  const card = page.getByRole("article").filter({ hasText: gameName });
  await expect(card).toContainText("3 jugadores");
  await expect(card).not.toContainText("Le toca a");

  // Desde "Cambiar el orden" se prenden: le toca al que arranca.
  await page.goto(matchUrl);
  await page.getByRole("button", { name: "Más opciones de la partida" }).click();
  await page.getByRole("link", { name: "Cambiar el orden" }).click();
  await expect(page.getByRole("heading", { name: "Cambiar el orden" })).toBeVisible();
  await expect(turns).not.toBeChecked();
  await turns.click();
  await page.getByRole("button", { name: "Guardar el orden" }).click();
  await expect(page).toHaveURL(matchUrl);
  await expect(page.getByRole("form", { name: "Turno" })).toContainText("Le toca a Fede Prueba");
});

test("la tabla de posiciones: el podio, la tabla desde el 4.º y los que todavía no jugaron (HU-24)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Ana Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Juli", "Fede", "Lu"]);
  const gameName = await addGame(page, testInfo);

  // Sin partidas terminadas, la tabla todavía no tiene posiciones.
  await nav(page).getByRole("link", { name: "Tabla" }).click();
  await expect(page.getByRole("heading", { name: "Todavía no hay posiciones" })).toBeVisible();

  // Una partida de 4 (Lu no juega): Fede gana, después Juli, Ana y Tomi.
  await page.goto(`${groupUrl}/partidas/nueva`);
  for (const name of ["Ana Prueba", "Tomi", "Juli", "Fede"]) await player(page, name).click();
  await game(page, gameName).click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();
  await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
  const faltan = page.getByRole("region", { name: "Faltan" });
  for (const name of ["Fede", "Juli", "Ana Prueba", "Tomi"]) {
    await faltan.getByRole("button", { name }).click();
  }
  await page.getByRole("button", { name: "Confirmar resultado" }).click();
  await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();

  // La tabla: el podio con los tres primeros (el 1.º en el medio) y sus puntos.
  await page.goto(`${groupUrl}/tabla`);
  await expect(page.getByRole("heading", { name: "Tabla" })).toBeVisible();
  const podium = page.getByRole("list", { name: "Podio" }).getByRole("listitem");
  await expect(podium).toHaveText([
    /Juli3 pts · 0 %Posición 2/,
    /Fede4 pts · 100 %Posición 1/,
    /Ana Prueba2 pts · 0 %Posición 3/,
  ]);
  // Debajo, la tabla completa con partidas jugadas, ganadas, % de victorias y puntos.
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows).toHaveText([
    /#JugadorPJG%Pts/,
    /1FEFede11100\u00a0%4/,
    /2JUJuli100\u00a0%3/,
    /3APAna Prueba\(vos\)100\u00a0%2/,
    /4TOTomi100\u00a0%1/,
  ]);
  // Lu no jugó: va al pie, sin fila. Arriba, la de todos los juegos (HU-25).
  await expect(page.getByText("Todavía no jugaron: Lu.")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ver la tabla de: Todos los juegos" }),
  ).toBeVisible();

  // Otra partida, de 2: gana Lu. Por puntos, Lu (2 pts y una victoria) queda 3.ª.
  await page.goto(`${groupUrl}/partidas/nueva`);
  for (const name of ["Lu", "Tomi"]) await player(page, name).click();
  await game(page, gameName).click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();
  await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
  for (const name of ["Lu", "Tomi"]) await faltan.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Confirmar resultado" }).click();
  await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();
  await page.goto(`${groupUrl}/tabla`);
  await expect(podium).toHaveText([/^JJuli/, /^FFede/, /^LLu/]);

  // Tocando "%" se ordena por porcentaje: Lu (1 de 1) sube al 2.º, detrás de Fede
  // (también 100 %, pero con más puntos). Tocando "Pts", vuelve.
  await page.getByRole("link", { name: "Ordenar por porcentaje de victorias" }).click();
  await expect(page).toHaveURL(/\?orden=porcentaje$/);
  await expect(podium).toHaveText([/^LLu2 pts · 100 %Posición 2/, /^FFede/, /^JJuli/]);
  await expect(rows).toHaveText([
    /#JugadorPJG%Pts/,
    /1FEFede/,
    /2LULu/,
    /3JUJuli/,
    /4APAna/,
    /5TOTomi200\u00a0%2/,
  ]);
  await expect(
    page.getByRole("columnheader", { name: "Ordenar por porcentaje de victorias" }),
  ).toHaveAttribute("aria-sort", "descending");
  await page.getByRole("link", { name: "Ordenar por puntos de tabla" }).click();
  await expect(podium).toHaveText([/^JJuli/, /^FFede/, /^LLu/]);
});

test("la tabla de un juego: se elige en la hoja y cuenta solo sus partidas (HU-25)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Ana Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Lu"]);
  const firstGame = await addGame(page, testInfo);
  const secondGame = await addGame(page, testInfo);

  /** Juega una partida de ese juego, con los jugadores en el orden en que terminan. */
  async function play(gameName: string, finishOrder: string[]) {
    await page.goto(`${groupUrl}/partidas/nueva`);
    for (const name of finishOrder) await player(page, name).click();
    await game(page, gameName).click();
    await page.getByRole("button", { name: "Comenzar", exact: true }).click();
    await page.getByRole("button", { name: "Empezar a jugar" }).click();
    await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
    const faltan = page.getByRole("region", { name: "Faltan" });
    for (const name of finishOrder) await faltan.getByRole("button", { name }).click();
    await page.getByRole("button", { name: "Confirmar resultado" }).click();
    await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();
  }

  // Dos del primero (gana Tomi las dos) y una del segundo, sin Tomi (gana Lu).
  await play(firstGame, ["Tomi", "Ana Prueba"]);
  await play(firstGame, ["Tomi", "Ana Prueba"]);
  await play(secondGame, ["Lu", "Ana Prueba"]);

  // La de todos los juegos, como siempre, con el botón para elegir.
  await page.goto(`${groupUrl}/tabla`);
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows).toHaveText([/#Jugador/, /1TOTomi/, /2APAna Prueba/, /3LULu/]);
  await page.getByRole("button", { name: "Ver la tabla de: Todos los juegos" }).click();

  // La hoja: todos los juegos con el tilde y cada juego con sus partidas, el más jugado primero.
  const sheet = page.getByRole("dialog", { name: "Ver la tabla de" });
  await expect(sheet.getByRole("link")).toHaveText([
    /Todos los juegos3 partidas/,
    new RegExp(`${firstGame}2 partidas`),
    new RegExp(`${secondGame}1 partida`),
  ]);
  await expect(sheet.getByRole("link", { name: /Todos los juegos/ })).toHaveAttribute(
    "aria-current",
    "true",
  );

  // Elijo el segundo: la hoja se cierra y la tabla cuenta solo esa partida.
  await sheet.getByRole("link", { name: new RegExp(secondGame) }).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/\?juego=/);
  await expect(page.getByRole("button", { name: `Ver la tabla de: ${secondGame}` })).toBeVisible();
  await expect(page.getByText(`${secondGame} · cuenta 1 partida`)).toBeVisible();
  await expect(rows).toHaveText([
    /#Jugador/,
    /1LULu11100\u00a0%/,
    /2APAna Prueba\(vos\)100\u00a0%/,
  ]);
  await expect(page.getByText(`No jugaron ${secondGame}: Tomi.`)).toBeVisible();

  // Al ordenar por %, sigue elegido el mismo juego.
  await page.getByRole("link", { name: "Ordenar por porcentaje de victorias" }).click();
  await expect(page).toHaveURL(/orden=porcentaje/);
  await expect(page).toHaveURL(/juego=/);
  await expect(page.getByRole("button", { name: `Ver la tabla de: ${secondGame}` })).toBeVisible();

  // "Todos los juegos" vuelve a la tabla general, con el mismo orden.
  await page.getByRole("button", { name: `Ver la tabla de: ${secondGame}` }).click();
  await sheet.getByRole("link", { name: /Todos los juegos/ }).click();
  await expect(page).toHaveURL(/\/tabla\?orden=porcentaje$/);
  await expect(rows).toHaveText([/#Jugador/, /1TOTomi/, /2LULu/, /3APAna Prueba/]);

  // No se recuerda: al volver a la pestaña desde la barra de abajo, se ve la general.
  await nav(page).getByRole("link", { name: "Inicio" }).click();
  await nav(page).getByRole("link", { name: "Tabla" }).click();
  await expect(
    page.getByRole("button", { name: "Ver la tabla de: Todos los juegos" }),
  ).toBeVisible();
});

test("los PV en la tabla de un juego: el total de cada uno, y se ordena por PV (2026-12-22)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Ana Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Lu"]);
  const gameName = await addGame(page, testInfo);

  /** Juega una partida, con los jugadores en el orden en que terminan y sus PV (o sin). */
  async function play(finishOrder: string[], victoryPoints: Record<string, string> = {}) {
    await page.goto(`${groupUrl}/partidas/nueva`);
    for (const name of finishOrder) await player(page, name).click();
    await game(page, gameName).click();
    await page.getByRole("button", { name: "Comenzar", exact: true }).click();
    await page.getByRole("button", { name: "Empezar a jugar" }).click();
    await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
    const faltan = page.getByRole("region", { name: "Faltan" });
    for (const name of finishOrder) await faltan.getByRole("button", { name }).click();
    for (const [name, points] of Object.entries(victoryPoints)) {
      await page.getByRole("textbox", { name: `Puntos de victoria de ${name}` }).fill(points);
    }
    await page.getByRole("button", { name: "Confirmar resultado" }).click();
    await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();
  }

  // Tomi gana las dos; en la primera se cargan PV (Ana hace más de los que gana Tomi),
  // en la segunda no. Lu juega solo la segunda: no tiene PV.
  await play(["Tomi", "Ana Prueba"], { Tomi: "10", "Ana Prueba": "9" });
  await play(["Tomi", "Lu", "Ana Prueba"]);
  await play(["Ana Prueba", "Tomi"], { "Ana Prueba": "12", Tomi: "3" });

  // Con todos los juegos, no hay columna PV.
  await page.goto(`${groupUrl}/tabla`);
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows.first()).toHaveText(/#JugadorPJG%Pts/);

  // Con el juego elegido, "PV" entre "%" y "Pts": el total, y "–" para Lu.
  await page.getByRole("button", { name: "Ver la tabla de: Todos los juegos" }).click();
  await page
    .getByRole("dialog", { name: "Ver la tabla de" })
    .getByRole("link", { name: new RegExp(gameName) })
    .click();
  await expect(rows).toHaveText([
    /#JugadorPJG%PVPts/,
    /1TOTomi3267\u00a0%13/,
    /2APAna Prueba\(vos\)3133\u00a0%21/,
    /3LULu100\u00a0%–/,
  ]);

  // Tocando "PV" se ordena por el total, con el juego elegido; el podio también.
  await page.getByRole("link", { name: "Ordenar por puntos de victoria" }).click();
  await expect(page).toHaveURL(/orden=pv/);
  await expect(page).toHaveURL(/juego=/);
  await expect(rows.nth(1)).toHaveText(/1APAna Prueba/);
  await expect(page.getByRole("list", { name: "Podio" }).getByRole("listitem")).toHaveText([
    /^TTomi/,
    /^AAna Prueba/,
    /^LLu/,
  ]);

  // Con todos los juegos, `?orden=pv` no tiene columna: queda por puntos.
  await page.goto(`${groupUrl}/tabla?orden=pv`);
  await expect(rows.first()).toHaveText(/#JugadorPJG%Pts/);
  await expect(rows.nth(1)).toHaveText(/1TOTomi/);
});

test("cargo una partida ya jugada, de ayer, y queda finalizada en su día (HU-20)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Santi Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Juli"]);
  const gameName = await addGame(page, testInfo);

  // En el inicio y en Partidas, debajo de "Nueva partida".
  await page.goto(groupUrl);
  await expect(page.getByRole("link", { name: "Cargar una partida ya jugada" })).toBeVisible();
  await nav(page).getByRole("link", { name: "Partidas" }).click();
  await expect(page).toHaveURL(/\/partidas$/);
  await page.getByRole("link", { name: "Cargar una partida ya jugada" }).click();
  await expect(page).toHaveURL(/\/partidas\/ya-jugada$/);
  await expect(page.getByRole("heading", { name: "Partida ya jugada" })).toBeVisible();
  await expect(nav(page)).toHaveCount(0);

  // La fecha viene en "Hoy"; una del futuro no se acepta y vuelve a "Hoy".
  const today = page.getByRole("button", { name: "Hoy", exact: true });
  await expect(today).toHaveAttribute("aria-pressed", "true");
  const tomorrow = await page.evaluate(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  });
  await expect(page.locator('input[type="date"]')).toHaveAttribute("max", /^\d{4}-\d{2}-\d{2}$/);
  await page.locator('input[type="date"]').fill(tomorrow);
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Ayer", exact: true }).click();
  await expect(page.getByRole("button", { name: "Ayer", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Sin jugadores no sigue.
  await page.getByRole("button", { name: "Seguir: cargar posiciones" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Elegí quiénes juegan.");
  for (const name of ["Santi Prueba", "Tomi", "Juli"]) await player(page, name).click();
  await game(page, gameName).click();
  await page.getByRole("button", { name: "Seguir: cargar posiciones" }).click();

  // Las posiciones, como al finalizar. "Volver" encuentra armar como estaba.
  await expect(page.getByRole("heading", { name: `Resultado · ${gameName}` })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("· Competitivo");
  await page.getByRole("button", { name: "Volver" }).click();
  await expect(player(page, "Tomi")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Seguir: cargar posiciones" }).click();

  const faltan = page.getByRole("region", { name: "Faltan" });
  await faltan.getByRole("button", { name: "Tomi" }).click();
  await faltan.getByRole("button", { name: "Santi Prueba" }).click();
  await faltan.getByRole("button", { name: "Juli" }).click();
  await page.getByRole("button", { name: "Guardar partida" }).click();

  // Queda finalizada, sin duración ni horario, con los puntos de tabla.
  const finished = page.getByRole("region", { name: "Partida finalizada" });
  await expect(finished.getByRole("heading", { name: gameName })).toBeVisible();
  await expect(finished).toContainText("Cargada después: sin duración ni horario.");
  await expect(finished).not.toContainText("Duración");
  await expect(page.getByRole("region", { name: "Resultado" }).getByRole("listitem")).toHaveText([
    /1Tomi\+\d+$/,
    /2Santi Prueba\+\d+$/,
    /3Juli\+\d+$/,
  ]);

  // En el historial, en el día de ayer y sin hora.
  await page.goto(`${groupUrl}/partidas`);
  const history = page.getByRole("region", { name: "Historial" });
  // "Ayer" es el día de juego de ayer: antes de las 6 de la mañana, sigue siendo el de antes.
  const yesterday = await page.evaluate(() => {
    const date = new Date();
    date.setHours(date.getHours() - 6);
    date.setDate(date.getDate() - 1);
    return date.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
  });
  await expect(history.getByRole("button", { expanded: true })).toContainText(
    new RegExp(yesterday.replace(",", ""), "i"),
  );
  const card = history.getByRole("link", { name: new RegExp(gameName) });
  await expect(card).toContainText("Tomi, Santi Prueba y Juli");
  await expect(card).not.toContainText(/\d{1,2}:\d{2}/);
});

test("borro una partida finalizada, la deshago, la vuelvo a borrar y la recupero (HU-22)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Ana Prueba");
  const groupUrl = await groupWithGuests(page, ["Tomi", "Lu"]);
  const gameName = await addGame(page, testInfo);

  // Una partida finalizada: gana Lu, después Tomi y Ana.
  await page.goto(`${groupUrl}/partidas/nueva`);
  for (const name of ["Ana Prueba", "Tomi", "Lu"]) await player(page, name).click();
  await game(page, gameName).click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();
  await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
  const faltan = page.getByRole("region", { name: "Faltan" });
  for (const name of ["Lu", "Tomi", "Ana Prueba"])
    await faltan.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Confirmar resultado" }).click();
  await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();
  const matchUrl = page.url();

  /** Los tres puntos del detalle → "Borrar partida" → "Sí, borrar". */
  async function deleteIt() {
    await page.getByRole("button", { name: "Más opciones de la partida" }).click();
    await expect(page.getByText("¿Se cargó mal? Borrala y cargala de nuevo")).toBeVisible();
    await page.getByRole("button", { name: "Borrar partida" }).click();
    await expect(
      page.getByRole("heading", { name: `¿Borrar la partida de ${gameName}?` }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Sí, borrar" }).click();
    await expect(page).toHaveURL(/\/partidas\?borrada=/);
  }

  // Borrada: vuelve a Partidas, con el aviso y sin la partida en el historial.
  await deleteIt();
  const toast = page.getByRole("status").filter({ hasText: "Borraste la partida" });
  await expect(toast).toContainText(`Borraste la partida de ${gameName}`);
  await expect(
    page.getByRole("heading", { name: "Todavía no jugaron ninguna partida" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Partidas borradas · 1" })).toBeVisible();

  // "Deshacer": vuelve al historial y el link de las borradas se va.
  await toast.getByRole("button", { name: "Deshacer" }).click();
  await expect(toast).toBeHidden();
  await expect(page).not.toHaveURL(/borrada/);
  await expect(page.getByRole("main")).toContainText(gameName);
  await expect(page.getByRole("link", { name: /Partidas borradas/ })).toBeHidden();

  // Se borra de nuevo, y la tabla ya no la cuenta.
  await page.goto(matchUrl);
  await deleteIt();
  await page.goto(`${groupUrl}/tabla`);
  await expect(page.getByRole("heading", { name: "Todavía no hay posiciones" })).toBeVisible();

  // En "Partidas borradas": el juego, quién ganó, quién la borró y "Recuperar".
  await nav(page).getByRole("link", { name: "Partidas" }).click();
  await page.getByRole("link", { name: "Partidas borradas · 1" }).click();
  await expect(page.getByRole("heading", { name: "Partidas borradas" })).toBeVisible();
  await expect(page.getByRole("main")).toContainText(gameName);
  await expect(page.getByText(/ · ganó Lu · borrada por Ana Prueba$/)).toBeVisible();
  await page.getByRole("button", { name: `Recuperar la partida de ${gameName}` }).click();
  await expect(page.getByText("No hay partidas borradas.")).toBeVisible();

  // Vuelve a contar como antes: en el historial y en la tabla, con Lu primera.
  await nav(page).getByRole("link", { name: "Tabla" }).click();
  await expect(page.getByRole("list", { name: "Podio" }).getByRole("listitem")).toHaveText([
    /^TTomi/,
    /^LLu/,
    /^AAna Prueba/,
  ]);
});
