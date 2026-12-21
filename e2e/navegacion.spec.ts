import { expect, type Page, test } from "@playwright/test";
import { registerTestUser } from "./test-users";

/**
 * HU-30 · Cambiar entre mis grupos, y la navegación dentro del grupo
 * (docs/bocetos/sprint-02.md): barra de arriba, barra de abajo, hoja "Tus grupos",
 * la vuelta al último grupo al abrir la app y la cuenta.
 */

async function createGroup(page: Page, name: string) {
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill(name);
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
}

const LAST_GROUP_COOKIE = "casigano-ultimo-grupo";

/**
 * Espera a que el navegador guarde el grupo como el último usado: la cookie la
 * escribe la página recién cuando termina de cargar (después de verse).
 */
async function expectLastGroup(page: Page, groupUrl: string) {
  const groupId = groupUrl.split("/grupos/")[1];
  await expect
    .poll(async () => {
      const cookies = await page.context().cookies();
      return cookies.find((cookie) => cookie.name === LAST_GROUP_COOKIE)?.value;
    })
    .toBe(groupId);
}

const sections = (page: Page) => page.getByRole("navigation", { name: "Secciones del grupo" });

test("cambio de grupo desde la hoja y quedo en la misma sección; al abrir la app vuelvo al último", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Kari Prueba");
  await createGroup(page, "Los de los jueves");
  const juevesUrl = page.url();
  await createGroup(page, "Familia");
  const familiaUrl = page.url();

  // Estoy en "Familia", en la sección Tabla, todavía sin partidas.
  await sections(page).getByRole("link", { name: "Tabla" }).click();
  await expect(page).toHaveURL(`${familiaUrl}/tabla`);
  await expect(page.getByRole("heading", { name: "Todavía no hay posiciones" })).toBeVisible();
  await expect(sections(page).getByRole("link", { name: "Tabla" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  // Tocando el nombre del grupo se abre "Tus grupos": mis dos grupos, con mi rol,
  // y el actual marcado.
  await page.getByRole("button", { name: /Familia/ }).click();
  const sheet = page.getByRole("dialog", { name: "Tus grupos" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('li[aria-current="true"]')).toContainText("Familia");
  await expect(sheet.getByRole("link", { name: /Los de los jueves/ })).toContainText(
    "Administrador",
  );
  await expect(sheet.getByRole("link", { name: "Crear otro grupo" })).toBeVisible();

  // Elijo el otro grupo: voy a su Tabla, no a su inicio.
  await sheet.getByRole("link", { name: /Los de los jueves/ }).click();
  await expect(page).toHaveURL(`${juevesUrl}/tabla`);
  await expect(page.getByRole("heading", { name: "Los de los jueves", level: 1 })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // Al abrir la app de nuevo, me lleva al último grupo que usé.
  await expectLastGroup(page, juevesUrl);
  await page.goto("/");
  await expect(page).toHaveURL(juevesUrl);

  // Si entro a "Familia" por un link, ese pasa a ser el último.
  await page.goto(`${familiaUrl}/juegos`);
  await expect(page.getByRole("heading", { name: "Familia", level: 1 })).toBeVisible();
  await expectLastGroup(page, familiaUrl);
  await page.goto("/");
  await expect(page).toHaveURL(familiaUrl);
});

test("si la cookie apunta a un grupo que no es mío, al abrir la app voy al primero de mi lista", async ({
  page,
  context,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Lola Prueba");
  await createGroup(page, "Primero");
  const firstUrl = page.url();
  await createGroup(page, "Segundo");
  await expectLastGroup(page, page.url());

  await context.addCookies([
    { name: LAST_GROUP_COOKIE, value: "uno-que-no-es-mio", domain: "localhost", path: "/" },
  ]);
  await page.goto("/");
  await expect(page).toHaveURL(firstUrl);
});

test("con un solo grupo, la hoja igual aparece y desde ahí creo otro", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Mati Prueba");
  await createGroup(page, "Único");

  await page.getByRole("button", { name: /Único/ }).click();
  const sheet = page.getByRole("dialog", { name: "Tus grupos" });
  await expect(sheet.locator('li[aria-current="true"]')).toContainText("Único");
  await sheet.getByRole("link", { name: "Crear otro grupo" }).click();
  await expect(page).toHaveURL("/grupos/nuevo");
});

test("la barra de abajo lleva a cada sección del grupo", async ({ page }, testInfo) => {
  await registerTestUser(page, testInfo, "Nico Prueba");
  await createGroup(page, "Los de los jueves");
  const groupUrl = page.url();

  for (const [label, path] of [
    ["Partidas", "/partidas"],
    ["Juegos", "/juegos"],
    ["Grupo", "/integrantes"],
    ["Inicio", ""],
  ] as const) {
    await sections(page).getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(`${groupUrl}${path}`);
    await expect(sections(page).getByRole("link", { name: label })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }
  await expect(page.getByRole("heading", { name: "Preparen la primera juntada" })).toBeVisible();
});

test('tocando mi inicial veo "Vos", mi cuenta y desde ahí cierro sesión', async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Olga Prueba");
  await createGroup(page, "Los de los jueves");

  await page.getByRole("link", { name: "Tu cuenta" }).click();
  await expect(page).toHaveURL("/cuenta");
  await expect(page.getByRole("heading", { name: "Vos" })).toBeVisible();
  await expect(page.getByText("Olga Prueba")).toBeVisible();
  // La pantalla "Vos" no tiene la barra de abajo.
  await expect(sections(page)).toHaveCount(0);

  // Mis números en el grupo del que vengo (todavía sin partidas) y mi perfil.
  const numbers = page.getByRole("region", { name: "Tus números en Los de los jueves" });
  await expect(numbers.getByText("Todavía no jugaste ninguna partida.")).toBeVisible();
  await numbers.getByRole("link", { name: "Ver todo mi perfil" }).click();
  await expect(page.getByRole("heading", { name: "Olga Prueba" })).toBeVisible();
  await expect(page.getByText("Todavía no jugó ninguna partida")).toBeVisible();

  // "Mi cuenta": mi nombre y mi email.
  await page.goto("/cuenta");
  await page.getByRole("link", { name: /Mi cuenta/ }).click();
  await expect(page).toHaveURL("/cuenta/datos");
  await expect(page.getByRole("heading", { name: "Mi cuenta" })).toBeVisible();
  // Con getByRole: Next deja "Vos" oculta en la página, también con el email.
  await expect(
    page.getByRole("definition").filter({ hasText: /@e2e\.casigano\.test$/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Volver" }).click();
  await expect(page).toHaveURL("/cuenta");

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL("/ingresar");
  await page.goto("/cuenta");
  await expect(page).toHaveURL("/ingresar");
});
