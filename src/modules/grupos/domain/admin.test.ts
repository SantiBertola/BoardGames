import { describe, expect, it } from "vitest";
import { ONLY_ADMIN_ERROR, canStopBeingAdmin, checkRoleChange } from "./admin";

describe("canStopBeingAdmin", () => {
  it("no deja al único administrador", () => {
    expect(canStopBeingAdmin(1)).toBe(false);
  });

  it("deja si hay otro", () => {
    expect(canStopBeingAdmin(2)).toBe(true);
  });
});

describe("checkRoleChange", () => {
  it("un administrador nombra administrador a un miembro (criterio de aceptación)", () => {
    expect(
      checkRoleChange({
        actorRole: "ADMIN",
        targetRole: "MEMBER",
        newRole: "ADMIN",
        adminCount: 1,
      }),
    ).toEqual({ ok: true, changed: true });
  });

  it("un administrador le saca el rol a otro, si queda alguno", () => {
    expect(
      checkRoleChange({
        actorRole: "ADMIN",
        targetRole: "ADMIN",
        newRole: "MEMBER",
        adminCount: 2,
      }),
    ).toEqual({ ok: true, changed: true });
  });

  it("el único administrador no se puede sacar el rol y se explica por qué (criterio de aceptación)", () => {
    expect(
      checkRoleChange({
        actorRole: "ADMIN",
        targetRole: "ADMIN",
        newRole: "MEMBER",
        adminCount: 1,
      }),
    ).toEqual({ ok: false, error: ONLY_ADMIN_ERROR });
  });

  it("un miembro no puede cambiar roles", () => {
    const result = checkRoleChange({
      actorRole: "MEMBER",
      targetRole: "MEMBER",
      newRole: "ADMIN",
      adminCount: 1,
    });
    expect(result.ok).toBe(false);
  });

  it("alguien de afuera del grupo tampoco", () => {
    const result = checkRoleChange({
      actorRole: null,
      targetRole: "MEMBER",
      newRole: "ADMIN",
      adminCount: 1,
    });
    expect(result.ok).toBe(false);
  });

  it("a un invitado sin cuenta no se lo puede nombrar", () => {
    expect(
      checkRoleChange({ actorRole: "ADMIN", targetRole: null, newRole: "ADMIN", adminCount: 1 }),
    ).toEqual({ ok: false, error: "Solo se puede nombrar administrador a alguien con cuenta." });
  });

  it("si ya tenía ese rol, no hay nada que cambiar (y no es un error)", () => {
    expect(
      checkRoleChange({ actorRole: "ADMIN", targetRole: "ADMIN", newRole: "ADMIN", adminCount: 2 }),
    ).toEqual({ ok: true, changed: false });
    expect(
      checkRoleChange({
        actorRole: "ADMIN",
        targetRole: "MEMBER",
        newRole: "MEMBER",
        adminCount: 1,
      }),
    ).toEqual({ ok: true, changed: false });
  });
});
