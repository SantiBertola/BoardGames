import { expect, type Page, test } from "@playwright/test";
import { config } from "dotenv";
import { Client } from "pg";
import { E2E_PASSWORD, newTestEmail, registerTestUser } from "./test-users";

config({ path: ".env.local", quiet: true });

/**
 * HU-07 · Gestionar administradores. Santi nombra a Tomi administrador desde la
 * hoja de su fila en Grupo, Tomi pasa a ver lo de administrador, y Santi deja
 * de serlo (con confirmación). Antes, como único administrador, no puede.
 *
 * Tomi se suma al grupo directo en la base: en `main` todavía no están las
 * invitaciones (HU-05 y HU-06, PR #83). Los datos se borran al terminar en
 * global-teardown.ts (el grupo, con sus membresías y jugadores, en cascada).
 */

/** Crea una cuenta con un email conocido (para encontrarla en la base). */
async function register(page: Page, name: string, email: string) {
  await page.goto("/registrarme");
  await page.getByLabel("Nombre").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await page.waitForURL("/");
}

/** Suma a la cuenta con ese email al grupo como miembro, con su jugador. */
async function joinAsMember(groupId: string, email: string, playerName: string) {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<{ id: string }>("SELECT id FROM users WHERE email = $1", [
      email,
    ]);
    const userId = rows[0].id;
    const id = () => `e2e${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
    await client.query(
      `INSERT INTO memberships (id, role, "userId", "groupId") VALUES ($1, 'MEMBER', $2, $3)`,
      [id(), userId, groupId],
    );
    await client.query(
      `INSERT INTO players (id, name, "groupId", "userId") VALUES ($1, $2, $3, $4)`,
      [id(), playerName, groupId, userId],
    );
  } finally {
    await client.end();
  }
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

  // Tomi tiene cuenta y está en el grupo como miembro.
  const context = await browser.newContext();
  const tomi = await context.newPage();
  const tomiEmail = newTestEmail(testInfo);
  await register(tomi, "Tomi Prueba", tomiEmail);
  await joinAsMember(groupId, tomiEmail, "Tomi");

  await openMembers(page, groupId);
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
  await context.close();
});
