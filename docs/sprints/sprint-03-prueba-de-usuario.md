# Sprint 3 · Prueba como usuario (2026-12-17)

Pedido de Santi: probar toda la app como un usuario más y dar una crítica constructiva, con lo que se puede mejorar para el martes 22.

**Cómo se probó:** con Playwright en un celular (Pixel 7), contra la rama `dev` de Neon, con el BGG de verdad. Se probaron dos usuarios: Santi (administrador) y Tomás, un amigo que entra con el link y queda como miembro. Se recorrió todo: cuenta, grupo, jugadores, juegos, partidas con 2, 3, 4 y 6 jugadores, turnos desde dos celulares, cortes de red, doble toque, historial, detalle, tabla y partida ya jugada. Los tiempos se midieron en la compu de Santi contra Neon; en producción pueden variar.

## Lo bueno
- **El recorrido de la partida es redondo.** Armar, elegir quién arranca, jugar con el reloj y el turno, y finalizar se hace en pocos toques y sin perderse. La mesa con los colores y "Le toca a Lu" se entiende de un vistazo.
- **El turno es compartido y no se rompe.** Cualquiera del grupo (también un miembro) puede tocar "Pasar turno" desde su celular, y a los demás les llega solo en unos segundos. Si dos lo tocan a la vez, no se saltea a nadie: el servidor solo avanza si el turno era el que vio cada uno.
- **Los puntos de tabla se ven antes de confirmar.** Con los empates, nadie se sorprende después.
- **Elegir juegos con muchos jugadores está pensado:** con 6, los juegos que entran (Monopoly) van primero y los otros dicen "No entra · 2 a 4 jugadores".
- **Los errores están en castellano y son claros:** "Ya hay un jugador que se llama así", "Ese email no parece válido", "El email o la contraseña no son correctos", "Solo los administradores del grupo pueden armar partidas".
- **Los botones se apagan mientras guardan**, así que un doble toque en "Confirmar resultado" no crea dos partidas (probado: queda una).
- **Invitar con el QR es muy cómodo** y el amigo cae en el grupo con su jugador y sus partidas. Si ya tiene sesión, va directo a elegirse.
- **La tabla resalta tu fila** (el amigo se ve en amarillo) y el podio queda lindo.
- **Los permisos están bien cuidados:** un miembro no ve "Finalizar" ni los tres puntos, y si entra a `/finalizar` por la dirección, lo devuelve al detalle.
- **Las pantallas vacías dicen qué hacer** ("Todavía no jugaron ninguna partida" con "Nueva partida").
- **La búsqueda en BGG** trae fotos, años y "Agregar" en unos 5 segundos.

## Lo que hay que mejorar
### Para el martes (son errores, no diseño)
1. **Si se corta la red y se toca un botón, aparecía una pantalla de error en inglés y quedaba trabada.** Probado con "Pasar turno" sin conexión: toda la pantalla pasaba a "This page couldn't load · Reload · Back", de Next, y seguía ahí cuando volvía la red. Peor todavía: con la partida en curso a la vista, a los 8 segundos sin red el refresco automático recargaba la página entera y el celular quedaba en blanco.
   - **Arreglado el 2026-12-17** (pedido por Santi): los botones que guardan algo avisan "No hay conexión. Probá de nuevo." donde ya mostraban sus errores, sin perder la pantalla ni lo que se escribió (`src/app/connection.ts`). El refresco de la partida en curso se fija antes si hay conexión. Hay una pantalla de error propia en castellano, "Algo salió mal", con "Reintentar" e "Ir al inicio" (`src/app/error.tsx`). Moverse entre pestañas sin red sigue mostrando la página del navegador ("Sin conexión"): eso se arregla con una app que funcione sin internet (PWA), para más adelante.
2. **Mientras carga una pestaña, la pantalla queda en blanco** entre 0,6 y 0,9 segundos (en la compu de Santi). En un 4G flojo puede ser más, y la gente vuelve a tocar pensando que no anduvo. El inicio, Partidas y Tabla esperan todos los datos sin mostrar nada (`Suspense` sin nada mientras tanto).
   - **Arreglo propuesto:** un "cargando" mientras llegan los datos. **Hecho el 2026-12-17:** Santi eligió el esqueleto (bloques grises con la forma de la pantalla), en `docs/bocetos/sprint-03-cargando-y-porcentaje.*`.

### Para el martes (no es código)
3. **Contarle al grupo que la agreguen a la pantalla de inicio** (Compartir → "Agregar a inicio" en iPhone, o el menú de Chrome en Android). La app ya está preparada para eso (ícono, nombre y pantalla completa), y se abre más rápido que buscar el link.
4. **Que los amigos entren con Google si pueden.** No hay "Olvidé mi contraseña": el que se olvida la clave no puede volver a entrar (ver abajo).

### Para después (cambian el diseño o son historias nuevas)
5. **No hay "Olvidé mi contraseña".** Para un grupo de amigos que crean la cuenta en la juntada, es lo primero que va a pasar. Resend ya está en el stack (ADR-0004). Es la más importante de las que faltan.
6. **No se puede corregir ni borrar una partida finalizada** (HU-21 y HU-22, en el backlog). Un toque mal en "Confirmar resultado" queda para siempre en la tabla. Mientras tanto, se arregla a mano en la base.
7. **La tabla premia al que juega más.** Los puntos se suman sin límite: el que juega 5 partidas y sale último en todas puede pasar al que ganó 2 de 2. **Hecho el 2026-12-17:** columna "%" en la Tabla, y tocando "%" se ordena por porcentaje (`docs/bocetos/sprint-03-cargando-y-porcentaje.*`).
8. **El filtro por juego de la Tabla parece andar, pero no hace nada** (es la HU-25, se dejó apagado a propósito). Para alguien que no sabe, son píldoras grises que no responden. Se podría esconder hasta que exista.
9. **El inicio no cambia cuando el grupo ya juega.** Con partidas, sigue mostrando "Agregá los juegos que juegan" y "Sumá a los jugadores" (también a los miembros, que no pueden sumar jugadores). Se podría mostrar la última partida o un resumen de hoy.
10. **Cada uno no puede cambiar su propio nombre.** El que se registró como "Tomás Prueba" queda así en el grupo: en Tu cuenta solo se ven el nombre y el email, sin editar.
11. **Un grupo nuevo ve todos los juegos del catálogo** (Monopoly, Pandemic…, de otros grupos). Es la HU-34, ya planeada para después del 22.
12. **"Crear cuenta" en la portada casi no se ve**: es un botón blanco sobre el fondo gris claro, sin borde.

## Las funcionalidades que más extrañé como usuario
En orden:
1. Recuperar la contraseña.
2. Corregir o borrar una partida finalizada.
3. Ver mis números: mi historial, cuántas gané y a qué juego soy mejor (es el perfil, HU-28).
4. Que la app avise si una partida quedó abierta hace horas (HU-19).
5. Cambiar mi nombre.

## Tiempos medidos (compu de Santi → Neon `dev`)
| Acción | Tiempo |
|---|---|
| Inicio, Partidas, Tabla y "Nueva partida" | 0,65 a 0,9 s (en blanco mientras tanto) |
| Juegos y Grupo | 0,05 a 0,4 s |
| Volver atrás | instantáneo |
| Comenzar → "¿Quién arranca?" | 1,4 s |
| Empezar a jugar → en curso | 1,9 s |
| Pasar turno | 1,4 s |
| Confirmar resultado → detalle | 1,9 s |
| Buscar en BGG | unos 5 s |
