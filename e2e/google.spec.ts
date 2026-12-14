import { expect, type Page, test } from "@playwright/test";

/**
 * HU-02 · Ingresar y registrarme con Google.
 *
 * El login real con Google no se puede automatizar (y no hay que intentarlo).
 * Lo que sí probamos: que el botón está, que manda a Google con los datos
 * correctos y que la vuelta con error se ve bien. A Google no se llega nunca:
 * el pedido se intercepta y se responde con una página de mentira.
 */

async function goToGoogleFrom(page: Page, path: "/ingresar" | "/registrarme") {
  let googleUrl: URL | undefined;
  await page.route("https://accounts.google.com/**", async (route) => {
    googleUrl = new URL(route.request().url());
    await route.fulfill({ contentType: "text/html", body: "<p>Google (simulado)</p>" });
  });

  await page.goto(path);
  // getByRole y no getByText: el bloque de Google está en un <Suspense> y, en el
  // instante en que llega la versión final, hay dos copias en la página (una
  // oculta). getByRole ignora lo oculto; getByText las contaba a las dos.
  await expect(page.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar con Google" }).click();
  await expect(page.getByText("Google (simulado)")).toBeVisible();
  return googleUrl!;
}

for (const path of ["/ingresar", "/registrarme"] as const) {
  test(`en ${path}, "Continuar con Google" lleva a Google`, async ({ page, baseURL }) => {
    const url = await goToGoogleFrom(page, path);

    expect(url.pathname).toContain("/o/oauth2");
    expect(url.searchParams.get("client_id")).toBeTruthy();
    expect(url.searchParams.get("response_type")).toBe("code");
    // Google vuelve a nuestra app, al endpoint de Better Auth.
    expect(url.searchParams.get("redirect_uri")).toBe(`${baseURL}/api/auth/callback/google`);
    expect(url.searchParams.get("scope")).toContain("email");
    // "state" protege contra que alguien nos haga volver con un login ajeno.
    expect(url.searchParams.get("state")).toBeTruthy();
  });
}

test("si cancelo en Google, vuelvo a Ingresar sin ningún error", async ({ page }) => {
  // Así vuelve Better Auth cuando la persona aprieta "Cancelar" en Google.
  await page.goto("/ingresar?error=access_denied");
  await expect(page.getByRole("heading", { name: "Ingresar" })).toBeVisible();
  // Esperamos a que llegue todo (el error se lee aparte, dentro de <Suspense>).
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
});

test("si ya tengo cuenta con contraseña, me dice que ingrese con ella", async ({ page }) => {
  await page.goto("/ingresar?error=account_not_linked");
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Ya tenés una cuenta con ese email. Ingresá con tu email y contraseña.",
  );
});
