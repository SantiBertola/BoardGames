/**
 * Puntos de tabla de una partida competitiva (HU-15).
 *
 * La escribió Claude el 2026-12-15, a pedido de Santi: él se suma a escribir
 * código en las historias que vengan después de la juntada del 22.
 *
 * LA REGLA (docs/02-modelo-de-dominio.md, "Posiciones y empates" y "Puntos de tabla"):
 *
 * 1. Con N jugadores, el que queda en la posición P suma N − P + 1 puntos.
 *    Con 4 jugadores: el 1.º suma 4, el 2.º 3, el 3.º 2 y el 4.º 1.
 *
 * 2. Los empatados comparten la posición y se saltean las siguientes. Por eso las
 *    posiciones de dos empatados primeros en una de 4 son 1, 1, 3 y 4 (no hay 2.º).
 *
 * 3. Los empatados se reparten los puntos de los puestos que ocupan, redondeando
 *    para abajo. Los dos primeros ocupan los puestos 1.º y 2.º, que valen 4 y 3:
 *    (4 + 3) / 2 = 3,5 → 3 cada uno. El 3.º suma 2 y el 4.º, 1. Resultado: 3, 3, 2, 1.
 *
 * Más ejemplos con 4 jugadores:
 *   posiciones [1, 2, 2, 4] → puntos [4, 2, 2, 1]   (los del medio: (3 + 2) / 2 = 2,5 → 2)
 *   posiciones [1, 2, 3, 3] → puntos [4, 3, 1, 1]   ((2 + 1) / 2 = 1,5 → 1)
 *   posiciones [1, 1, 1, 1] → puntos [2, 2, 2, 2]   ((4 + 3 + 2 + 1) / 4 = 2,5 → 2)
 *
 * Pistas: cuántos comparten tu posición te dice cuántos puestos ocupan juntos
 * (desde el tuyo hacia abajo). `Math.floor` redondea para abajo.
 *
 * @param positions la posición de cada jugador, en cualquier orden (por ejemplo,
 *   [3, 1, 1, 4]). Ya vienen bien cargadas: empiezan en 1 y los empates saltean.
 * @returns los puntos de tabla de cada jugador, en el MISMO orden en que vinieron
 *   las posiciones (para [3, 1, 1, 4] → [2, 3, 3, 1]).
 */
export function calculateStandingPoints(positions: readonly number[]): number[] {
  const players = positions.length;
  /** Lo que vale un puesto: el 1.º vale N, el último vale 1. */
  const pointsOfPlace = (place: number) => players - place + 1;

  return positions.map((position) => {
    // Los que comparten esta posición (incluido este jugador) ocupan juntos los
    // puestos que van desde `position` hasta `position + tied - 1`.
    const tied = positions.filter((other) => other === position).length;
    let total = 0;
    for (let place = position; place < position + tied; place++) {
      total += pointsOfPlace(place);
    }
    // Se reparten esos puntos en partes iguales, redondeando para abajo.
    return Math.floor(total / tied);
  });
}
