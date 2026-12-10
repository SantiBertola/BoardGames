import { expect, test } from "@playwright/test";
import { APP_NAME } from "@/shared/app-info";

test("la página de inicio muestra el nombre de la app y el crédito de BGG", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(new RegExp(APP_NAME));
  await expect(page.getByRole("heading", { level: 1, name: APP_NAME })).toBeVisible();

  const bggLink = page.getByRole("link", { name: /Powered by BGG/i });
  await expect(bggLink).toBeVisible();
  await expect(bggLink).toHaveAttribute("href", /boardgamegeek\.com/);
});
