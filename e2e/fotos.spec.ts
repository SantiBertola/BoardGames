import { expect, type Page, test } from "@playwright/test";
import { registerTestUser } from "./test-users";

/**
 * Las fotos de perfil (docs/bocetos/sprint-03-fotos.md): en "Vos", tocar tu círculo
 * abre la hoja "Tu foto", con "Subir una foto" (y después "Acomodá tu foto"), los
 * meeples para elegir y "Volver a la inicial". La foto se ve en todo el grupo.
 */
test.describe.configure({ timeout: 90_000 });

/** Una foto de verdad (un PNG de 400 × 300 con una cara), dibujada en el navegador. */
async function fakePhoto(page: Page): Promise<Buffer> {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 300;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#3B6EA5";
    context.fillRect(0, 0, 400, 300);
    context.fillStyle = "#F2C9A5";
    context.beginPath();
    context.arc(200, 120, 60, 0, 2 * Math.PI);
    context.fill();
    return canvas.toDataURL("image/png");
  });
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

const myCircle = (page: Page) =>
  page.getByRole("button", { name: /Poner una foto|Cambiar tu foto/ });
const sheet = (page: Page) => page.getByRole("dialog", { name: "Tu foto", exact: true });

test("subir una foto, elegir un meeple y volver a la inicial", async ({ page }, testInfo) => {
  await registerTestUser(page, testInfo, "Fede Fotos");
  await page.goto("/grupos/nuevo");
  await page.getByRole("textbox", { name: "Nombre del grupo" }).fill("Los de las fotos");
  await page.getByRole("button", { name: "Crear grupo" }).click();
  await expect(page.getByRole("heading", { name: "Los de las fotos", level: 1 })).toBeVisible();
  const groupUrl = page.url();

  // Sin foto, la inicial.
  await page.getByRole("link", { name: "Tu cuenta" }).click();
  await expect(myCircle(page)).toHaveAccessibleName("Poner una foto");
  await expect(myCircle(page)).toContainText("FF");

  // Un meeple.
  await myCircle(page).click();
  await expect(sheet(page).getByRole("button", { name: "Volver a la inicial" })).toHaveCount(0);
  await sheet(page).getByRole("button", { name: "El que casi gana" }).click();
  await expect(sheet(page)).toBeHidden();
  await expect(myCircle(page).locator("img")).toHaveAttribute("src", "/avatares/casi-gana.svg");

  // Una foto: el menú del celu, "Acomodá tu foto" y "Usar esta foto".
  await myCircle(page).click();
  const chooser = page.waitForEvent("filechooser");
  await sheet(page).getByRole("button", { name: "Subir una foto" }).click();
  const fileChooser = await chooser;
  // Mientras el menú del celu está abierto, la hoja sigue ahí debajo.
  await expect(sheet(page)).toBeVisible();
  await fileChooser.setFiles({
    name: "yo.png",
    mimeType: "image/png",
    buffer: await fakePhoto(page),
  });
  const crop = page.getByRole("dialog", { name: "Acomodá tu foto" });
  await expect(crop).toBeVisible();
  await expect(sheet(page)).toBeHidden();
  await crop.getByRole("slider", { name: "Acercar" }).fill("2");
  await crop.getByRole("button", { name: "Usar esta foto" }).click();
  await expect(crop).toBeHidden();
  const photo = myCircle(page).locator("img");
  await expect(photo).toHaveAttribute("src", /^\/fotos\/[a-z0-9]+$/);

  // La sirve /fotos/<id>, ya achicada, con caché larga.
  const response = await page.request.get((await photo.getAttribute("src"))!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toMatch(/^image\/(webp|jpeg)$/);
  expect(response.headers()["cache-control"]).toContain("immutable");

  // En el grupo: arriba a la derecha y en Grupo.
  await page.goto(`${groupUrl}/integrantes`);
  await expect(page.getByRole("link", { name: "Tu cuenta" }).locator("img")).toHaveAttribute(
    "src",
    /^\/fotos\//,
  );
  await expect(page.locator("main img[src^='/fotos/']").first()).toBeVisible();

  // "Volver a la inicial".
  await page.getByRole("link", { name: "Tu cuenta" }).click();
  await myCircle(page).click();
  await sheet(page).getByRole("button", { name: "Volver a la inicial" }).click();
  await expect(sheet(page)).toBeHidden();
  await expect(myCircle(page)).toHaveAccessibleName("Poner una foto");
  await expect(myCircle(page).locator("img")).toHaveCount(0);
});
