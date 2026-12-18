import { describe, expect, it } from "vitest";
import { deletedLine, formatShortDay } from "./deleted-line";

describe("formatShortDay", () => {
  // Viernes 18 de diciembre de 2026, a la tarde (hora local).
  const now = new Date(2026, 11, 18, 18, 0);

  it("de este mes, solo el día de la semana y el número", () => {
    expect(formatShortDay(new Date(2026, 11, 17, 22, 0), now)).toBe("Jueves 17");
  });

  it("de otro mes, con el mes", () => {
    expect(formatShortDay(new Date(2026, 10, 20, 12, 0), now)).toBe("Viernes 20 de noviembre");
  });

  it("de otro año, con el año", () => {
    expect(formatShortDay(new Date(2025, 11, 17, 12, 0), now)).toBe(
      "Miércoles 17 de diciembre de 2025",
    );
  });
});

describe("deletedLine", () => {
  it("el día, quién ganó y quién la borró", () => {
    expect(
      deletedLine({ day: "Jueves 17", winners: "Lu", severalWinners: false, deletedBy: "Santi" }),
    ).toBe("Jueves 17 · ganó Lu · borrada por Santi");
  });

  it("con empate arriba, ganaron", () => {
    expect(
      deletedLine({
        day: "Jueves 17",
        winners: "Lu y Tomi",
        severalWinners: true,
        deletedBy: "Santi",
      }),
    ).toBe("Jueves 17 · ganaron Lu y Tomi · borrada por Santi");
  });

  it("sin saber quién la borró, no lo dice", () => {
    expect(
      deletedLine({ day: "Jueves 17", winners: "Lu", severalWinners: false, deletedBy: null }),
    ).toBe("Jueves 17 · ganó Lu");
  });
});
