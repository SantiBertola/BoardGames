import { type Browser, expect, type Page, test } from "@playwright/test";
import { E2E_PASSWORD, newTestEmail, registerTestUser } from "./test-users";

/**
 * "Santi está cargando los resultados…" (pedido de Santi el 2026-12-22): cuando
 * un administrador abre "Finalizar", los otros celus lo ven en la partida en
 * curso, sin el reloj ni "Pasar turno". Si vuelve sin finalizar, todo sigue como
 * estaba; si confirma, los otros pasan solos al podio.
 *
 * Tomi entra con el link de "Invitar amigos", como en administradores.spec.ts.
 */
test.describe.configure({ timeout: 120_000 });

const nav = (page: Page) => page.getByRole("navigation", { name: "Secciones del grupo" });

async function invitationLink(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Invitar amigos" }).click();
  const qr = page
    .getByRole("dialog", { name: "Invitá a tus amigos" })
    .getByRole("img", { name: /Código QR del link/ });
  await expect(qr).toBeVisible();
  const link = ((await qr.getAttribute("aria-label")) ?? "").replace("Código QR del link ", "");
  await page.keyboard.press("Escape");
  return link;
}

/** Tomi crea su cuenta desde el link y entra al grupo como "Tomi". */
async function joinWithLink(
  browser: Browser,
  link: string,
  testInfo: { project: { name: string } },
): Promise<Page> {
  const tomi = await (await browser.newContext()).newPage();
  await tomi.goto(link);
  await tomi.getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(tomi).toHaveURL("/registrarme");
  await tomi.getByRole("textbox", { name: "Nombre" }).fill("Tomi Prueba");
  await tomi.getByRole("textbox", { name: "Email" }).fill(newTestEmail(testInfo));
  await tomi.getByRole("textbox", { name: "Contraseña" }).fill(E2E_PASSWORD);
  await tomi.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(tomi).toHaveURL(link);
  await expect(tomi.getByRole("heading", { name: "¡Hola, Tomi!" })).toBeVisible();
  await tomi.getByRole("textbox", { name: "¿Con qué nombre jugás?" }).fill("Tomi");
  await tomi.getByRole("button", { name: "Entrar al grupo" }).click();
  await expect(tomi.getByText("¡Listo, Tomi! Ya estás en el grupo.")).toBeVisible();
  return tomi;
}

test("mientras Santi carga los resultados, Tomi lo ve en su celu y después ve el podio", async ({
  page,
  browser,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Santi Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los del 22");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los del 22", level: 1 })).toBeVisible();
  const groupUrl = page.url();
  await nav(page).getByRole("link", { name: "Grupo" }).click();
  const tomi = await joinWithLink(browser, await invitationLink(page), testInfo);

  // Un juego y una partida con los dos, con turnos.
  const query = `cargando${testInfo.project.name}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const gameName = `Juego ${query}`;
  await nav(page).getByRole("link", { name: "Juegos" }).click();
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(query);
  await page
    .getByRole("region", { name: "En BoardGameGeek" })
    .getByRole("button", { name: `Agregar ${gameName}` })
    .click();
  await expect(page.getByRole("region", { name: "Del grupo" })).toContainText(gameName);
  await page.goto(`${groupUrl}/partidas/nueva`);
  for (const name of ["Santi Prueba", "Tomi"]) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  await page
    .getByRole("region", { name: /Juegos para|¿A qué juegan?/ })
    .getByRole("button", { name: gameName })
    .click();
  await page.getByRole("button", { name: "Comenzar", exact: true }).click();
  await page.getByRole("button", { name: "Empezar a jugar" }).click();
  await expect(page.getByRole("region", { name: "Partida en curso" })).toBeVisible();
  const matchUrl = page.url();

  // Tomi mira la partida en curso.
  await tomi.goto(matchUrl);
  const tomiMatch = tomi.getByRole("region", { name: "Partida en curso" });
  await expect(tomiMatch.getByRole("button", { name: "Pasar turno" })).toBeVisible({
    timeout: 15_000,
  });
  const notice = tomi.getByRole("status").filter({ hasText: "cargando los resultados" });

  // Santi abre "Finalizar": Tomi lo ve solo, sin "Pasar turno".
  await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
  await expect(page.getByRole("region", { name: "Faltan" })).toBeVisible();
  await expect(notice).toContainText("Santi Prueba está cargando los resultados…");
  await expect(tomiMatch.getByRole("button", { name: "Pasar turno" })).toHaveCount(0);

  // Santi vuelve sin finalizar: Tomi puede seguir jugando.
  await page.getByRole("link", { name: gameName }).click();
  await expect(page).toHaveURL(matchUrl);
  await expect(notice).toHaveCount(0);
  await expect(tomiMatch.getByRole("button", { name: "Pasar turno" })).toBeVisible();

  // Santi finaliza: Tomi pasa solo al podio.
  await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
  await expect(notice).toBeVisible();
  const faltan = page.getByRole("region", { name: "Faltan" });
  for (const name of ["Tomi", "Santi Prueba"]) await faltan.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Confirmar resultado" }).click();
  await expect(page.getByRole("list", { name: "Podio" })).toBeVisible();
  await expect(tomi.getByRole("list", { name: "Podio" })).toBeVisible();
  await expect(tomiMatch).toHaveCount(0);
});
