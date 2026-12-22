import { expect, type Page, test } from "@playwright/test";
import { addGuestPlayers, registerTestUser } from "./test-users";

/**
 * El inicio nuevo (bocetos `docs/bocetos/sprint-03-inicio.*`, aprobados por Santi
 * el 2026-12-18): sin partidas, "Preparen la primera juntada" con los pasos que se
 * tachan solos; desde la primera partida de hoy, la tarjeta del campeón de la juntada.
 *
 * El reloj del navegador se fija a las 20 h de ayer: "hoy" (el día de juego corta
 * a las 6 de la mañana) no depende de la hora a la que corra el test, y "Cargar
 * una partida ya jugada" con "Hoy" nunca es una fecha del futuro para el servidor.
 */
test.describe.configure({ timeout: 120_000 });

const nav = (page: Page) => page.getByRole("navigation", { name: "Secciones del grupo" });
const steps = (page: Page) => page.getByRole("region", { name: "Preparen la primera juntada" });

/** Carga una partida ya jugada de hoy (HU-20), con los jugadores en el orden en que terminaron. */
async function recordToday(page: Page, groupUrl: string, gameName: string, order: string[]) {
  await page.goto(`${groupUrl}/partidas/ya-jugada`);
  await expect(page.getByRole("button", { name: "Hoy", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  for (const name of order) await page.getByRole("button", { name, exact: true }).click();
  await page
    .getByRole("region", { name: /Juegos para|¿A qué juegan?/ })
    .getByRole("button", { name: gameName })
    .click();
  await page.getByRole("button", { name: "Seguir: cargar posiciones" }).click();
  const faltan = page.getByRole("region", { name: "Faltan" });
  for (const name of order) await faltan.getByRole("button", { name, exact: true }).click();
  await page.getByRole("button", { name: "Guardar partida" }).click();
  await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();
}

test("sin partidas, los pasos se tachan solos; con partidas hoy, aparece el campeón de la juntada", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Santi Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("La juntada");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "La juntada", level: 1 })).toBeVisible();
  const groupUrl = page.url();

  // Recién creado: ningún paso hecho.
  await expect(steps(page)).toContainText("0 de 3 listo");
  await expect(steps(page).getByRole("link", { name: /Sumá a los jugadores/ })).toContainText(
    "1 jugador",
  );

  // Con dos jugadores más, el primer paso se tacha.
  await nav(page).getByRole("link", { name: "Grupo" }).click();
  await addGuestPlayers(page, ["Tomi", "Juli"]);
  await page.goto(groupUrl);
  await expect(steps(page)).toContainText("1 de 3 listo");
  await expect(
    steps(page).getByRole("link", { name: "Sumá a los jugadores (listo) 3 jugadores" }),
  ).toBeVisible();

  // Con el primer juego que trae el grupo, el tercero.
  const query = `inicio${testInfo.project.name}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const gameName = `Juego ${query}`;
  await steps(page)
    .getByRole("link", { name: /Agregá los juegos que juegan/ })
    .click();
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(query);
  await page
    .getByRole("region", { name: "En BoardGameGeek" })
    .getByRole("button", { name: `Agregar ${gameName}` })
    .click();
  await expect(page.getByRole("region", { name: "Del grupo" })).toContainText(gameName);
  await page.goto(groupUrl);
  await expect(steps(page)).toContainText("2 de 3 listo");
  await expect(
    steps(page).getByRole("link", { name: "Agregá los juegos que juegan (listo)" }),
  ).toBeVisible();

  // Desde acá, el reloj del navegador queda a las 20 h de ayer (ver arriba).
  const evening = new Date();
  evening.setDate(evening.getDate() - 1);
  evening.setHours(20, 0, 0, 0);
  await page.clock.setFixedTime(evening);

  // Con la primera partida de hoy ya hay campeón. Los pasos ya no están.
  await recordToday(page, groupUrl, gameName, ["Tomi", "Santi Prueba", "Juli"]);
  await page.goto(groupUrl);
  await expect(steps(page)).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Hoy" }).getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("region", { name: "Campeón de la juntada" })).toContainText(
    "1 victoria en 1 partida",
  );
  await expect(page.getByRole("region", { name: "Tabla" }).getByRole("listitem")).toHaveText([
    /^1Tomi3 pts$/,
    /^2Santi Prueba \(vos\)2 pts$/,
    /^3Juli1 pt$/,
  ]);

  // La segunda: Tomi ganó las dos y sigue siendo el campeón.
  await recordToday(page, groupUrl, gameName, ["Tomi", "Juli", "Santi Prueba"]);
  await page.goto(groupUrl);
  const champion = page.getByRole("region", { name: "Campeón de la juntada" });
  await expect(champion).toContainText("Tomi");
  await expect(champion).toContainText("2 victorias en 2 partidas");
  // Debajo, las caras de todos los demás que jugaron, con "0 de 2" (boceto 2 · A
  // de sprint-03-prueba-22).
  await expect(
    champion.getByRole("list", { name: "Los demás que jugaron" }).getByRole("listitem"),
  ).toHaveText([/Juli0 de 2/, /Santi Prueba0 de 2/]);
  await expect(page.getByRole("region", { name: "Hoy" }).getByRole("listitem")).toHaveCount(2);

  // A la 1:30 la juntada sigue: una partida cargada con "Hoy" queda en el mismo día.
  const lateNight = new Date(evening);
  lateNight.setDate(lateNight.getDate() + 1);
  lateNight.setHours(1, 30);
  await page.clock.setFixedTime(lateNight);
  await recordToday(page, groupUrl, gameName, ["Juli", "Tomi", "Santi Prueba"]);
  await page.goto(groupUrl);
  await expect(page.getByRole("region", { name: "Hoy" }).getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("region", { name: "Campeón de la juntada" })).toContainText(
    "2 victorias en 3 partidas",
  );
  await expect(
    page.getByRole("list", { name: "Los demás que jugaron" }).getByRole("listitem"),
  ).toHaveText([/Juli1 de 3/, /Santi Prueba0 de 3/]);

  // Con una partida armada, todavía se está jugando: "Va ganando la juntada".
  await page.getByRole("link", { name: "Nueva partida" }).click();
  for (const name of ["Tomi", "Juli"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await page
    .getByRole("region", { name: /Juegos para|¿A qué juegan?/ })
    .getByRole("button", { name: gameName })
    .click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "¿Quién arranca?" })).toBeVisible();
  await page.goto(groupUrl);
  await expect(page.getByRole("region", { name: "Va ganando la juntada" })).toContainText("Tomi");
});

test("un miembro sin partidas no ve los pasos que no puede hacer", async ({
  page,
  browser,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Santi Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("La juntada");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "La juntada", level: 1 })).toBeVisible();
  const groupUrl = page.url();
  await expect(steps(page).getByRole("link", { name: /Invitá a tus amigos/ })).toBeVisible();
  await expect(
    steps(page).getByRole("link", { name: /Invitá a tus amigos \(listo\)/ }),
  ).toHaveCount(0);

  // El link de "Invitar amigos" sale de la descripción del QR.
  await nav(page).getByRole("link", { name: "Grupo" }).click();
  await page.getByRole("button", { name: "Invitar amigos" }).click();
  const qr = page
    .getByRole("dialog", { name: "Invitá a tus amigos" })
    .getByRole("img", { name: /Código QR del link/ });
  const link = ((await qr.getAttribute("aria-label")) ?? "").replace("Código QR del link ", "");
  await page.keyboard.press("Escape");

  // Tomi entra con su cuenta; el grupo no tiene invitados, así que va directo a la bienvenida.
  const tomi = await (await browser.newContext()).newPage();
  await registerTestUser(tomi, testInfo, "Tomi Prueba");
  await tomi.goto(link);
  await tomi.getByRole("textbox", { name: "¿Con qué nombre jugás?" }).fill("Tomi Prueba");
  await tomi.getByRole("button", { name: "Entrar al grupo" }).click();
  await expect(tomi.getByText("¡Listo, Tomi Prueba! Ya estás en el grupo.")).toBeVisible({
    timeout: 15_000,
  });
  await expect(tomi.getByRole("heading", { name: "Todavía no hay partidas" })).toBeVisible();
  await expect(steps(tomi)).toHaveCount(0);
  await expect(tomi.getByRole("link", { name: "Nueva partida" })).toHaveCount(0);
  await expect(tomi.getByRole("link", { name: "Mirá los juegos del grupo" })).toBeVisible();
  await tomi.context().close();

  // El administrador, en cambio, ve tachado "Invitá a tus amigos".
  await page.goto(groupUrl);
  await expect(
    steps(page).getByRole("link", { name: /Invitá a tus amigos \(listo\)/ }),
  ).toBeVisible();
});
