import { defineConfig, devices } from "@playwright/test";

// En local, cada sesión puede usar su propio puerto: E2E_PORT=3217 npm run test:e2e.
const PORT = Number(process.env.E2E_PORT ?? 3000);
// El BGG de mentira (e2e/fake-bgg-server.mts) usa el puerto siguiente.
const BGG_PORT = PORT + 1;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  // Al terminar, borra los usuarios que crearon los tests (ver e2e/global-teardown.ts).
  globalTeardown: "./e2e/global-teardown.ts",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  // La app es mobile-first: probamos en un celular y en escritorio.
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: [
    {
      // El BGG de mentira: la app nunca le habla al BGG real en los tests (HU-10).
      command: "node e2e/fake-bgg-server.mts",
      url: `http://localhost:${BGG_PORT}`,
      env: { FAKE_BGG_PORT: String(BGG_PORT) },
      reuseExistingServer: !isCI,
    },
    {
      // En el CI se usa el build de producción; en local, el servidor de desarrollo.
      // Si en local la app ya está levantada, se reusa: hay que levantarla con
      // BGG_API_URL=http://localhost:<E2E_PORT + 1>/xmlapi2 (ver CLAUDE.md).
      command: isCI ? `npm run start -- --port ${PORT}` : `npm run dev -- --port ${PORT}`,
      url: `http://localhost:${PORT}`,
      env: {
        BGG_API_URL: `http://localhost:${BGG_PORT}/xmlapi2`,
        // El BGG de mentira solo pide que haya un token, cualquiera.
        BGG_API_TOKEN: "e2e-token-de-mentira",
      },
      reuseExistingServer: !isCI,
      timeout: 120_000,
    },
  ],
});
