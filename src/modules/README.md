# Módulos

La app es un **monolito modular** (ver [ADR-0002](../../docs/adr/0002-arquitectura-general.md)). Cada carpeta de acá es un módulo del dominio:

| Módulo | Qué contiene |
|---|---|
| `identidad` | Usuarios, login y sesiones |
| `grupos` | Grupos, membresías, jugadores e invitaciones |
| `catalogo` | Juegos y la integración con BGG |
| `partidas` | Partidas, participaciones, equipos, registro de cambios y cálculo de puntos |
| `estadisticas` | Tablas de posiciones, juegos más jugados y perfiles (solo lectura) |

## Capas de cada módulo
- `domain/`: entidades y reglas de negocio en **TypeScript puro**. Sin base de datos, sin Next.js, sin React. Es lo que más tests unitarios lleva.
- `application/`: casos de uso, como "crear grupo" o "finalizar partida". Usan el dominio y piden lo que necesitan a la infraestructura.
- `infrastructure/`: base de datos (Prisma), servicios externos (BGG, mails) y otras piezas técnicas.
- `index.ts`: la **API pública** del módulo. Es lo único que ven los demás.
- `browser.ts` (opcional): la parte de la API pública que puede correr en el navegador, solo reglas del dominio en TypeScript puro. Existe porque `index.ts` carga código del servidor (`server-only`) y un componente de cliente no lo puede importar. Por ejemplo, la juntada se calcula en el navegador porque el día depende de la zona horaria del celular.

## Reglas
1. Desde afuera de un módulo, solo se importa `@/modules/<modulo>` (o `@/modules/<modulo>/browser`, desde un componente de cliente). ESLint marca error si alguien importa una carpeta interna, por ejemplo `@/modules/partidas/domain/...`.
2. Las pantallas (`src/app/`) no tienen lógica de negocio: muestran datos y llaman a los módulos.
3. El código va en inglés y la interfaz en español. Glosario en [acuerdos de trabajo](../../docs/03-acuerdos-de-trabajo.md).
