import { expect, type Page, test } from "@playwright/test";
import { E2E_EMAIL_DOMAIN, passWelcome } from "./test-users";

/**
 * HU-01 · Registrarme e ingresar con email y contraseña.
 * Cada test usa un email nuevo; al terminar, global-teardown.ts borra estos usuarios.
 */

const PASSWORD = "clave-de-prueba-123";

function newEmail(testInfo: { project: { name: string } }) {
  const random = Math.random().toString(36).slice(2, 10);
  return `${testInfo.project.name}-${Date.now()}-${random}@${E2E_EMAIL_DOMAIN}`;
}

async function register(page: Page, user: { name: string; email: string; password: string }) {
  await page.goto("/registrarme");
  await page.getByLabel("Nombre").fill(user.name);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Contraseña").fill(user.password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
}

async function signIn(page: Page, user: { email: string; password: string }) {
  await page.goto("/ingresar");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Contraseña").fill(user.password);
  await page.getByRole("button", { name: "Ingresar" }).click();
}

test("me registro, quedo con la sesión iniciada, salgo y vuelvo a entrar", async ({
  page,
}, testInfo) => {
  const user = { name: "Ana Prueba", email: newEmail(testInfo), password: PASSWORD };

  await register(page, user);
  await passWelcome(page, "Ana");
  await expect(page.getByRole("heading", { name: "Armá tu grupo de juego" })).toBeVisible();

  // La sesión sobrevive a recargar la página.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Armá tu grupo de juego" })).toBeVisible();

  // "Cerrar sesión" está en mi cuenta, que se abre tocando mi inicial.
  await page.getByRole("link", { name: "Tu cuenta" }).click();
  await expect(page).toHaveURL(/\/cuenta/);
  await expect(page.getByRole("main").getByText("Ana", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL("/ingresar");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Ingresar" })).toBeVisible();

  await signIn(page, user);
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Armá tu grupo de juego" })).toBeVisible();
});

test("no puedo registrarme con un email que ya tiene cuenta", async ({
  page,
  browser,
}, testInfo) => {
  const user = { name: "Beto Prueba", email: newEmail(testInfo), password: PASSWORD };
  await register(page, user);
  await expect(page).toHaveURL("/bienvenida");

  // Otra persona (otro navegador, sin sesión) intenta usar el mismo email.
  const other = await browser.newPage();
  await register(other, { ...user, name: "Otro" });
  await expect(other.getByText("Ya existe una cuenta con ese email.")).toBeVisible();
  await expect(other).toHaveURL("/registrarme");
  await other.close();
});

test("no puedo registrarme con una contraseña de menos de 8 caracteres", async ({
  page,
}, testInfo) => {
  await register(page, { name: "Caro Prueba", email: newEmail(testInfo), password: "1234567" });

  await expect(
    page.getByText("La contraseña tiene que tener al menos 8 caracteres."),
  ).toBeVisible();
  await expect(page).toHaveURL("/registrarme");
  // Lo que ya había escrito sigue ahí.
  await expect(page.getByLabel("Nombre")).toHaveValue("Caro Prueba");
});

test("con la contraseña incorrecta veo un error que no dice cuál de los dos falló", async ({
  page,
  browser,
}, testInfo) => {
  const user = { name: "Dani Prueba", email: newEmail(testInfo), password: PASSWORD };
  const setup = await browser.newPage();
  await register(setup, user);
  await expect(setup).toHaveURL("/bienvenida");
  await setup.close();

  await signIn(page, { email: user.email, password: "otra-clave-999" });
  await expect(page.getByText("El email o la contraseña no son correctos.")).toBeVisible();

  // Con un email que no existe, el mensaje es exactamente el mismo.
  await signIn(page, { email: newEmail(testInfo), password: PASSWORD });
  await expect(page.getByText("El email o la contraseña no son correctos.")).toBeVisible();
});

test("la primera vez, elijo con qué nombre juego y mi foto, y no me lo vuelve a preguntar", async ({
  page,
}, testInfo) => {
  const user = { name: "Santino Román", email: newEmail(testInfo), password: PASSWORD };
  await register(page, user);

  // "¡Hola!" con el nombre de pila, el campo vacío y la foto opcional.
  await expect(page).toHaveURL("/bienvenida");
  await expect(page.getByRole("heading", { name: "¡Hola, Santino!" })).toBeVisible();
  const name = page.getByRole("textbox", { name: "¿Con qué nombre jugás?" });
  await expect(name).toHaveValue("");

  // Sin nombre no sigue.
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByText("Poné cómo te llamás.")).toBeVisible();
  await expect(page).toHaveURL("/bienvenida");

  // Un meeple a mano y el nombre corto.
  await page.getByRole("button", { name: "El calculador" }).click();
  await name.fill("Santi");
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Armá tu grupo de juego" })).toBeVisible();

  // Su grupo lo tiene con ese nombre.
  await page.getByRole("link", { name: "Crear un grupo" }).click();
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los del martes");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los del martes", level: 1 })).toBeVisible();
  await page.goto(`${new URL(page.url()).pathname}/integrantes`);
  await expect(page.getByRole("main").getByText("Santi", { exact: true })).toBeVisible();

  // Al volver a entrar no la ve más.
  await page.goto("/bienvenida");
  await expect(page).not.toHaveURL("/bienvenida");
});
