import { describe, expect, it } from "vitest";
import { initials } from "./initials";

describe("initials", () => {
  it("con nombre y apellido, la primera letra de cada uno", () => {
    expect(initials("Santi Bertola")).toBe("SB");
  });

  it("con un solo nombre, sus dos primeras letras", () => {
    expect(initials("Santi")).toBe("SA");
    expect(initials("Al")).toBe("AL");
  });

  it("no le molestan los espacios de más ni las minúsculas", () => {
    expect(initials("  ines   gómez ")).toBe("IG");
  });

  it("respeta las letras con tilde y la ñ", () => {
    expect(initials("Ñandú")).toBe("ÑA");
    expect(initials("Ángel Íñiguez")).toBe("ÁÍ");
  });

  it("sin nombre, un signo de pregunta", () => {
    expect(initials("   ")).toBe("?");
  });
});
