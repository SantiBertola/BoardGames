import { expect, test } from "@playwright/test";
import { registerTestUser } from "./test-users";

/**
 * Los campos se buscan con getByRole y no con getByLabel: Next deja en el DOM,
 * ocultas, las pantallas que visitaste antes (Activity), y getByRole las ignora.
 *
 * HU-04 · Crear un grupo (y HU-32, cambiarle el nombre; HU-08, agregar invitados; HU-33, renombrarlos).
 * Los usuarios de prueba (y sus grupos) se borran al terminar en global-teardown.ts.
 */

test("sin grupos, la app me invita a crear uno; lo creo y quedo como administrador con mi jugador", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Eli Prueba");

  // Todavía no estoy en ningún grupo: me invita a crear uno o a unirme con un link.
  await expect(page.getByRole("heading", { name: "Armá tu grupo de juego" })).toBeVisible();
  await expect(page.getByText("¿Te pasaron un link?")).toBeVisible();
  await page.getByRole("link", { name: "Crear un grupo" }).click();
  await expect(page).toHaveURL("/grupos/nuevo");

  // Con el nombre vacío (o solo espacios), veo un error y no se crea nada.
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("   ");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByText("Poné un nombre para el grupo.")).toBeVisible();
  await expect(page).toHaveURL("/grupos/nuevo");

  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de los jueves");
  await page.getByRole("button", { name: "Crear grupo" }).click();

  // Llego a la página del grupo: soy administrador y tengo mi jugador.
  await expect(page).toHaveURL(/\/grupos\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "Los de los jueves" })).toBeVisible();
  await expect(page.getByText("Sos administrador de este grupo.")).toBeVisible();
  const me = page.getByRole("listitem").filter({ hasText: "Eli Prueba" });
  await expect(me).toBeVisible();
  await expect(me.getByText("Vos")).toBeVisible();

  // En el inicio ya no me invita a crear uno: aparece en mis grupos.
  await page.getByRole("link", { name: "Volver" }).click();
  await expect(page.getByRole("heading", { name: "Tus grupos" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Los de los jueves/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Armá tu grupo de juego" })).toHaveCount(0);
});

test("como administrador, le cambio el nombre al grupo (HU-32)", async ({ page }, testInfo) => {
  await registerTestUser(page, testInfo, "Hugo Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de los juevs");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los de los juevs" })).toBeVisible();

  await page.getByRole("link", { name: "Cambiar nombre" }).click();
  await expect(page.getByRole("textbox", { name: "Nombre del grupo" })).toHaveValue(
    "Los de los juevs",
  );

  // Vacío no se puede.
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Poné un nombre para el grupo.")).toBeVisible();

  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de los jueves");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("heading", { name: "Los de los jueves" })).toBeVisible();
  await expect(page).toHaveURL(/\/grupos\/[^/]+$/);
});

test("como administrador, agrego jugadores invitados y no puedo repetir un nombre (HU-08)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Iara Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de los jueves");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los de los jueves" })).toBeVisible();

  const field = page.getByRole("textbox", { name: "Agregar jugador sin cuenta" });
  const add = page.getByRole("button", { name: "Agregar" });

  // Vacío no se puede.
  await add.click();
  await expect(page.getByText("Poné un nombre para el jugador.")).toBeVisible();

  // Lo agrego: aparece en la lista como invitado y el campo queda vacío.
  await field.fill("  Tomi ");
  await add.click();
  const tomi = page.getByRole("listitem").filter({ hasText: "Tomi" });
  await expect(tomi.getByText("Invitado")).toBeVisible();
  await expect(field).toHaveValue("");
  await expect(page.getByText("Poné un nombre para el jugador.")).toHaveCount(0);

  // El mismo nombre, aunque cambien las mayúsculas, no se puede repetir.
  await field.fill("tomi");
  await add.click();
  await expect(page.getByText("Ya hay un jugador que se llama así.")).toBeVisible();
  await expect(field).toHaveValue("tomi");
  await expect(page.getByRole("listitem").filter({ hasText: /tomi/i })).toHaveCount(1);

  // Tampoco el de un jugador con cuenta (el mío).
  await field.fill("Iara Prueba");
  await add.click();
  await expect(page.getByText("Ya hay un jugador que se llama así.")).toBeVisible();

  // Después de recargar, el invitado sigue ahí.
  await page.reload();
  await expect(page.getByRole("listitem").filter({ hasText: "Tomi" })).toBeVisible();
});

test("como administrador, le cambio el nombre a un invitado (HU-33)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Joaco Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de los jueves");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los de los jueves" })).toBeVisible();

  for (const name of ["Tomii", "Juli"]) {
    await page.getByRole("textbox", { name: "Agregar jugador sin cuenta" }).fill(name);
    await page.getByRole("button", { name: "Agregar" }).click();
    await expect(page.getByRole("listitem").filter({ hasText: name })).toBeVisible();
  }

  // A mi jugador (que tiene cuenta) no se le puede cambiar el nombre desde acá.
  await expect(page.getByRole("link", { name: "Editar a Joaco Prueba" })).toHaveCount(0);

  await page.getByRole("link", { name: "Editar a Tomii" }).click();
  const field = page.getByRole("textbox", { name: "Nombre del jugador" });
  await expect(field).toHaveValue("Tomii");

  // No puede quedar con el nombre de otro jugador.
  await field.fill("JULI");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Ya hay un jugador que se llama así.")).toBeVisible();

  await field.fill("Tomi");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page).toHaveURL(/\/grupos\/[^/]+$/);
  await expect(page.getByRole("link", { name: "Editar a Tomi" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Editar a Tomii" })).toHaveCount(0);
});

test("no puedo ver un grupo del que no soy miembro", async ({ page, browser }, testInfo) => {
  await registerTestUser(page, testInfo, "Fede Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Grupo privado");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Grupo privado" })).toBeVisible();
  const groupUrl = page.url();

  // Otra persona, con su propia cuenta, abre el link del grupo.
  const context = await browser.newContext();
  const other = await context.newPage();
  await registerTestUser(other, testInfo, "Gabi Prueba");
  await other.goto(groupUrl);
  await expect(other.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
  await expect(other.getByText("Grupo privado")).toHaveCount(0);
  // Tampoco la pantalla para cambiarle el nombre.
  await other.goto(`${groupUrl}/editar`);
  await expect(other.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
  await context.close();
});

test("sin sesión, crear un grupo me manda a ingresar", async ({ page }) => {
  await page.goto("/grupos/nuevo");
  await expect(page).toHaveURL("/ingresar");
});
