# ADR-0001: Stack tecnológico

- **Estado:** Aceptado
- **Fecha:** 2026-12-01

## Contexto
- Desarrolla **una sola persona**, con conocimientos de Java y C de la facultad, que quiere aprender React/Next.js y armar un buen proyecto de portfolio.
- El tiempo es limitado: hay que llegar rápido a un MVP usable.
- La app es **web mobile-first e instalable (PWA)**.
- El login es con **Google o con email y contraseña**.
- Los juegos vienen de la **API de BGG**. Esa API pide un token de aplicación que **no puede quedar expuesto en el navegador**, así que hace falta un backend que haga de intermediario.
- El hosting tiene que ser **gratuito** al principio.
- A futuro va a hacer falta **tiempo real** (varios celulares cargando tiradas de dados a la vez).

## Alternativas consideradas

### Opción A: Next.js full-stack (TypeScript en front y back)
- ✅ Un solo lenguaje, un solo proyecto y un solo deploy.
- ✅ Es la forma más rápida de llegar al MVP siendo una sola persona.
- ✅ Hosting gratuito muy simple (Vercel) y mucho material para aprender.
- ✅ El backend (llamadas a BGG, base de datos, auth) vive en el servidor de Next.js, así que el token de BGG queda protegido.
- ❌ No se practica Java.
- ❌ El backend de Next.js corre como "funciones serverless": no sirve para mantener conexiones de tiempo real abiertas. Cuando llegue esa feature, habrá que sumar un servicio aparte.

### Opción B: Front en Next.js + back en Java con Spring Boot (API REST)
- ✅ Se aprovecha y profundiza lo visto en la facultad. Spring Boot es muy pedido en el mercado.
- ✅ La separación front/back obliga a diseñar bien la API.
- ✅ Spring maneja WebSockets sin problema, así que el tiempo real sale "de fábrica".
- ❌ Son dos lenguajes, dos proyectos y dos deploys: más lento para una sola persona.
- ❌ El hosting gratuito para Java es limitado: poca memoria y servidores que se "duermen" y tardan en despertar.
- ❌ Hay que mantener sincronizados los tipos de datos entre front y back.

## Decisión
**Opción A: Next.js full-stack.** Prioriza llegar rápido a un MVP que el grupo use de verdad. El modelo de dominio y la arquitectura modular (ADR-0002) no dependen del lenguaje: si más adelante hace falta un backend aparte (por ejemplo, para el tiempo real), se puede sumar sin tirar nada.

| Capa | Tecnología | Motivo |
|---|---|---|
| Lenguaje | TypeScript | Un solo lenguaje en todo el proyecto, con tipos que evitan errores |
| Frontend | Next.js (App Router) + React | Lo que se quiere aprender; soporta PWA |
| Estilos y componentes | Tailwind CSS + shadcn/ui | Componentes listos y fáciles de adaptar al celular |
| Backend | Server Actions y Route Handlers de Next.js | El mismo proyecto; protege el token de BGG |
| Acceso a datos | Prisma (ORM) | El más usado con Next.js; migraciones incluidas (ver ADR-0003) |
| Autenticación | Better Auth | Ver ADR-0004 |
| Testing | Vitest (unitarios) + Playwright (de punta a punta) | Estándar actual del ecosistema |
| Hosting / deploy | Vercel (plan gratuito) | Deploy automático desde GitHub |

## Consecuencias
- ✅ Un solo repositorio y un solo deploy; el CI es simple.
- ⚠️ El plan gratuito de Vercel es para uso personal y no comercial. Coincide con la licencia gratuita de BGG, que también es solo no comercial.
- ⚠️ Para el **tiempo real** (épica futura) habrá que elegir un servicio aparte, por ejemplo Pusher, Ably o Supabase Realtime. Se decide en un ADR nuevo cuando llegue esa épica.
- ⚠️ Hay que aprender TypeScript y React. Es parte del objetivo del proyecto, pero conviene tenerlo en cuenta al estimar los primeros sprints.
