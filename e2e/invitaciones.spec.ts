import { type Browser, expect, type Page, test } from "@playwright/test";
import { E2E_PASSWORD, newTestEmail, registerTestUser, addGuestPlayers } from "./test-users";

/**
 * HU-05 · Invitar amigos con un link y HU-06 · Unirme a un grupo y elegir mi
 * jugador (docs/bocetos/sprint-03-invitaciones.html). El amigo usa otro
 * navegador (otro contexto), sin la sesión del administrador.
 *
 * Los campos se buscan con getByRole: Next deja ocultas en el DOM las pantallas
 * visitadas antes (ver grupos.spec.ts).
 */

/** El administrador crea un grupo, con invitados si se piden, y queda en "Grupo". */
async function groupWithGuests(page: Page, groupName: string, guests: string[]) {
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill(groupName);
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: groupName, level: 1 })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Secciones del grupo" })
    .getByRole("link", { name: "Grupo" })
    .click();
  await addGuestPlayers(page, guests);
}

/** "Invitar amigos": abre la hoja y devuelve el link (sale del QR). */
async function invitationLink(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Invitar amigos" }).click();
  const sheet = page.getByRole("dialog", { name: "Invitá a tus amigos" });
  const qr = sheet.getByRole("img", { name: /Código QR del link/ });
  await expect(qr).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Compartir link" })).toBeEnabled();
  await expect(sheet.getByText("Sirve para todos los que quieras durante 7 días")).toBeVisible();
  const label = (await qr.getAttribute("aria-label")) ?? "";
  const link = label.replace("Código QR del link ", "");
  expect(link).toMatch(/\/i\/[A-Za-z0-9]{10}$/);
  await page.keyboard.press("Escape");
  return link;
}

/** Abre el link en un navegador nuevo, sin sesión, y crea la cuenta desde la invitación. */
async function openAsNewFriend(
  browser: Browser,
  link: string,
  testInfo: { project: { name: string } },
  name: string,
): Promise<Page> {
  const friend = await (await browser.newContext()).newPage();
  await friend.goto(link);
  await friend.getByRole("button", { name: "Crear mi cuenta" }).click();
  await expect(friend).toHaveURL("/registrarme");
  await friend.getByRole("textbox", { name: "Nombre" }).fill(name);
  await friend.getByRole("textbox", { name: "Email" }).fill(newTestEmail(testInfo));
  await friend.getByRole("textbox", { name: "Contraseña" }).fill(E2E_PASSWORD);
  await friend.getByRole("button", { name: "Crear cuenta" }).click();
  // Vuelve sola a la invitación.
  await expect(friend).toHaveURL(link);
  return friend;
}

