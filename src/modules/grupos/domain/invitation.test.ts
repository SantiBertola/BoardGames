import { describe, expect, it } from "vitest";
import {
  INVITATION_CODE_LENGTH,
  invitationCodeFrom,
  invitationExpiry,
  isInvitationCode,
  isInvitationExpired,
  takenNameError,
  validateJoinChoice,
} from "./invitation";

describe("invitationCodeFrom", () => {
  it("arma un código de 10 letras y números", () => {
    const code = invitationCodeFrom(new Uint8Array([0, 1, 25, 26, 51, 52, 61, 62, 100, 247]));
    expect(code).toBe("ABZaz09Am9");
    expect(isInvitationCode(code)).toBe(true);
  });

  it("saltea los bytes de 248 para arriba, para que todas las letras salgan igual de seguido", () => {
    const bytes = new Uint8Array([248, 255, ...Array(INVITATION_CODE_LENGTH).fill(0)]);
    expect(invitationCodeFrom(bytes)).toBe("A".repeat(INVITATION_CODE_LENGTH));
  });

  it("devuelve null si no alcanzan los bytes", () => {
    expect(invitationCodeFrom(new Uint8Array([1, 2, 3, 250, 250]))).toBeNull();
  });
});

describe("isInvitationCode", () => {
  it("rechaza lo que no tiene la forma de un código", () => {
    expect(isInvitationCode("corto")).toBe(false);
    expect(isInvitationCode("abc-def/gh")).toBe(false);
    expect(isInvitationCode(undefined)).toBe(false);
    expect(isInvitationCode("k7Qx2mPa9Z")).toBe(true);
  });
});

describe("vencimiento", () => {
  const creada = new Date("2026-12-16T20:00:00Z");

  it("un link sirve 7 días", () => {
    expect(invitationExpiry(creada)).toEqual(new Date("2026-12-23T20:00:00Z"));
  });

  it("vence justo a los 7 días", () => {
    const invitation = { expiresAt: invitationExpiry(creada) };
    expect(isInvitationExpired(invitation, new Date("2026-12-23T19:59:59Z"))).toBe(false);
    expect(isInvitationExpired(invitation, new Date("2026-12-23T20:00:00Z"))).toBe(true);
  });
});

describe("validateJoinChoice", () => {
  const group = { guestIds: ["tomi", "juli"], playerNames: ["Santi", "Tomi", "Juli", "Inés"] };

  it("vincula a un invitado del grupo", () => {
    expect(validateJoinChoice({ playerId: "tomi" }, group)).toEqual({
      ok: true,
      plan: { link: "tomi" },
    });
  });

  it("no deja elegir a un jugador que no es un invitado disponible", () => {
    const result = validateJoinChoice({ playerId: "santi" }, group);
    expect(result.ok).toBe(false);
  });

  it("crea un jugador nuevo con el nombre ordenado", () => {
    expect(validateJoinChoice({ newName: "  Nico   G. " }, group)).toEqual({
      ok: true,
      plan: { create: "Nico G." },
    });
  });

  it("pide otro nombre si ya hay uno igual, sin contar mayúsculas ni acentos", () => {
    expect(validateJoinChoice({ newName: "ines" }, group)).toEqual({
      ok: false,
      field: "name",
      error: 'Ya hay un ines en el grupo. Probá con otro, por ejemplo "ines G.".',
    });
  });

  it("pide un nombre si está vacío", () => {
    const result = validateJoinChoice({ newName: "  " }, group);
    expect(result).toMatchObject({ ok: false, field: "name" });
  });

  describe("con el nombre de la bienvenida", () => {
    const withNames = { ...group, guestNames: { tomi: "Tomi", juli: "Juli" } };

    it("le cambia el nombre al invitado que eligió", () => {
      expect(validateJoinChoice({ playerId: "tomi", rename: " Tomás  " }, withNames)).toEqual({
        ok: true,
        plan: { link: "tomi", rename: "Tomás" },
      });
    });

    it("si lo dejó igual, solo lo vincula", () => {
      expect(validateJoinChoice({ playerId: "tomi", rename: "Tomi " }, withNames)).toEqual({
        ok: true,
        plan: { link: "tomi" },
      });
    });

    it("puede cambiar solo las mayúsculas de su propio nombre", () => {
      expect(validateJoinChoice({ playerId: "tomi", rename: "TOMI" }, withNames)).toEqual({
        ok: true,
        plan: { link: "tomi", rename: "TOMI" },
      });
    });

    it("no puede usar el nombre de otro jugador", () => {
      expect(validateJoinChoice({ playerId: "tomi", rename: "ines" }, withNames)).toMatchObject({
        ok: false,
        field: "name",
      });
    });

    it("no puede dejarlo vacío", () => {
      expect(validateJoinChoice({ playerId: "tomi", rename: " " }, withNames)).toMatchObject({
        ok: false,
        field: "name",
      });
    });
  });
});

describe("takenNameError", () => {
  it("con un nombre muy largo no propone el ejemplo", () => {
    expect(takenNameError("x".repeat(49))).toBe("Ya hay un jugador que se llama así.");
  });
});
