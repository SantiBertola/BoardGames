import { expect, type Page, test } from "@playwright/test";
import { registerTestUser, addGuestPlayers } from "./test-users";

/**
 * Anotar los dados (pedido de Santi el 2026-12-19, bocetos `sprint-03-dados`,
 * sección 4). La app no tira: anota lo que salió en la mesa.
 *
 * El juego sale del BGG de mentira con "dados" en el nombre, así tiene la
 * mecánica "Dice Rolling" y "Anotar los dados" viene prendido.
 */
test.describe.configure({ timeout: 90_000 });

const nav = (page: Page) => page.getByRole("navigation", { name: "Secciones del grupo" });
const player = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function setUp(page: Page, testInfo: { project: { name: string } }) {
  await registerTestUser(page, testInfo, "Fede Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los del Catan");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los del Catan", level: 1 })).toBeVisible();
  const groupUrl = page.url();
  await nav(page).getByRole("link", { name: "Grupo" }).click();
  await addGuestPlayers(page, ["Tomi", "Juli"]);

  const query = `dados${testInfo.project.name}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await nav(page).getByRole("link", { name: "Juegos" }).click();
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(query);
  const gameName = `Juego ${query}`;
  await page
    .getByRole("region", { name: "En BoardGameGeek" })
    .getByRole("button", { name: `Agregar ${gameName}` })
    .click();
  await expect(page.getByRole("region", { name: "En CasiGano" })).toContainText(gameName);

  await page.goto(`${groupUrl}/partidas/nueva`);
  for (const name of ["Fede Prueba", "Tomi", "Juli"]) await player(page, name).click();
  await page
    .getByRole("region", { name: /Juegos para|¿A qué juegan?/ })
    .getByRole("button", { name: gameName })
    .click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "¿Quién arranca?" })).toBeVisible();
  return { groupUrl, gameName };
}

test("con turnos, anoto lo que salió en cada turno, lo deshago y queda en el detalle", async ({
  page,
}, testInfo) => {
  const { gameName } = await setUp(page, testInfo);

  // "Anotar los dados" viene prendido (el juego usa dados), con 2 dados.
  const dice = page.getByRole("switch", { name: "Anotar los dados" });
  await expect(dice).toBeChecked();
  await expect(dice).toContainText(`${gameName} usa dados`);
  const count = page.getByRole("group", { name: "Cuántos dados" });
  await expect(count).toContainText("2");
  await count.getByRole("button", { name: "Un dado más" }).click();
  await expect(count).toContainText("3");
  await count.getByRole("button", { name: "Un dado menos" }).click();
  await expect(count).toContainText("2");
  await page.getByRole("button", { name: "Empezar a jugar" }).click();

  // En la caja del turno, "Anotar tirada" en lugar de "Pasar turno".
  const turn = page.getByRole("region", { name: "Turno" });
  await expect(turn).toContainText("Le toca a Fede Prueba");
  await expect(turn).toContainText("Todavía no anotaron tiradas.");
  await expect(turn.getByRole("button", { name: "Pasar turno" })).toHaveCount(0);

  // "¿Qué sacó Fede Prueba?": con 2 dados, del 2 al 12.
  await turn.getByRole("button", { name: "Anotar tirada" }).click();
  const sheet = page.getByRole("dialog", { name: "¿Qué sacó Fede Prueba?" });
  await expect(sheet).toContainText("Después le toca a Juli.");
  await expect(sheet.getByRole("button", { name: "2", exact: true })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "12", exact: true })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "13", exact: true })).toHaveCount(0);
  await sheet.getByRole("button", { name: "8", exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(turn).toContainText("Le toca a Juli");
  await expect(turn).toContainText("Último:8· Fede Prueba");

  // Juli no tiró: "Pasar sin anotar".
  await turn.getByRole("button", { name: "Anotar tirada" }).click();
  await page
    .getByRole("dialog", { name: "¿Qué sacó Juli?" })
    .getByRole("button", { name: "Pasar sin anotar" })
    .click();
  await expect(turn).toContainText("Le toca a Tomi");
  await expect(turn).toContainText("Último:8· Fede Prueba");

  for (const [who, total] of [
    ["Tomi", "8"],
    ["Fede Prueba", "6"],
  ]) {
    await turn.getByRole("button", { name: "Anotar tirada" }).click();
    await page
      .getByRole("dialog", { name: `¿Qué sacó ${who}?` })
      .getByRole("button", { name: total, exact: true })
      .click();
    await expect(turn).toContainText(`Último:${total}· ${who}`);
  }
  await expect(turn).toContainText("Le toca a Juli");

  // "Ver cuánto salió": las barras y "Deshacer" la última, que le devuelve el turno a Fede.
  await turn.getByRole("button", { name: "Ver cuánto salió" }).click();
  const bars = page.getByRole("dialog", { name: "Cuánto salió cada número" });
  await expect(bars).toContainText("3 tiradas · el que más salió: 8 (2 veces)");
  await expect(bars.getByRole("listitem", { name: "8: 2 veces" })).toBeVisible();
  await expect(bars.getByRole("listitem", { name: "6: 1 vez" })).toBeVisible();
  await expect(bars).toContainText("Última:6· Fede Prueba");
  await bars.getByRole("button", { name: "Deshacer" }).click();
  await expect(bars).toContainText("2 tiradas · el que más salió: 8 (2 veces)");
  await bars.getByRole("button", { name: "Cerrar" }).click();
  await expect(turn).toContainText("Le toca a Fede Prueba");
  await expect(turn).toContainText("Último:8· Tomi");

  // Al finalizar, el detalle muestra cuánto salió cada número.
  await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
  const faltan = page.getByRole("region", { name: "Faltan" });
  for (const name of ["Juli", "Fede Prueba", "Tomi"]) {
    await faltan.getByRole("button", { name }).click();
  }
  await page.getByRole("button", { name: "Confirmar resultado" }).click();
  const detail = page.getByRole("region", { name: "Dados" });
  await expect(detail).toContainText("2 tiradas");
  await expect(detail).toContainText("El que más salió: el 8, 2 veces.");
});

test("sin turnos, la caja Dados anota sin nombre, y los dados se apagan desde Cambiar el orden", async ({
  page,
}, testInfo) => {
  await setUp(page, testInfo);

  await page.getByRole("switch", { name: "Llevar los turnos" }).click();
  await page
    .getByRole("group", { name: "Cuántos dados" })
    .getByRole("button", {
      name: "Un dado menos",
    })
    .click();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();

  // La caja "Dados", sin "Pasar sin anotar". Con 1 dado, del 1 al 6.
  const box = page.getByRole("region", { name: "Dados" });
  await expect(box).toContainText("Todavía no anotaron tiradas.");
  await box.getByRole("button", { name: "Anotar tirada" }).click();
  const sheet = page.getByRole("dialog", { name: "¿Qué salió?" });
  await expect(sheet.getByRole("button", { name: "1", exact: true })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "7", exact: true })).toHaveCount(0);
  await expect(sheet.getByRole("button", { name: "Pasar sin anotar" })).toHaveCount(0);
  await sheet.getByRole("button", { name: "5", exact: true }).click();
  await expect(box).toContainText("5último");
  await box.getByRole("button", { name: "Ver cuánto salió" }).click();
  // Sin turnos, la tirada no queda a nombre de nadie.
  await expect(page.getByRole("dialog", { name: "Cuánto salió cada número" })).toContainText(
    /Última:5Deshacer/,
  );
  await page.getByRole("button", { name: "Cerrar" }).click();

  // Desde "Cambiar el orden" se apagan, y la caja desaparece.
  const matchUrl = page.url();
  await page.getByRole("button", { name: "Más opciones de la partida" }).click();
  await page.getByRole("link", { name: "Cambiar el orden" }).click();
  const dice = page.getByRole("switch", { name: "Anotar los dados" });
  await expect(dice).toBeChecked();
  await expect(page.getByRole("group", { name: "Cuántos dados" })).toContainText("1");
  await dice.click();
  await expect(dice).toContainText("Apagado: la partida no muestra dados.");
  await page.getByRole("button", { name: "Guardar el orden" }).click();
  await expect(page).toHaveURL(matchUrl);
  await expect(page.getByRole("region", { name: "Partida en curso" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Dados" })).toHaveCount(0);
});
