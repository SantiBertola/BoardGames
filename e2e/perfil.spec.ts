import { expect, type Page, test } from "@playwright/test";
import { addGuestPlayers, registerTestUser } from "./test-users";

/**
 * HU-28 · Perfil de un jugador (boceto A de docs/bocetos/sprint-03-perfil.md):
 * se abre tocando un nombre en la Tabla (la fila o el podio) y desde Grupo, y
 * muestra sus números, su juego favorito y su mejor juego (desde 3 partidas).
 *
 * Arma su grupo con invitados y juegos del BGG de mentira (e2e/fake-bgg-server.mts);
 * se borran al terminar (global-teardown.ts).
 */
test.describe.configure({ timeout: 120_000 });

const nav = (page: Page) => page.getByRole("navigation", { name: "Secciones del grupo" });

async function addGame(page: Page, testInfo: { project: { name: string } }): Promise<string> {
  const query = `perfil${testInfo.project.name}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  await nav(page).getByRole("link", { name: "Juegos" }).click();
  await page.getByRole("searchbox", { name: "Buscar un juego" }).fill(query);
  const name = `Juego ${query}`;
  await page
    .getByRole("region", { name: "En BoardGameGeek" })
    .getByRole("button", { name: `Agregar ${name}` })
    .click();
  await expect(page.getByRole("region", { name: "Del grupo" })).toContainText(name);
  return name;
}

test("el perfil de un jugador, desde la Tabla y desde Grupo (HU-28)", async ({
  page,
}, testInfo) => {
  await registerTestUser(page, testInfo, "Ana Prueba");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("La juntada");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "La juntada", level: 1 })).toBeVisible();
  const groupUrl = page.url();
  await nav(page).getByRole("link", { name: "Grupo" }).click();
  await addGuestPlayers(page, ["Tomi", "Lu"]);
  const firstGame = await addGame(page, testInfo);
  const secondGame = await addGame(page, testInfo);

  /** Juega una partida de ese juego, con los jugadores en el orden en que terminan. */
  async function play(gameName: string, finishOrder: string[]) {
    await page.goto(`${groupUrl}/partidas/nueva`);
    for (const name of finishOrder) {
      await page.getByRole("button", { name, exact: true }).click();
    }
    await page
      .getByRole("region", { name: /Juegos para|¿A qué juegan?/ })
      .getByRole("button", { name: gameName })
      .click();
    await page.getByRole("button", { name: "Comenzar", exact: true }).click();
    await page.getByRole("button", { name: "Empezar a jugar" }).click();
    await page.getByRole("link", { name: "Finalizar y cargar posiciones" }).click();
    const faltan = page.getByRole("region", { name: "Faltan" });
    for (const name of finishOrder) await faltan.getByRole("button", { name }).click();
    await page.getByRole("button", { name: "Confirmar resultado" }).click();
    await expect(page.getByRole("region", { name: "Partida finalizada" })).toBeVisible();
  }

  // Tres del primer juego (Tomi gana dos, Ana una) y una del segundo (gana Ana).
  await play(firstGame, ["Tomi", "Ana Prueba"]);
  await play(firstGame, ["Tomi", "Ana Prueba"]);
  await play(firstGame, ["Ana Prueba", "Tomi"]);
  await play(secondGame, ["Ana Prueba", "Tomi"]);

  // Desde una fila de la Tabla: mis números, el favorito y el mejor juego.
  await nav(page).getByRole("link", { name: "Tabla" }).click();
  await page
    .getByRole("table")
    .getByRole("link", { name: /Ana Prueba/ })
    .click();
  await expect(page).toHaveURL(/\/tabla\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "Ana Prueba", level: 2 })).toBeVisible();
  await expect(page.getByText(/^\d\.º en la tabla$/)).toBeVisible();
  await expect(page.getByRole("definition")).toHaveText(["4", "2", "50\u00a0%", /^\d+$/]);
  const favorite = page.getByRole("region", { name: "Juego favorito" });
  await expect(favorite).toContainText(firstGame);
  await expect(favorite).toContainText("Lo jugó 3 veces");
  const best = page.getByRole("region", { name: "Mejor juego" });
  await expect(best).toContainText(firstGame);
  await expect(best).toContainText("ganó 1 de 3");

  // "Tabla" vuelve; desde el podio, el de Tomi.
  await page.getByRole("link", { name: "Tabla", exact: true }).first().click();
  await page.getByRole("list", { name: "Podio" }).getByRole("link", { name: /Tomi/ }).click();
  await expect(page.getByRole("heading", { name: "Tomi", level: 2 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Mejor juego" })).toContainText("ganó 2 de 3");

  // Desde Grupo: Lu no jugó nunca, así que no hay números ni juegos.
  await nav(page).getByRole("link", { name: "Grupo" }).click();
  await page.getByRole("link", { name: /^Lu/ }).click();
  await expect(page).toHaveURL(/\/integrantes\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "Lu", level: 2 })).toBeVisible();
  await expect(page.getByText("Todavía no jugó ninguna partida")).toBeVisible();
  await expect(page.getByRole("region", { name: "Juego favorito" })).toBeHidden();

  // "Grupo" vuelve, y en mi hoja de administrador está "Ver tu perfil".
  await page.getByRole("link", { name: "Grupo", exact: true }).first().click();
  await page.getByRole("button", { name: /Ana Prueba/ }).click();
  await page.getByRole("link", { name: "Ver tu perfil" }).click();
  await expect(page.getByRole("heading", { name: "Ana Prueba", level: 2 })).toBeVisible();
  await expect(page.getByRole("region", { name: "Juego favorito" })).toContainText(firstGame);

  // Tocando mi inicial, "Vos" es mi perfil completo en este grupo.
  await page.getByRole("link", { name: "Tu cuenta" }).click();
  await expect(page.getByRole("heading", { name: "Vos" })).toBeVisible();
  const mine = page.getByRole("region", { name: "Tu perfil en La juntada" });
  // El botón del selector dice el grupo y mi puesto; la hoja "Mis grupos" suma "Todos mis grupos".
  await expect(mine.getByRole("button", { name: "Mis grupos: La juntada" })).toContainText(
    /La juntada · \d\.º/,
  );
  await expect(mine.getByRole("definition")).toHaveText(["4", "2", "50\u00a0%", /^\d+$/]);
  await expect(mine.getByRole("region", { name: "Juego favorito" })).toContainText(
    "Lo jugaste 3 veces",
  );
  await expect(mine.getByRole("region", { name: "Mejor juego" })).toContainText("ganaste 1 de 3");

  // "Todos mis grupos": tengo un solo grupo, así que da lo mismo, sin puesto.
  await mine.getByRole("button", { name: "Mis grupos: La juntada" }).click();
  await page.getByRole("link", { name: /Todos mis grupos/ }).click();
  await expect(page).toHaveURL(/\/cuenta\?grupo=todos$/);
  const all = page.getByRole("region", { name: "Tu perfil en todos tus grupos" });
  await expect(all.getByRole("definition")).toHaveText(["4", "2", "50\u00a0%", /^\d+$/]);
  await expect(all.getByRole("button", { name: "Mis grupos: Todos mis grupos" })).not.toContainText(
    "º",
  );
});
