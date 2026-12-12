# Sprint 1

- **Fechas:** 2026-12-11 – 2026-12-20 (excepción: 10 días, ver acuerdos de trabajo)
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
- [ ] Claude explica cada pieza de código que crea: qué hace, por qué así y cómo probarla. En cada PR, una sección "Qué aprendemos acá".
- [ ] Confirmar antes de cerrar: si una decisión no está explícitamente cerrada, se marca como provisoria.

## Para el Sprint 2
- **Primero, el diseño (decidido por Santi el 2026-12-11).** La planning del Sprint 2 arranca con una tarea de diseño con tiempo de verdad: el inicio con la sesión iniciada, el inicio de cada grupo, cómo se navega dentro del grupo, dónde va la cuenta y cómo se cambia de grupo (HU-30). Salen los bocetos en `docs/bocetos/sprint-02.*`, aprobados por Santi, antes de las historias de partidas.
- Hasta entonces, las pantallas del grupo y del inicio con sesión son **provisorias**: lo justo para cumplir cada historia.

## Riesgos
- **Poco tiempo por los finales:** si se complica, HU-04 pasa al Sprint 2 y el objetivo se reduce a "poder entrar a CasiGano".
- **Primera vez con Better Auth y Next 16:** hay que leer la documentación antes de programar (ver `AGENTS.md`).

## Review
<!-- Al cierre: ¿qué se completó? ¿qué no y por qué? -->

## Retro
### ¿Qué salió bien?
-
### ¿Qué se puede mejorar?
-
### Acciones para el próximo sprint
- [ ]
