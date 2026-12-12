import { describe, expect, it } from "vitest";
import { canRenamePlayer, isPlayerNameTaken, nameKey, validatePlayerName } from "./player";

describe("validatePlayerName", () => {
  it("acepta un nombre y lo ordena", () => {
    expect(validatePlayerName("  Tomi   G. ")).toEqual({ ok: true, value: "Tomi G." });
  });

  it.each(["", "   ", "\n\t"])("rechaza el nombre vacío %j", (name) => {
    expect(validatePlayerName(name)).toEqual({
      ok: false,
      error: "Poné un nombre para el jugador.",
    });
  });

  it("limita el largo a 50 caracteres, contados después de ordenar los espacios", () => {
    expect(validatePlayerName(`  ${"a".repeat(50)}  `).ok).toBe(true);
    const result = validatePlayerName("a".repeat(51));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/hasta 50/);
  });
});

describe("nameKey", () => {
  it("no distingue mayúsculas ni espacios de más", () => {
    expect(nameKey("  JUAN   Pérez ")).toBe(nameKey("juan pérez"));
  });

  it("no distingue acentos", () => {
    expect(nameKey("Ines")).toBe(nameKey("Inés"));
    expect(nameKey("JOSÉ MARÍA")).toBe(nameKey("jose maria"));
  });

  it("nombres distintos siguen siendo distintos", () => {
    expect(nameKey("Juan")).not.toBe(nameKey("Juana"));
  });
});

describe("isPlayerNameTaken (criterio de aceptación: nombre repetido)", () => {
  const existing = ["Santi", "Tomi", "Juli"];

  it("encuentra un nombre igual", () => {
    expect(isPlayerNameTaken("Tomi", existing)).toBe(true);
  });

  it("encuentra un nombre igual con otras mayúsculas o espacios", () => {
    expect(isPlayerNameTaken("  tOMI ", existing)).toBe(true);
  });

  it("encuentra un nombre igual escrito sin tilde", () => {
    expect(isPlayerNameTaken("Ines", ["Inés"])).toBe(true);
  });

  it("deja pasar un nombre nuevo", () => {
    expect(isPlayerNameTaken("Tomás", existing)).toBe(false);
  });

  it("en un grupo sin jugadores, ningún nombre está tomado", () => {
    expect(isPlayerNameTaken("Santi", [])).toBe(false);
  });
});

describe("canRenamePlayer (HU-33)", () => {
  it("a un invitado se le puede cambiar el nombre", () => {
    expect(canRenamePlayer({ isGuest: true })).toBe(true);
  });

  it("a un jugador con cuenta, no", () => {
    expect(canRenamePlayer({ isGuest: false })).toBe(false);
  });
});
