import { type Browser, expect, type Page, test } from "@playwright/test";
import { E2E_PASSWORD, newTestEmail, registerTestUser } from "./test-users";

/**
 * HU-07 · Gestionar administradores. Santi nombra a Tomi administrador desde la
 * hoja de su fila en Grupo, Tomi pasa a ver lo de administrador, y Santi deja
 * de serlo (con confirmación). Antes, como único administrador, no puede.
 *
 * Tomi entra al grupo con el link de "Invitar amigos" (HU-05 y HU-06), como en
 * invitaciones.spec.ts. Los datos se borran al terminar en global-teardown.ts.
 */

/** "Invitar amigos": abre la hoja y devuelve el link (sale de la etiqueta del QR). */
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

/**
 * Tomi abre el link en su navegador, crea la cuenta desde la invitación y se
 * une como "Tomi" (el grupo no tiene invitados: va directo a elegir el nombre).
 */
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
  await expect(tomi.getByRole("heading", { name: "¿Con qué nombre jugás?" })).toBeVisible();
  await tomi.getByRole("textbox", { name: "Tu nombre en el grupo" }).fill("Tomi");
  await tomi.getByRole("button", { name: "Unirme" }).click();
  await expect(tomi.getByText("¡Listo, Tomi! Ya estás en el grupo.")).toBeVisible();
  return tomi;
}

async function openMembers(page: Page, groupId: string) {
  await page.goto(`/grupos/${groupId}/integrantes`);
  await expect(page).toHaveURL(`/grupos/${groupId}/integrantes`);
  await expect(page.getByRole("heading", { name: "Jugadores" })).toBeVisible();
}

const row = (page: Page, name: string | RegExp) =>
  page.getByRole("listitem").filter({ hasText: name });

test("como administrador, nombro a otro administrador y después dejo de serlo (HU-07)", async ({
  page,
  browser,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Santi Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los del 22");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los del 22", level: 1 })).toBeVisible();
  const groupId = new URL(page.url()).pathname.split("/")[2];

  // Tomi entra con el link de "Invitar amigos" y queda como miembro.
  await openMembers(page, groupId);
  const tomi = await joinWithLink(browser, await invitationLink(page), testInfo);

  await page.reload();
  await expect(row(page, "Tomi").getByText("Miembro")).toBeVisible();
  await expect(row(page, "Santi Prueba").getByText("Administrador")).toBeVisible();

  // Soy el único administrador: no puedo dejar de serlo, y la app me dice por qué.
  await row(page, "Santi Prueba").getByRole("button").click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByRole("button", { name: "Dejar de ser administrador" })).toBeDisabled();
  await expect(sheet.getByText("Sos el único administrador.", { exact: false })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);

  // Nombro a Tomi administrador (sin confirmación).
  await row(page, "Tomi").getByRole("button").click();
  await sheet.getByRole("button", { name: "Nombrar administrador" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(row(page, "Tomi").getByText("Administrador")).toBeVisible();

  // Tomi ya ve lo de administrador: agregar jugadores.
  await openMembers(tomi, groupId);
  await expect(tomi.getByRole("button", { name: "Agregar jugador", exact: true })).toBeVisible();

  // Ahora sí puedo dejar de serlo, con confirmación.
  await row(page, "Santi Prueba").getByRole("button").click();
  await sheet.getByRole("button", { name: "Dejar de ser administrador" }).click();
  await expect(sheet.getByText("¿Dejar de ser administrador?")).toBeVisible();
  await sheet.getByRole("button", { name: "Dejar de serlo" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(row(page, "Santi Prueba").getByText("Miembro")).toBeVisible();
  // Como miembro, ya no puedo tocar las filas ni agregar jugadores.
  await expect(row(page, "Tomi").getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Agregar jugador", exact: true })).toHaveCount(0);

  // Tomi, el único administrador que queda, tampoco puede dejar de serlo.
  await tomi.reload();
  await row(tomi, "Tomi").getByRole("button").click();
  await expect(
    tomi.getByRole("dialog").getByRole("button", { name: "Dejar de ser administrador" }),
  ).toBeDisabled();
  await tomi.context().close();
});
