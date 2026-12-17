# Sprint 3 · Decisiones tomadas sin Santi (2026-12-16)

Santi pidió dejar CasiGano a punto para la juntada del 22 mientras no estaba: avanzar con la construcción y los documentos, elegir lo mejor y dejar por escrito qué se eligió, por qué y qué otras opciones había. Nada de esto cambia el diseño: el único cambio en las pantallas es el arreglo de la mesa (punto 5).

## 1. El ensayo general se hace en un grupo aparte ("Ensayo 21")
- **Qué se eligió:** el guion (`sprint-03-ensayo.md`) pide crear un grupo nuevo, "Ensayo 21", y hacer todo ahí.
- **Por qué:** todo lo que se guarda en producción queda. Una partida finalizada suma en la Tabla y hoy no se puede cancelar ni borrar: si el ensayo se hace en el grupo de verdad, el 22 la Tabla arranca con puntos de mentira.
- **Otras opciones:**
  - Ensayar en el grupo de verdad y después borrar las partidas a mano en la base: se puede, pero es tocar producción con SQL el día antes de la juntada.
  - Ensayar en el grupo de verdad solo hasta "en curso" y cancelar: no prueba finalizar, el historial ni la Tabla, que es lo más importante del 22.
- **Lo malo:** "Ensayo 21" queda en "Tus grupos", porque todavía no se pueden borrar grupos. No molesta: `/` lleva al último grupo usado, y el guion termina volviendo al grupo de verdad.

## 2. El "amigo" del ensayo puede ser una segunda cuenta en incógnito
- **Qué se eligió:** el guion acepta que el amigo sea otra persona con su celular **o** una ventana de incógnito en el mismo celular, con otro email.
- **Por qué:** el lunes a la noche puede no haber nadie más, y lo que se prueba (el link, crear la cuenta, elegir el jugador, nombrarlo administrador) es igual.
- **Otra opción:** exigir otro celular. Prueba además el QR con la cámara, pero puede dejar el ensayo a medias.

## 3. El E2E de administradores: Tomi entra con el link y elige un nombre nuevo
- **Qué se eligió:** en `e2e/administradores.spec.ts`, Tomi abre el link de "Invitar amigos", crea su cuenta y, como el grupo no tiene invitados, va directo a "¿Con qué nombre jugás?" y se une como "Tomi". Se sacó el SQL directo (`pg`).
- **Por qué:** es el camino más corto con las pantallas de verdad, y no repite lo que ya prueba `invitaciones.spec.ts` (elegir un invitado).
- **Otra opción:** que Santi agregue a "Tomi" como invitado y Tomi lo elija ("Soy Tomi, unirme"). Prueba lo mismo con un paso más.

## 4. Los issues #7, #8, #9 y #22, cerrados
- Seguían abiertos y en "Backlog" aunque sus PR ya estaban mergeados (los PR no decían "Closes #…"). Se cerraron con un comentario que dice en qué PR se hicieron, y el tablero los pasó solo a "Done".

## 5. La recorrida en el celular: un error arreglado
Se recorrió el guion del ensayo entero con Playwright en el proyecto mobile (Pixel 7), contra la rama `dev`: 36 capturas, sin errores en la consola y sin páginas que se ensanchen.

- **Arreglado: con 2, 4 o 6 jugadores, el nombre del de abajo de la mesa pisaba el texto "Arrancó … y se juega hacia la derecha".** La mesa ubica a los jugadores en un círculo y, con una cantidad par, uno queda justo abajo: su nombre se salía 14 px del cuadro. Ahora la mesa se reserva ese lugar abajo (`TableView`, en `match-ui.tsx`). Con 3 o 5 jugadores no cambia nada. Era importante para el 22: Catan con 4.
  - **Otra opción:** achicar el radio del círculo para que el de abajo entre. Se descartó porque cambia cómo se ve la mesa en todas las partidas.

## 6. Anotado para Santi, sin tocar (son de diseño o de datos)
- **Splendor no está en el catálogo** (la rama `dev` es copia de producción, así que tampoco debería estar allá). Catan y Harmonies sí. El guion del ensayo pide agregarlo antes de arrancar, desde Juegos. *Actualización del 2026-12-17:* Santi lo agregó en la app local, así que quedó en la rama `dev`; en producción falta agregarlo.
- **Los nombres largos se cortan** con "…" en la mesa ("Santi Pru…") y en la fila de finalizar cuando aparece el botón "Empate". Con nombres cortos como los del grupo (Santi, Tomi, Lu) no pasa. Agrandar esos lugares cambia el diseño aprobado: si molesta, se ve con bocetos. *Actualización del 2026-12-17:* Santi pidió verlo; los bocetos con tres opciones para cada lugar están en `docs/bocetos/sprint-03-nombres.*`, para que elija.
- **El Word del Sprint 3** (`word/Sprints/Sprint 3.docx`) estaba atrasado desde el PR #80. *Actualización del 2026-12-17:* se regeneró desde el `.md`, con el formato de los anteriores.