test("invito a un amigo con el link y se queda con su jugador invitado", async ({
  page,
  browser,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Santi Prueba");
  await groupWithGuests(page, "Los del martes", ["Tomi", "Lu"]);
  const link = await invitationLink(page);

  // El mismo link mientras no venza (decidido por Santi el 2026-12-16).
  expect(await invitationLink(page)).toBe(link);

  // El amigo, sin cuenta, ve quién lo invita y a qué grupo.
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(link);
  await expect(visitor.getByText("Santi Prueba te invitó a")).toBeVisible();
  await expect(visitor.getByRole("heading", { name: "Los del martes" })).toBeVisible();
  await expect(visitor.getByText("3 jugadores · 0 partidas")).toBeVisible();
  await visitor.context().close();

  const friend = await openAsNewFriend(browser, link, testInfo, "Tomás Prueba");
  await expect(
    friend.getByRole("group", { name: "¿Sos alguno de estos jugadores?" }),
  ).toBeVisible();
  // Solo los invitados: Santi ya tiene cuenta.
  await expect(friend.getByRole("radio")).toHaveCount(3);
  // "No, soy nuevo" lleva a la bienvenida, con el campo vacío y sin "Ahora no", y se puede volver.
  await friend.getByRole("radio", { name: "No, soy nuevo" }).check();
  await friend.getByRole("button", { name: "Seguir" }).click();
  await expect(friend.getByRole("heading", { name: "¡Hola, Tomás!" })).toBeVisible();
  await expect(friend.getByRole("textbox", { name: "¿Con qué nombre jugás?" })).toHaveValue("");
  await expect(friend.getByRole("button", { name: "Ahora no" })).toHaveCount(0);
  await friend.getByRole("button", { name: "Volver" }).click();

  // Elige a Tomi: la bienvenida con su nombre, que corrige, y un meeple a mano.
  await friend.getByRole("radio", { name: /Tomi/ }).check();
  await friend.getByRole("button", { name: "Soy Tomi, seguir" }).click();
  await expect(friend.getByRole("heading", { name: "¡Hola, Tomi!" })).toBeVisible();
  await expect(friend.getByText("No se puede deshacer.")).toBeVisible();
  await expect(friend.getByRole("button", { name: "Ahora no" })).toBeVisible();
  const name = friend.getByRole("textbox", { name: "¿Con qué nombre jugás?" });
  await expect(name).toHaveValue("Tomi");
  await friend
    .getByRole("region", { name: "O elegí uno" })
    .getByRole("button", { name: "El calculador" })
    .click();
  await expect(
    friend.getByRole("button", { name: "Cambiar tu foto" }).locator("img"),
  ).toHaveAttribute("src", "/avatares/calculador.svg");
  await name.fill("Tomás");
  await friend.getByRole("button", { name: "Entrar al grupo" }).click();

  // Al inicio del grupo, con el aviso.
  await expect(friend).toHaveURL(/\/grupos\/[^/?]+\?bienvenida/);
  await expect(friend.getByText("¡Listo, Tomás! Ya estás en el grupo.")).toBeVisible();

  // En "Grupo", Tomi ya no es invitado: es él, como Tomás y con su meeple. Y como es miembro, no invita.
  await friend
    .getByRole("navigation", { name: "Secciones del grupo" })
    .getByRole("link", { name: "Grupo" })
    .click();
  const tomi = friend.getByRole("listitem").filter({ hasText: "Tomás" });
  await expect(tomi.getByText("Vos")).toBeVisible();
  await expect(tomi.locator("img[src='/avatares/calculador.svg']")).toBeVisible();
  await expect(friend.getByRole("listitem").filter({ hasText: /^Tomi/ })).toHaveCount(0);
  await expect(tomi.getByText("Miembro")).toBeVisible();
  await expect(tomi.getByText("Invitado")).toHaveCount(0);
  await expect(friend.getByRole("button", { name: "Invitar amigos" })).toHaveCount(0);

  // Si vuelve a abrir el link, va directo al grupo.
  await friend.goto(link);
  await expect(friend).toHaveURL(/\/grupos\/[^/]+$/);
  await friend.context().close();
});

test("si soy nuevo y ya hay un jugador con mi nombre, elijo otro (HU-06)", async ({
  page,
  browser,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Juli Prueba");
  await groupWithGuests(page, "Sin invitados", []);
  const link = await invitationLink(page);

  // El grupo no tiene invitados: directo a la bienvenida, con el campo vacío.
  const friend = await openAsNewFriend(browser, link, testInfo, "Juli Prueba");
  await expect(friend.getByRole("heading", { name: "¡Hola, Juli!" })).toBeVisible();
  await expect(friend.getByRole("button", { name: "Volver" })).toHaveCount(0);
  const name = friend.getByRole("textbox", { name: "¿Con qué nombre jugás?" });
  await expect(name).toHaveValue("");
  await expect(friend.getByRole("button", { name: "Ahora no" })).toHaveCount(0);
  // Sin nombre no entra.
  await friend.getByRole("button", { name: "Entrar al grupo" }).click();
  await expect(friend.getByText("Poné un nombre para el jugador.")).toBeVisible();
  // Con el de la cuenta, que ya está, avisa.
  await name.fill("Juli Prueba");
  await friend.getByRole("button", { name: "Entrar al grupo" }).click();
  await expect(
    friend.getByText(
      'Ya hay un Juli Prueba en el grupo. Probá con otro, por ejemplo "Juli Prueba G.".',
    ),
  ).toBeVisible();

  await name.fill("Juli G.");
  await friend.getByRole("button", { name: "Entrar al grupo" }).click();
  await expect(friend.getByText("¡Listo, Juli G.! Ya estás en el grupo.")).toBeVisible();
  // Arriba a la derecha, las iniciales de su jugador en el grupo (Juli G.), no las de su cuenta.
  await expect(friend.getByRole("link", { name: "Tu cuenta" })).toHaveText("JG");
  await friend.context().close();
});

test("un link que no existe muestra la página de no encontrado", async ({ page }) => {
  await page.goto("/i/NoExiste12");
  await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
});
