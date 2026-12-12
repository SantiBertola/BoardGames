import { config } from "dotenv";
import { Client } from "pg";
import { E2E_EMAIL_DOMAIN } from "./test-users";

config({ path: ".env.local", quiet: true });

/**
 * Borra lo que crearon los tests E2E: primero los grupos de los usuarios de prueba
 * (sus membresías y jugadores se borran en cascada) y después los usuarios (sus
 * sesiones y cuentas, también en cascada). Va en ese orden porque la base no deja
 * borrar a un usuario que creó un grupo.
 */
export default async function globalTeardown() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return;
  const client = new Client({ connectionString });
  await client.connect();
  try {
    const groups = await client.query(
      `DELETE FROM groups WHERE "createdById" IN (SELECT id FROM users WHERE email LIKE $1)`,
      [`%@${E2E_EMAIL_DOMAIN}`],
    );
    console.log(`[e2e] Grupos de prueba borrados: ${groups.rowCount}`);
    const { rowCount } = await client.query("DELETE FROM users WHERE email LIKE $1", [
      `%@${E2E_EMAIL_DOMAIN}`,
    ]);
    console.log(`[e2e] Usuarios de prueba borrados: ${rowCount}`);
  } finally {
    await client.end();
  }
}
