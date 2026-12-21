import { expect, type Page, test } from "@playwright/test";
import { registerTestUser } from "./test-users";

/**
 * HU-10 · Buscar un juego y agregarlo desde BGG (bocetos 4b y 4c).
 * HU-11 · Ver la ficha de un juego y HU-12 · Asignar la categoría de un juego.
 * HU-34 · Los juegos de mi grupo: ordenar, sacar y sumar los que ya están en CasiGano.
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

/** "Del grupo", "Ya está en CasiGano" o "En BoardGameGeek": cada parte de los resultados es una región con nombre. */
const section = (page: Page, name: string) => page.getByRole("region", { name });

test("lo que sigo escribiendo mientras BGG tarda no se borra", async ({ page }, testInfo) => {
  await goToGames(page, testInfo);
  const box = page.getByRole("searchbox", { name: "Buscar un juego" });
  const rest = uniqueName(testInfo);

  // Escribo "lento" (el BGG de mentira tarda 2,5 s) y paro un momento: sale la
  // búsqueda (espera 450 ms después de la última letra).
  await box.pressSequentially("lento");
  await page.waitForTimeout(800);
  // Sigo escribiendo mientras esa búsqueda todavía no volvió. Antes, al volver,
  // la caja se pisaba con "lento" y se perdía lo de después.
  await box.pressSequentially(rest, { delay: 80 });
  await expect(page.getByRole("region", { name: "En BoardGameGeek" })).toContainText(
    `Juego lento${rest}`,
    { timeout: 15_000 },
  );
  await expect(box).toHaveValue(`lento${rest}`);
});

