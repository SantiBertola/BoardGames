import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Los secretos viven en .env.local (nunca en el repo). Ver .env.example.
config({ path: ".env.local", quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // Para migraciones se usa la conexión DIRECTA a Neon (sin pooling).
  // La app, en cambio, usa DATABASE_URL_POOLED (ver src/shared/db.ts).
  // Sin la variable (por ejemplo en el CI) "prisma generate" funciona igual;
  // solo los comandos que tocan la base van a fallar, avisando que falta.
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
