import { expect, type Page, test } from "@playwright/test";
import { registerTestUser, addGuestPlayers } from "./test-users";

/**
 * Los campos se buscan con getByRole y no con getByLabel: Next deja en el DOM,
 * ocultas, las pantallas que visitaste antes (Activity), y getByRole las ignora.
 *
 * HU-04 · Crear un grupo (y HU-32, cambiarle el nombre; HU-08, agregar invitados;
 * HU-33, renombrarlos). El cambio de grupo y la navegación (HU-30) están en
 * navegacion.spec.ts. Los usuarios de prueba (y sus grupos) se borran al terminar
 * en global-teardown.ts.
 */

/** Crea un grupo desde "Nuevo grupo" y espera llegar a su inicio. */
async function createGroup(page: Page, name: string) {
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill(name);
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
}

/** Va a la sección "Grupo" (jugadores y ajustes) con la barra de abajo. */
async function openGroupSection(page: Page) {
  await page
    .getByRole("navigation", { name: "Secciones del grupo" })
    .getByRole("link", { name: "Grupo" })
    .click();
  await expect(page).toHaveURL(/\/grupos\/[^/]+\/integrantes$/);
  await expect(page.getByRole("heading", { name: "Jugadores" })).toBeVisible();
}

test("sin grupos, la app me invita a crear uno; lo creo y quedo como administrador con mi jugador", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Eli Prueba");

  // Todavía no estoy en ningún grupo: me invita a crear uno.
  await expect(page.getByRole("heading", { name: "Armá tu grupo de juego" })).toBeVisible();
  await expect(page.getByText("¿Tus amigos ya tienen un grupo?")).toBeVisible();
  await page.getByRole("link", { name: "Crear un grupo" }).click();
  await expect(page).toHaveURL("/grupos/nuevo");

  // Con el nombre vacío (o solo espacios), veo un error y no se crea nada.
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("   ");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByText("Poné un nombre para el grupo.")).toBeVisible();
  await expect(page).toHaveURL("/grupos/nuevo");

  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de los jueves");
  await page.getByRole("button", { name: "Crear grupo" }).click();

  // Llego al inicio del grupo, todavía sin partidas: los pasos para la primera juntada.
  await expect(page).toHaveURL(/\/grupos\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "Los de los jueves", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Preparen la primera juntada" })).toBeVisible();
  await expect(page.getByText("1 jugador", { exact: true })).toBeVisible();

  // En "Grupo" veo mi jugador, con mi rol debajo del nombre.
  await openGroupSection(page);
  const me = page.getByRole("listitem").filter({ hasText: "Eli Prueba" });
  await expect(me).toBeVisible();
  await expect(me.getByText("Vos")).toBeVisible();
  await expect(me.getByText("Administrador")).toBeVisible();

  // Al volver a abrir la app ya no me invita a crear uno: me lleva a mi grupo.
  await page.goto("/");
  await expect(page).toHaveURL(/\/grupos\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "Los de los jueves", level: 1 })).toBeVisible();
});

test('como administrador, le cambio el nombre al grupo desde la hoja "Tus grupos" (HU-32)', async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Hugo Prueba");
  await createGroup(page, "Los de los juevs");
  const groupUrl = page.url();

  // Tocando el nombre del grupo se abre la hoja; la fila del grupo actual tiene
  // "Editar", que abre una ventanita con el nombre ya escrito.
  await page.getByRole("button", { name: /Los de los juevs/ }).click();
  const sheet = page.getByRole("dialog", { name: "Tus grupos" });
  await sheet.getByRole("button", { name: "Editar el nombre del grupo" }).click();
  const editor = page.getByRole("dialog", { name: "Cambiarle el nombre al grupo" });
  const field = editor.getByRole("textbox", { name: "Nombre del grupo" });
  await expect(field).toHaveValue("Los de los juevs");
  await expect(field).toBeFocused();

  // Escape cierra la ventanita sin cambios, y la hoja sigue abierta.
  await field.fill("Otro nombre");
  await field.press("Escape");
  await expect(editor).toHaveCount(0);
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText("Los de los juevs")).toBeVisible();

  // Vacío no se puede: el error aparece debajo del campo.
  await sheet.getByRole("button", { name: "Editar el nombre del grupo" }).click();
  await expect(field).toHaveValue("Los de los juevs");
  await field.fill("");
  await editor.getByRole("button", { name: "Guardar" }).click();
  await expect(editor.getByText("Poné un nombre para el grupo.")).toBeVisible();

  // Enter guarda: el nombre nuevo aparece en la hoja y en la barra de arriba.
  await field.fill("Los de los jueves");
  await field.press("Enter");
  await expect(editor).toHaveCount(0);
  await expect(sheet.getByText("Los de los jueves")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Los de los jueves", level: 1 })).toBeVisible();
  await expect(page).toHaveURL(groupUrl);

  // La página vieja para editar ya no existe, y en "Grupo" ya no está el nombre.
  await openGroupSection(page);
  await expect(page.getByRole("button", { name: "Editar el nombre del grupo" })).toHaveCount(0);
  await page.goto(`${groupUrl}/editar`);
  await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
});

