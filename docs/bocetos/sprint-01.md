# Bocetos · Sprint 1

> Estado: **aprobados** por Santi el 2026-12-10. Son bocetos de baja fidelidad (mobile-first), no el diseño final: colores y logo se definen después. El nombre provisorio es **¿Quién Ganó?** · *Acá no hay amigos* ([#35](https://github.com/SantiBertola/BoardGames/issues/35)).

**Ver los bocetos:** abrir [`sprint-01.html`](sprint-01.html) en el navegador.

## Pantallas

| # | Pantalla | Ruta | Historias |
|---|---|---|---|
| 1 | Ingresar | `/ingresar` | HU-01, HU-02 |
| 2 | Crear cuenta | `/registrarme` | HU-01, HU-02 |
| 3 | Sin grupo todavía | `/` (con sesión iniciada y sin grupos) | HU-04 |
| 4 | Crear grupo | `/grupos/nuevo` | HU-04 |
| 5 | Jugadores del grupo | `/grupos/[id]/jugadores` | HU-08 |

Las rutas son orientativas: se confirman al programar cada historia.

## Decisiones

1. **Ingresar y crear cuenta van en dos pantallas separadas**, con el mismo diseño y un link para pasar de una a otra. El botón "Continuar con Google" está en las dos.
   - Cada una tiene su propia dirección, así que el link de invitación (HU-05/06) puede mandar directo a "Crear cuenta".
   - Los errores quedan claros: "ya existe una cuenta con ese email" solo aparece al registrarse. Al ingresar, el error no dice si falló el email o la contraseña.
   - Es más simple de programar y de testear: cada pantalla hace una sola cosa.
2. **"Sin grupo todavía"** muestra el botón "Crear un grupo" y un texto que explica que, si te pasaron un link, al abrirlo te sumás solo. Si la HU-05 entra en el sprint, el texto pasa a ser un botón "Unirme con un link".
3. **Los jugadores invitados se agregan desde la misma lista**, con un campo y un botón "+". Agregar un invitado es solo un nombre: otra pantalla sería un paso de más. Si un jugador llega a tener más datos (foto, apodo), se pasa a una pantalla propia.

## Fuera de estos bocetos
- Recuperar contraseña (HU-03, Sprint 2): el link "¿Olvidaste tu contraseña?" se suma en "Ingresar" cuando se haga.
- Invitar con link (HU-05): se boceta si entra en el sprint.
