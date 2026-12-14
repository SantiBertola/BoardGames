import { expect, type Page, test } from "@playwright/test";
import { registerTestUser } from "./test-users";

/**
 * HU-10 · Buscar un juego y agregarlo desde BGG (bocetos 4b y 4c).
 *
 * A BGG le habla el servidor de la app, no el navegador: en los tests le habla a
 * un BGG de mentira (e2e/fake-bgg-server.mts). Cada test busca un nombre único,
 * porque el catálogo es compartido entre todos los grupos (y entre los tests).
 *
 * El catálogo vacío (4a) no se prueba acá: en local la base es la misma que la de
 * producción, así que el catálogo puede no estar vacío.
 */

async function goToGames(page: Page, testInfo: { project: { name: string } }) {
  await registerTestUser(page, testInfo, "Juli Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de los jueves");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los de los jueves", level: 1 })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Secciones del grupo" })
    .getByRole("link", { name: "Juegos" })
    .click();
  await expect(page.getByRole("searchbox", { name: "Buscar un juego" })).toBeVisible();
}

/** Un nombre que no busca nadie más: el BGG de mentira devuelve "Juego <nombre>". */
const uniqueName = (testInfo: { project: { name: string } }) =>
  `mesa${testInfo.project.name}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** "En CasiGano" o "En BoardGameGeek": cada parte de los resultados es una región con nombre. */
const section = (page: Page, name: string) => page.getByRole("region", { name });

test("busco un juego, lo agrego desde BGG y pasa a estar en CasiGano", async ({
  page,
}, testInfo) => {
  await goToGames(page, testInfo);
  const name = uniqueName(testInfo);

  // "Powered by BGG" (condición de uso de la API), con link a BGG.
  await expect(page.getByRole("link", { name: "Powered by BGG" })).toHaveAttribute(
    "href",
    "https://boardgamegeek.com",
  );

  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(name);
  await expect(page).toHaveURL(new RegExp(`\\?q=${name}$`));

  const casigano = section(page, "En CasiGano");
  const bgg = section(page, "En BoardGameGeek");
  await expect(bgg).toContainText(`Juego ${name}`);
  await expect(bgg).toContainText("2024");
  // Todavía no está en el catálogo. (El texto exacto depende de si el catálogo
  // compartido está vacío o no, y eso depende de los otros tests.)
  await expect(casigano).not.toContainText(`Juego ${name}`);

  // Al agregarlo se guardan los datos del detalle de BGG, y pasa a "En CasiGano".
  await bgg.getByRole("button", { name: `Agregar Juego ${name}` }).click();
  await expect(casigano).toContainText(`Juego ${name}`);
  await expect(casigano).toContainText("2024 · 2 a 5 jugadores");
  await expect(bgg.getByRole("button", { name: `Agregar Juego ${name}` })).toHaveCount(0);

  // Queda en el catálogo: sin buscar nada, también aparece.
  await page.goto(page.url().split("?")[0]);
  await expect(section(page, "En CasiGano")).toContainText(`Juego ${name}`);
});

test("si BGG no responde, aviso discreto y los juegos de CasiGano siguen apareciendo", async ({
  page,
}, testInfo) => {
  await goToGames(page, testInfo);
  const name = uniqueName(testInfo);

  // Primero, un juego en el catálogo.
  const search = page.getByRole("searchbox", { name: "Buscar un juego" });
  await search.fill(name);
  await section(page, "En BoardGameGeek")
    .getByRole("button", { name: `Agregar Juego ${name}` })
    .click();
  await expect(section(page, "En CasiGano")).toContainText(`Juego ${name}`);

  // Buscar "Juego …" hace fallar al BGG de mentira (503).
  await search.fill(`Juego ${name}`);
  await expect(section(page, "En BoardGameGeek")).toContainText(
    "BGG no está respondiendo. Probá de nuevo en un rato.",
  );
  await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
  await expect(section(page, "En CasiGano")).toContainText(`Juego ${name}`);
});
