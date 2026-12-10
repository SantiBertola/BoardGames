import { expect, test } from "@playwright/test";
import { APP_NAME, APP_TAGLINE } from "@/shared/app-info";

test("la página de inicio muestra el nombre, el slogan y el crédito de BGG", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(APP_NAME);
  await expect(page.getByRole("heading", { level: 1, name: APP_NAME })).toBeVisible();

  await expect(page.getByText(APP_TAGLINE)).toBeVisible();

  const bggLink = page.getByRole("link", { name: /Powered by BGG/i });
  await expect(bggLink).toBeVisible();
  await expect(bggLink).toHaveAttribute("href", /boardgamegeek\.com/);
});