test("busco un juego, lo agrego desde BGG y pasa a estar en el grupo", async ({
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

  const casigano = section(page, "Del grupo");
  const bgg = section(page, "En BoardGameGeek");
  await expect(bgg).toContainText(`Juego ${name}`);
  await expect(bgg).toContainText("2024");
  // Todavía no está en el catálogo. (El texto exacto depende de si el catálogo
  // compartido está vacío o no, y eso depende de los otros tests.)
  await expect(casigano).not.toContainText(`Juego ${name}`);

  // Al agregarlo se guardan los datos del detalle de BGG, y pasa a "Del grupo".
  await bgg.getByRole("button", { name: `Agregar Juego ${name}` }).click();
  await expect(casigano).toContainText(`Juego ${name}`);
  await expect(casigano).toContainText("2 a 5 jugadores · 45 min");
  await expect(bgg.getByRole("button", { name: `Agregar Juego ${name}` })).toHaveCount(0);

  // Queda en el grupo: sin buscar nada, también aparece.
  await page.goto(page.url().split("?")[0]);
  await expect(section(page, "Del grupo")).toContainText(`Juego ${name}`);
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
  await expect(section(page, "Del grupo")).toContainText(`Juego ${name}`);

  // Buscar "Juego …" hace fallar al BGG de mentira (503).
  await search.fill(`Juego ${name}`);
  await expect(section(page, "En BoardGameGeek")).toContainText(
    "BGG no está respondiendo. Probá de nuevo en un rato.",
  );
  await expect(page.getByRole("button", { name: "Reintentar" })).toBeVisible();
  await expect(section(page, "Del grupo")).toContainText(`Juego ${name}`);
});

test("toco un juego y veo su ficha, con la categoría que vino de BGG", async ({
  page,
}, testInfo) => {
  await goToGames(page, testInfo);
  // Con "coop" en el nombre, el BGG de mentira dice que es cooperativo.
  const name = `coop${uniqueName(testInfo)}`;

  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(name);
  await section(page, "En BoardGameGeek")
    .getByRole("button", { name: `Agregar Juego ${name}` })
    .click();
  await section(page, "Del grupo")
    .getByRole("link", { name: `Juego ${name}` })
    .click();

  // La ficha (HU-11): datos, categoría (HU-12), link a BGG y "Powered by BGG".
  // (Se busca dentro de la ficha: Next deja la grilla oculta en la página, con el mismo texto.)
  const detail = page.getByRole("region", { name: `Juego ${name}` });
  await expect(detail.getByRole("heading", { name: `Juego ${name}`, level: 2 })).toBeVisible({
    timeout: 15_000,
  });
  await expect(detail.getByText("Publicado en 2024")).toBeVisible();
  // La descripción de BGG: el primer párrafo a la vista y el resto con "Leer más".
  await expect(detail.getByText("Un juego inventado para los tests.")).toBeVisible();
  const rest = detail.getByText("El segundo párrafo, detrás de Leer más.");
  await expect(rest).toBeHidden();
  await detail.getByText("Leer más", { exact: true }).click();
  await expect(rest).toBeVisible();
  await expect(detail.getByText("2 a 5 jugadores", { exact: true })).toBeVisible();
  await expect(detail.getByText("45 min", { exact: true })).toBeVisible();
  await expect(detail.getByText("Cooperativo", { exact: true })).toBeVisible();
  // La categoría no se cambia: cada partida elige cómo se juega (HU-13).
  await expect(detail.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ver en BoardGameGeek" })).toHaveAttribute(
    "href",
    /^https:\/\/boardgamegeek\.com\/boardgame\/99\d+$/,
  );
  await expect(page.getByRole("link", { name: "Powered by BGG" })).toBeVisible();

  // "Juegos" vuelve a la grilla.
  await page.getByRole("link", { name: "Juegos", exact: true }).first().click();
  await expect(page.getByRole("searchbox", { name: "Buscar un juego" })).toBeVisible();
});

test("filtro el catálogo por categoría, también mientras busco", async ({ page }, testInfo) => {
  await goToGames(page, testInfo);
  const name = `coop${uniqueName(testInfo)}`;

  const search = page.getByRole("searchbox", { name: "Buscar un juego" });
  await search.fill(name);
  await section(page, "En BoardGameGeek")
    .getByRole("button", { name: `Agregar Juego ${name}` })
    .click();
  const casigano = section(page, "Del grupo");
  await expect(casigano).toContainText(`Juego ${name}`);

  const filter = page.getByRole("navigation", { name: "Filtrar por categoría" });
  await filter.getByRole("link", { name: "Competitivo" }).click();
  await expect(page).toHaveURL(/categoria=competitivo/);
  await expect(casigano).not.toContainText(`Juego ${name}`);

  await filter.getByRole("link", { name: "Cooperativo" }).click();
  await expect(page).toHaveURL(/categoria=cooperativo/);
  await expect(casigano).toContainText(`Juego ${name}`);
  await expect(filter.getByRole("link", { name: "Cooperativo" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  // Al borrar la búsqueda, el filtro queda.
  await search.fill("");
  await expect(page).toHaveURL(/\?categoria=cooperativo$/);
});

/** Agrega desde el BGG de mentira un juego con un nombre que no usa nadie más. */
async function addFromBgg(page: Page, testInfo: { project: { name: string } }) {
  const name = uniqueName(testInfo);
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(name);
  await section(page, "En BoardGameGeek")
    .getByRole("button", { name: `Agregar Juego ${name}` })
    .click();
  await expect(section(page, "Del grupo")).toContainText(`Juego ${name}`);
  return `Juego ${name}`;
}

/** Una fila que termina con ese nombre (antes va la foto chica o las iniciales). */
const endsWith = (name: string) => new RegExp(`${name}$`);

/** Los nombres de los juegos de "Del grupo", en el orden del grupo (el mosaico va de a dos). */
async function groupOrder(page: Page): Promise<string[]> {
  const columns = await section(page, "Del grupo")
    .locator("ul")
    .evaluateAll((lists) =>
      lists.map((list) =>
        [...list.querySelectorAll("span.line-clamp-2")].map((name) => name.textContent ?? ""),
      ),
    );
  // El mosaico tiene dos columnas que se intercalan: 1.º izquierda, 2.º derecha, 3.º izquierda…
  // (La primera lista es el filtro por categoría: no tiene juegos.)
  const [left = [], right = []] = columns.filter((names) => names.length > 0);
  return left.flatMap((name, index) => (right[index] ? [name, right[index]] : [name]));
}

test("ordeno los juegos del grupo, saco uno con el − y lo deshago (HU-34)", async ({
  page,
}, testInfo) => {
  await goToGames(page, testInfo);
  const a = await addFromBgg(page, testInfo);
  const b = await addFromBgg(page, testInfo);
  const c = await addFromBgg(page, testInfo);
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill("");

  // Un juego nuevo va primero.
  await expect.poll(() => groupOrder(page)).toEqual([c, b, a]);

  // "Ordenar": la lista con rayitas. Llevo el último arriba (con el teclado,
  // como el arrastre) y saco el del medio con el −.
  await section(page, "Del grupo").getByRole("link", { name: "Ordenar" }).click();
  await expect(page.getByRole("heading", { name: "Ordenar los juegos" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Secciones del grupo" })).toHaveCount(0);
  const list = page.getByRole("list", { name: "Juegos del grupo" });
  await expect(list.getByRole("listitem")).toHaveText([c, b, a].map(endsWith));
  const grip = list.getByRole("button", { name: `Mover ${a}` });
  await grip.focus();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await expect(list.getByRole("listitem")).toHaveText([a, c, b].map(endsWith));
  await list.getByRole("button", { name: `Sacar ${c} del grupo` }).click();
  await expect(list.getByRole("listitem")).toHaveText([a, b].map(endsWith));
  await page.getByRole("button", { name: "Listo" }).click();

  // De vuelta en Juegos: el orden nuevo y "Sacaste … · Deshacer".
  await expect(page.getByRole("status")).toContainText(`Sacaste ${c}`);
  await expect.poll(() => groupOrder(page)).toEqual([a, b]);
  await page.getByRole("status").getByRole("button", { name: "Deshacer" }).click();
  // Vuelve al lugar que tenía en la lista guardada: era el primero.
  await expect.poll(() => groupOrder(page)).toEqual([c, a, b]);

  // El orden del grupo también vale en "Nueva partida".
  const groupUrl = page.url().replace(/\/juegos.*$/, "");
  await page.goto(`${groupUrl}/partidas/nueva`);
  const games = page.getByRole("region", { name: /Juegos para|¿A qué juegan?/ });
  await expect(games.getByRole("button", { name: /Juego mesa/ })).toHaveText([
    new RegExp(c),
    new RegExp(a),
    new RegExp(b),
  ]);
});

/** El centro de la tapa de un juego en el mosaico. */
async function coverCenter(page: Page, name: string) {
  const box = await section(page, "Del grupo")
    .getByRole("listitem")
    .filter({ hasText: name })
    .boundingBox();
  if (!box) throw new Error(`No se ve ${name}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 3 };
}

/** Mantener apretada una caja y arrastrarla hasta otra, como con el dedo. */
async function longPressAndDrag(page: Page, from: string, to: string) {
  const start = await coverCenter(page, from);
  const end = await coverCenter(page, to);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.move(end.x, end.y, { steps: 12 });
  await page.mouse.up();
}

test("ordeno los juegos en el mismo mosaico, manteniendo apretado y arrastrando (HU-34, opción B)", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  // Con "reducir movimiento", las cajas no tiemblan: Playwright toca el − solo si está quieto.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await goToGames(page, testInfo);
  const a = await addFromBgg(page, testInfo);
  const b = await addFromBgg(page, testInfo);
  const c = await addFromBgg(page, testInfo);
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill("");
  await expect.poll(() => groupOrder(page)).toEqual([c, b, a]);
  const games = section(page, "Del grupo");

  // Mantengo apretado el último y lo llevo arriba de todo: las cajas tiemblan,
  // "Ordenar" pasa a ser "Cancelar" y "Listo", y se ve tal cual queda.
  await longPressAndDrag(page, a, c);
  await expect(games.getByRole("button", { name: "Listo" })).toBeVisible();
  await expect(games.getByRole("link", { name: "Ordenar" })).toHaveCount(0);
  await expect.poll(() => groupOrder(page)).toEqual([a, c, b]);

  // "Cancelar" lo deja como estaba.
  await games.getByRole("button", { name: "Cancelar" }).click();
  await expect(games.getByRole("link", { name: "Ordenar" })).toBeVisible();
  await expect.poll(() => groupOrder(page)).toEqual([c, b, a]);

  // De nuevo, y esta vez también saco uno con el −. "Listo" guarda todo junto.
  await longPressAndDrag(page, a, c);
  await expect.poll(() => groupOrder(page)).toEqual([a, c, b]);
  await games.getByRole("button", { name: `Sacar ${c} del grupo` }).click();
  await expect.poll(() => groupOrder(page)).toEqual([a, b]);
  await games.getByRole("button", { name: "Listo" }).click();

  await expect(page.getByRole("status")).toContainText(`Sacaste ${c}`);
  await expect(games.getByRole("link", { name: "Ordenar" })).toBeVisible();
  await page.reload();
  await expect.poll(() => groupOrder(page)).toEqual([a, b]);

  // Mientras no tiembla, tocar una caja abre su ficha, como siempre.
  await games.getByRole("link", { name: new RegExp(b) }).click();
  await expect(
    page.getByRole("region", { name: b }).getByRole("heading", { name: b, level: 2 }),
  ).toBeVisible({ timeout: 15_000 });
});

test("saco un juego desde su ficha y, al buscarlo, vuelve con un toque desde CasiGano (HU-34)", async ({
  page,
}, testInfo) => {
  await goToGames(page, testInfo);
  const name = await addFromBgg(page, testInfo);
  await section(page, "Del grupo").getByRole("link", { name }).click();

  await page.getByRole("button", { name: "Sacar del grupo" }).click();
  const sheet = page.getByRole("dialog", { name: `¿Sacar ${name} de los juegos del grupo?` });
  await expect(sheet).toContainText("Las partidas que jugaron quedan como están.");
  await sheet.getByRole("button", { name: "Sacar del grupo" }).click();

  // De vuelta en Juegos, ya no está en el grupo…
  await expect(page.getByRole("searchbox", { name: "Buscar un juego" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Todavía no hay juegos" })).toBeVisible();

  // …pero sigue en CasiGano: al buscarlo aparece ahí, y "Agregar" lo devuelve.
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(name.replace("Juego ", ""));
  const casigano = section(page, "Ya está en CasiGano");
  await expect(casigano).toContainText(name);
  await casigano.getByRole("button", { name: `Agregar ${name}` }).click();
  await expect(section(page, "Del grupo")).toContainText(name);
  await expect(section(page, "Ya está en CasiGano")).toHaveCount(0);
});

test("otro grupo no ve mis juegos, pero los encuentra en CasiGano (HU-34)", async ({
  page,
}, testInfo) => {
  await goToGames(page, testInfo);
  const name = await addFromBgg(page, testInfo);

  // Un segundo grupo, sin juegos.
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los del sábado");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los del sábado", level: 1 })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Secciones del grupo" })
    .getByRole("link", { name: "Juegos" })
    .click();
  await expect(page.getByRole("heading", { name: "Todavía no hay juegos" })).toBeVisible();

  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(name.replace("Juego ", ""));
  await expect(section(page, "Del grupo")).toContainText("Todavía no hay juegos en el grupo.");
  await expect(section(page, "Ya está en CasiGano")).toContainText(name);
});
