import { describe, expect, it } from "vitest";
import { clampOffset, clampZoom, sourceSquare } from "./crop";

const horizontal = { width: 4000, height: 3000 };

describe("sourceSquare", () => {
  it("sin mover ni acercar, toma el cuadrado del medio", () => {
    expect(sourceSquare(horizontal, 300, 1, { x: 0, y: 0 })).toEqual({
      x: 500,
      y: 0,
      size: 3000,
    });
  });

  it("con zoom 2, toma la mitad, centrada", () => {
    expect(sourceSquare(horizontal, 300, 2, { x: 0, y: 0 })).toEqual({
      x: 1250,
      y: 750,
      size: 1500,
    });
  });

  it("correr la foto a la derecha muestra lo que estaba a la izquierda", () => {
    // Escala 0,1: 50 px de pantalla son 500 px de la foto.
    expect(sourceSquare(horizontal, 300, 1, { x: 50, y: 0 }).x).toBe(0);
  });

  it("nunca sale de la foto, aunque se arrastre de más", () => {
    const square = sourceSquare(horizontal, 300, 1, { x: 999, y: -999 });
    expect(square.x).toBe(0);
    expect(square.y).toBe(0);
    expect(square.x + square.size).toBeLessThanOrEqual(horizontal.width);
  });
});

describe("clampOffset", () => {
  it("una foto vertical sin zoom solo se mueve para arriba y abajo", () => {
    expect(clampOffset({ x: 40, y: 500 }, { width: 300, height: 600 }, 300, 1)).toEqual({
      x: 0,
      y: 150,
    });
  });
});

describe("clampZoom", () => {
  it("queda entre 1 y 4", () => {
    expect(clampZoom(0.2)).toBe(1);
    expect(clampZoom(9)).toBe(4);
    expect(clampZoom(Number.NaN)).toBe(1);
  });
});
