// Build en Vercel. Vercel corre "npm run vercel-build" en lugar de "build" si existe.
//
// En producción, primero aplica las migraciones pendientes a la base de producción
// ("prisma migrate deploy": solo aplica las que ya están en prisma/migrations, nunca
// crea nuevas). Así la base está lista antes de que el código nuevo quede publicado.
// En las previews no migra, para que una rama sin mergear nunca toque producción.
//
// Si la migración falla, el build se corta y queda publicada la versión anterior.
// Si la migración pasa y el build falla después, queda la base migrada con el código
// viejo: por eso cada migración tiene que ser compatible con el código en producción.
import { execSync } from "node:child_process";

function run(command) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit" });
}

if (process.env.VERCEL_ENV === "production") {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "Falta DATABASE_URL (conexión directa a Neon) en las variables de Production de Vercel: sin ella no se puede migrar.",
    );
  }
  run("npx prisma migrate deploy");
} else {
  console.log(`VERCEL_ENV=${process.env.VERCEL_ENV ?? "(sin definir)"}: no se migra la base.`);
}

run("npx next build");
