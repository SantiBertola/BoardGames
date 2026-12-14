# Sprint 1

- **Fechas:** 2026-12-11 – 2026-12-20 (excepción: 10 días, ver acuerdos de trabajo). **Se cerró antes, el 2026-12-11**, con todo lo planificado hecho (decisión de Santi, para arrancar el Sprint 2 en la próxima sesión).
- **Objetivo:** **poder entrar a CasiGano y crear nuestro grupo.**
- **Disponibilidad:** baja. Finales el lunes 14 y el viernes 18, y el fin de semana del 12 y 13 es de estudio. Los días con más tiempo son el lunes 14 (después del final), el martes 15 y el miércoles 16.

## Historias

### Comprometidas
| Historia | Puntos | Issue |
|---|---|---|
| HU-01 · Registrarme e ingresar con email y contraseña | 3 | [#3](https://github.com/SantiBertola/BoardGames/issues/3) |
| HU-02 · Ingresar con Google | 2 | [#4](https://github.com/SantiBertola/BoardGames/issues/4) |
| HU-04 · Crear un grupo | 2 | [#6](https://github.com/SantiBertola/BoardGames/issues/6) |
| **Total comprometido** | **7** | |

### Agregada durante el sprint
| Historia | Puntos | Issue |
|---|---|---|
| HU-32 · Cambiarle el nombre a un grupo | 1 | Va en el mismo PR que la HU-04 |

Salió al probar la HU-04 (2026-12-11). Es chica, así que Santi decidió hacerla ya.

| Historia | Puntos | Issue |
|---|---|---|
| HU-33 · Cambiarle el nombre a un jugador invitado | 1 | [#56](https://github.com/SantiBertola/BoardGames/issues/56), en el mismo PR que la HU-08 |

Salió al probar la HU-08 (2026-12-11), por la misma razón.

### Si sobra tiempo
| Historia | Puntos | Issue |
|---|---|---|
| HU-08 · Agregar jugadores invitados | 2 | [#10](https://github.com/SantiBertola/BoardGames/issues/10) |

Queda afuera **HU-05** (invitar con un link), que estaba como opcional en la propuesta del backlog. Es el primer sprint y todavía no conocemos la velocidad: es mejor comprometer poco y cumplirlo.

## Plan técnico
Orden sugerido, de a una historia por vez (máximo 1 o 2 en progreso):
1. **HU-01:** instalar Better Auth con el adaptador de Prisma; crear las tablas de usuario, sesión y cuenta en Neon (primera migración); pantallas `/ingresar` y `/registrarme` según los bocetos; cerrar sesión; tests unitarios y E2E.
2. **HU-02:** sumar Google como proveedor en Better Auth (las claves ya están en `.env.local` y en Vercel) y el botón "Continuar con Google" en las dos pantallas. Vinculación automática si el email ya tiene cuenta.
3. **HU-04:** primer modelo del módulo `grupos` (Grupo, Membresía y Jugador); pantalla "Sin grupo todavía" y `/grupos/nuevo`.
4. **HU-08** (si sobra tiempo): lista de jugadores del grupo con alta de invitados.

## Acciones de la retro del Sprint 0
- [x] Claude explica cada pieza de código que crea: qué hace, por qué así y cómo probarla. En cada PR, una sección "Qué aprendemos acá".
- [x] Confirmar antes de cerrar: si una decisión no está explícitamente cerrada, se marca como provisoria. (Ejemplo: la regla de nombres repetidos de la HU-08 quedó provisoria hasta que Santi la decidió.)

## Para el Sprint 2
- **Primero, el diseño (decidido por Santi el 2026-12-11).** La planning del Sprint 2 arranca con una tarea de diseño con tiempo de verdad: el inicio con la sesión iniciada, el inicio de cada grupo, cómo se navega dentro del grupo, dónde va la cuenta y cómo se cambia de grupo (HU-30). Salen los bocetos en `docs/bocetos/sprint-02.*`, aprobados por Santi, antes de las historias de partidas.
- Hasta entonces, las pantallas del grupo y del inicio con sesión son **provisorias**: lo justo para cumplir cada historia.

## Riesgos
- **Poco tiempo por los finales:** si se complica, HU-04 pasa al Sprint 2 y el objetivo se reduce a "poder entrar a CasiGano".
- **Primera vez con Better Auth y Next 16:** hay que leer la documentación antes de programar (ver `AGENTS.md`).

## Review
**Objetivo cumplido**, y además se hizo lo que era "si sobra tiempo". Todo quedó en producción (https://casi-gano.vercel.app).

| Historia | Puntos | PR |
|---|---|---|
| HU-01 · Registrarme e ingresar con email y contraseña | 3 | #43 |
| HU-02 · Ingresar con Google | 2 | #48 |
| HU-04 · Crear un grupo | 2 | #53 |
| HU-32 · Cambiarle el nombre a un grupo (agregada) | 1 | #53 |
| HU-08 · Agregar jugadores invitados (si sobraba tiempo) | 2 | #55 |
| HU-33 · Cambiarle el nombre a un jugador invitado (agregada) | 1 | #55 |
| **Total** | **11** (7 comprometidos) | |

- **Extras que no eran historias:** identidad visual (ícono, colores, tipografía y wordmark, PRs #44 a #46) y ADR-0005 (vincular cuentas de Google y de email).
- **Decisiones de producto que salieron en el camino:**
  - Nombres de jugadores repetidos: no cuentan las mayúsculas, los espacios de más ni los acentos ("Inés" = "Ines"). El nombre se muestra tal cual se escribió (`docs/02-modelo-de-dominio.md`).
  - HU-06: si alguien elige "No, soy nuevo" y su nombre ya está en el grupo, la app le pide otro nombre para ese grupo ("Tomi G.").
  - HU-31: se puede usar la app sin verificar el email, con un aviso.
  - Borrar un grupo queda en "Futuro" con prioridad alta.
- **Sobre la velocidad:** 11 puntos, pero todo se hizo el primer día del sprint, con Claude programando y Santi revisando. No sirve todavía como velocidad "normal": hay que ver cómo rinde un sprint con historias más grandes (partidas). **Decidido en la retro (2026-12-13): 8 puntos de historias como referencia para el Sprint 2, más la tarea de diseño aparte** (no suma puntos). Las historias de partidas son más grandes y tienen más incertidumbre, y todavía queda el final del 18.

## Retro
> Hecha el 2026-12-13. Lo de Santi va primero; el resto es de Claude y Santi lo validó.

### ¿Qué salió bien?
- Santi: "Me gusta cómo venimos trabajando, estoy entendiendo todo".
- Las historias chicas que salieron al probar (HU-32, HU-33) se resolvieron enseguida, sin desordenar el sprint.
- Probar en el celular encontró cosas que los tests no: la HU-32 salió de ahí.
- Los E2E encontraron un error real que no se veía a simple vista: Next deja las páginas anteriores ocultas en el DOM y los campos de formulario cruzaban sus etiquetas (se arregló en el PR #55).

### ¿Qué se puede mejorar?
- Santi: "Solo me falta ver más código, pero quiero que lo hagas más adelante, así que venimos bien".
- Varias sesiones de Claude trabajaron en la misma carpeta a la vez y se pisaron los servidores (puertos 3000/3100). Conviene que cada sesión use su propio puerto y no dependa del servidor de otra.
- Un test E2E de Google falla de vez en cuando (`getByText('o con tu email')` encuentra 2 elementos): el bloque de Google está dentro de un `<Suspense>` y, en el instante en que llega la versión final, están las dos en la página (la nueva todavía oculta). El CI lo salva con el reintento, pero hay que arreglarlo.

### Acciones para el próximo sprint
- [ ] Santi ve más código desde las historias de partidas: escribe una parte chica (por ejemplo, el cálculo de puntos con empates y sus tests) y Claude la revisa. Hasta entonces, Claude sigue programando y explicando ("Qué aprendemos acá").
- [ ] En cada planning, Claude dice cuántos puntos le da a cada historia, con una justificación breve, y Santi decide.
- [x] Arreglar el test intermitente de `e2e/google.spec.ts`: esperar el botón con `getByRole`, que ignora lo oculto, en vez de `getByText`. Hecho en el PR #59 (2026-12-13).
- [ ] Seguir con "Qué aprendemos acá" en cada PR.
- [ ] Cada sesión de Claude trabaja en su propia carpeta (worktree) y con su propio puerto.