test("como administrador, agrego jugadores invitados y no puedo repetir un nombre (HU-08)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Iara Prueba");
  await createGroup(page, "Los de los jueves");
  await openGroupSection(page);

  // "Agregar jugador" abre una ventanita arriba de todo (pedido de Santi el 2026-12-17).
  await page.getByRole("button", { name: "Agregar jugador", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Agregar un jugador sin cuenta" });
  const field = dialog.getByRole("textbox", { name: "Nombre del jugador" });
  const add = dialog.getByRole("button", { name: "Agregar", exact: true });

  // Vacío no se puede.
  await add.click();
  await expect(dialog.getByText("Poné un nombre para el jugador.")).toBeVisible();

  // Lo agrego: la ventanita queda abierta y vacía, y dice a quién agregué.
  await field.fill("  Tomi ");
  await add.click();
  await expect(dialog.getByText("Listo, Tomi ya está en el grupo.")).toBeVisible();
  await expect(field).toHaveValue("");
  await expect(dialog.getByText("Poné un nombre para el jugador.")).toHaveCount(0);

  // El mismo nombre, aunque cambien las mayúsculas, no se puede repetir.
  await field.fill("tomi");
  await add.click();
  await expect(dialog.getByText("Ya hay un jugador que se llama así.")).toBeVisible();
  await expect(field).toHaveValue("tomi");

  // Tampoco el de un jugador con cuenta (el mío).
  await field.fill("Iara Prueba");
  await add.click();
  await expect(dialog.getByText("Ya hay un jugador que se llama así.")).toBeVisible();

  // Al cerrar, Tomi está en la lista como invitado, una sola vez.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  const tomi = page.getByRole("listitem").filter({ hasText: "Tomi" });
  await expect(tomi.getByText("Invitado")).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: /tomi/i })).toHaveCount(1);

  // Después de recargar, el invitado sigue ahí.
  await page.reload();
  await expect(page.getByRole("listitem").filter({ hasText: "Tomi" })).toBeVisible();
});

test("como administrador, le cambio el nombre a un invitado ahí mismo (HU-33)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Joaco Prueba");
  await createGroup(page, "Los de los jueves");
  await openGroupSection(page);

  await addGuestPlayers(page, ["Tomii", "Juli"]);

  // Yo voy primero; después, los demás por nombre.
  await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
    /Joaco Prueba/,
    /Juli/,
    /Tomii/,
  ]);

  // A mi jugador (que tiene cuenta) no se le puede cambiar el nombre desde acá.
  await expect(page.getByRole("button", { name: "Editar a Joaco Prueba" })).toHaveCount(0);

  // "Editar" abre una ventanita que dice a quién le estás cambiando el nombre.
  await page.getByRole("button", { name: "Editar a Tomii" }).click();
  const editor = page.getByRole("dialog", { name: "Cambiarle el nombre a Tomii" });
  const field = editor.getByRole("textbox", { name: "Nombre de Tomii" });
  await expect(field).toHaveValue("Tomii");
  await expect(field).toBeFocused();

  // La ✕ cierra sin cambios y el foco vuelve a "Editar".
  await field.fill("Otro");
  await editor.getByRole("button", { name: "Cerrar" }).click();
  await expect(editor).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Editar a Tomii" })).toBeFocused();

  // No puede quedar con el nombre de otro jugador: el error aparece debajo del campo.
  await page.getByRole("button", { name: "Editar a Tomii" }).click();
  await expect(field).toHaveValue("Tomii");
  await field.fill("JULI");
  await editor.getByRole("button", { name: "Guardar" }).click();
  await expect(editor.getByText("Ya hay un jugador que se llama así.")).toBeVisible();
  await expect(field).toHaveValue("JULI");

  await field.fill("Tomi");
  await editor.getByRole("button", { name: "Guardar" }).click();
  await expect(editor).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Editar a Tomi", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Editar a Tomii" })).toHaveCount(0);
  await expect(page).toHaveURL(/\/integrantes$/);
});

test("no puedo ver un grupo del que no soy miembro", async ({ page, browser }, testInfo) => {
  await registerTestUser(page, testInfo, "Fede Prueba");
  await createGroup(page, "Grupo privado");
  const groupUrl = page.url();

  // Otra persona, con su propia cuenta, abre el link del grupo.
  const context = await browser.newContext();
  const other = await context.newPage();
  await registerTestUser(other, testInfo, "Gabi Prueba");
  await other.goto(groupUrl);
  await expect(other.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
  await expect(other.getByText("Grupo privado")).toHaveCount(0);
  // Tampoco ninguna de sus secciones.
  await other.goto(`${groupUrl}/integrantes`);
  await expect(other.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
  // Y abrir la app no la lleva a ese grupo: sigue sin grupos.
  await other.goto("/");
  await expect(other.getByRole("heading", { name: "Armá tu grupo de juego" })).toBeVisible();
  await context.close();
});

test("sin sesión, crear un grupo me manda a ingresar", async ({ page }) => {
  await page.goto("/grupos/nuevo");
  await expect(page).toHaveURL("/ingresar");
});
