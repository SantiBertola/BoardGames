import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Monolito modular (ADR-0002): desde afuera, cada módulo se usa solo por su API pública.
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              // `browser` es la parte de la API pública que pueden usar los componentes de
              // cliente: TypeScript puro, sin `server-only` (ver src/modules/README.md).
              group: ["@/modules/*/*", "!@/modules/*/browser"],
              message:
                "Importá el módulo solo por su API pública: '@/modules/<modulo>' (ver docs/adr/0002-arquitectura-general.md).",
            },
          ],
        },
      ],
    },
  },
  // Prettier se encarga del formato: apaga las reglas de ESLint que chocan con él.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Cliente de Prisma generado automáticamente.
    "src/generated/**",
  ]),
]);

export default eslintConfig;
