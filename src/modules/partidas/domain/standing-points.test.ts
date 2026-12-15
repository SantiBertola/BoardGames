import { describe, expect, it } from "vitest";
import { calculateStandingPoints } from "./standing-points";

/**
 * Tests de los puntos de tabla (HU-15). Los escribe Santi junto con la función.
 *
 * Cómo seguir:
 * 1. Sacale el `.skip` al primer test y corré `npm run test:watch`: va a fallar
 *    (todavía no hay función). Escribí la función hasta que pase.
 * 2. Pasá cada `it.todo` a un test de verdad, como el de ejemplo, y hacelos pasar
 *    de a uno.
 */
describe("calculateStandingPoints", () => {
  it.skip("sin empates, con 4 jugadores: 4, 3, 2 y 1", () => {
    expect(calculateStandingPoints([1, 2, 3, 4])).toEqual([4, 3, 2, 1]);
  });

  it.todo("devuelve los puntos en el mismo orden en que vinieron las posiciones");
  it.todo("dos empatados primeros se reparten 4 y 3: 3 cada uno (3, 3, 2, 1)");
  it.todo("un empate en el medio (1, 2, 2, 4 → 4, 2, 2, 1)");
  it.todo("un empate abajo (1, 2, 3, 3 → 4, 3, 1, 1)");
  it.todo("todos empatados");
  it.todo("con 2 jugadores, y con uno solo");
});
