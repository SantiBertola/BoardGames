import { describe, expect, it } from "vitest";
import { canEditGroup, planNewGroup, playerNameForUser, validateGroupName } from "./group";

describe("validateGroupName", () => {
  it("acepta un nombre y lo ordena", () => {
    expect(validateGroupName("  Los de   los jueves ")).toEqual({
      ok: true,
      value: "Los de los jueves",
    });
  });

  it.each(["", "   ", "\n\t"])("rechaza el nombre vacío %j (criterio de aceptación)", (name) => {
    expect(validateGroupName(name)).toEqual({ ok: false, error: "Poné un nombre para el grupo." });
  });

  it("limita el largo a 50 caracteres", () => {
    expect(validateGroupName("a".repeat(50)).ok).toBe(true);
    const result = validateGroupName("a".repeat(51));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/hasta 50/);
  });

  it("cuenta el largo después de ordenar los espacios", () => {
    expect(validateGroupName(`  ${"a".repeat(50)}  `).ok).toBe(true);
  });
});

describe("playerNameForUser", () => {
  it("usa el nombre del usuario, ordenado", () => {
    expect(playerNameForUser("  Santi   Bertola ")).toBe("Santi Bertola");
  });

  it("recorta los nombres muy largos (por ejemplo, de Google)", () => {
    expect(playerNameForUser("b".repeat(80))).toHaveLength(50);
  });

  it("si el nombre está vacío, usa uno genérico", () => {
    expect(playerNameForUser("   ")).toBe("Jugador");
  });
});

describe("planNewGroup", () => {
  it("quien crea el grupo queda como administrador y con su jugador vinculado", () => {
    const plan = planNewGroup("Los de los jueves", { id: "u1", name: "Santi" });
    expect(plan).toEqual({
      name: "Los de los jueves",
      createdById: "u1",
      membership: { userId: "u1", role: "ADMIN" },
      player: { name: "Santi", userId: "u1" },
    });
  });
});

describe("canEditGroup", () => {
  it("solo un administrador puede cambiar el nombre del grupo", () => {
    expect(canEditGroup("ADMIN")).toBe(true);
    expect(canEditGroup("MEMBER")).toBe(false);
  });
});
