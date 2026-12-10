import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * Cliente de la base de datos (PostgreSQL en Neon) para toda la app.
 *
 * Usa la conexión CON pooling (DATABASE_URL_POOLED), que es la adecuada para
 * funciones serverless como las de Vercel. Las migraciones usan la conexión
 * directa (DATABASE_URL, ver prisma.config.ts).
 *
 * En desarrollo, Next recarga los módulos seguido: guardamos una sola instancia
 * en globalThis para no abrir conexiones nuevas en cada recarga.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL_POOLED;
  if (!connectionString) {
    throw new Error("Falta DATABASE_URL_POOLED (ver .env.example).");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

export function getDb(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createClient();
  }
  return globalForPrisma.prisma;
}
