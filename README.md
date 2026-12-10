# ¿Quién Ganó? 🎲

> *Acá no hay amigos.*

App web, pensada para el celular, para que un grupo de amigos registre sus partidas de juegos de mesa y sepa de una vez por todas **quién gana más**, en qué juego y contra quién. Gratuita y sin publicidad.

> 🚧 En desarrollo. Estado actual: Sprint 0 (definición y setup).
> 🌐 App publicada: https://board-games-three-rho.vercel.app

**Stack:** Next.js + TypeScript · PostgreSQL (Neon) + Prisma · Better Auth · Tailwind + shadcn/ui · Vercel. Datos de juegos: [BoardGameGeek](https://boardgamegeek.com).

## Documentación
| Documento | Para qué sirve |
|---|---|
| [Visión del producto](docs/00-vision.md) | Qué es la app, para quién y qué NO es |
| [Alcance del MVP](docs/01-alcance-mvp.md) | Épicas del MVP y lo que queda para después |
| [Modelo de dominio](docs/02-modelo-de-dominio.md) | Entidades, relaciones y reglas del negocio |
| [Acuerdos de trabajo](docs/03-acuerdos-de-trabajo.md) | DoR, DoD, ceremonias, convenciones de git |
| [ADRs](docs/adr/) | Decisiones de arquitectura |
| [Sprints](docs/sprints/) | Planning, review y retro de cada sprint |

## Cómo correr el proyecto
Requisitos: **Node.js 22.13 o superior** (recomendado: 26 LTS, ver `.nvmrc`).

```bash
npm install                 # instalar dependencias
cp .env.example .env.local  # y completar los valores (nunca se sube al repo)
npm run dev                 # app en http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta la app en modo desarrollo |
| `npm test` | Corre los tests unitarios (Vitest) |
| `npm run test:e2e` | Corre los tests end-to-end en celular y escritorio (Playwright). La primera vez: `npx playwright install chromium` |
| `npm run lint` | Revisa el código con ESLint |
| `npm run typecheck` | Revisa los tipos de TypeScript |
| `npm run format` | Formatea el código con Prettier |
| `npm run build` | Arma la versión de producción |

El CI (GitHub Actions) corre formato, lint, tipos, tests y build en cada Pull Request.

La estructura del código está explicada en [`src/modules/README.md`](src/modules/README.md).
