import type { Page } from "@playwright/test";

/** Dominio reservado para pruebas (.test nunca existe en internet). */
export const E2E_EMAIL_DOMAIN = "e2e.casigano.test";

export const E2E_PASSWORD = "clave-de-prueba-123";

/** Un email nuevo para cada test; global-teardown.ts borra estos usuarios al terminar. */
export function newTestEmail(testInfo: { project: { name: string } }): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${testInfo.project.name}-${Date.now()}-${random}@${E2E_EMAIL_DOMAIN}`;
}

/** Crea una cuenta nueva desde la pantalla "Crear cuenta" y espera llegar al inicio. */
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
  await page.waitForURL("/");
}
