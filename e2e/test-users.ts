import { expect, type Page } from "@playwright/test";

/** Dominio reservado para pruebas (.test nunca existe en internet). */
export const E2E_EMAIL_DOMAIN = "e2e.casigano.test";

export const E2E_PASSWORD = "clave-de-prueba-123";

/** Un email nuevo para cada test; global-teardown.ts borra estos usuarios al terminar. */
export function newTestEmail(testInfo: { project: { name: string } }): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${testInfo.project.name}-${Date.now()}-${random}@${E2E_EMAIL_DOMAIN}`;
}

/**
 * Crea una cuenta nueva desde la pantalla "Crear cuenta", pasa por "¡Hola!" (la
 * bienvenida de la primera vez) con el mismo nombre y espera llegar al inicio.
 */
export async function registerTestUser(
  page: Page,
  testInfo: { project: { name: string } },
  name: string,
): Promise<void> {
  await page.goto("/registrarme");
  await page.getByLabel("Nombre").fill(name);
  await page.getByLabel("Email").fill(newTestEmail(testInfo));
  await page.getByLabel("Contraseña").fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await passWelcome(page, name);
}

/** "¡Hola!" de la primera vez: escribe el nombre, "Seguir" y espera el inicio. */
export async function passWelcome(page: Page, name: string): Promise<void> {
  await page.waitForURL("/bienvenida");
  await page.getByRole("textbox", { name: "¿Con qué nombre jugás?" }).fill(name);
  await page.getByRole("button", { name: "Seguir" }).click();
  await page.waitForURL("/");
}

/**
 * Agrega jugadores invitados desde Grupo: "Agregar jugador" abre una ventanita
 * que queda abierta para cargar varios seguidos; al final se cierra con Escape.
 */
export async function addGuestPlayers(page: Page, names: string[]): Promise<void> {
  await page.getByRole("button", { name: "Agregar jugador", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Agregar un jugador sin cuenta" });
  for (const name of names) {
    await dialog.getByRole("textbox", { name: "Nombre del jugador" }).fill(name);
    await dialog.getByRole("button", { name: "Agregar", exact: true }).click();
    await expect(dialog.getByText(`Listo, ${name.trim()} ya está en el grupo.`)).toBeVisible();
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
}
