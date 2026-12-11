import { config } from "dotenv";
import { Client } from "pg";
import { E2E_EMAIL_DOMAIN } from "./test-users";

config({ path: ".env.local", quiet: true });

/** Borra los usuarios que crearon los tests E2E (sus sesiones y cuentas se borran en cascada). */
export default async function globalTeardown() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return;
  const client = new Client({ connectionString });
  await client.connect();
  try {
    const { rowCount } = await client.query("DELETE FROM users WHERE email LIKE $1", [
      `%@${E2E_EMAIL_DOMAIN}`,
    ]);
    console.log(`[e2e] Usuarios de prueba borrados: ${rowCount}`);
  } finally {
    await client.end();
  }
}
