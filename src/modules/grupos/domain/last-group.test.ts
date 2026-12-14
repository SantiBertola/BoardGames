import { describe, expect, it } from "vitest";
import { LAST_GROUP_COOKIE, lastGroupCookie, pickGroupToOpen } from "./last-group";

const myGroups = [{ id: "jueves" }, { id: "familia" }, { id: "facu" }];

describe("pickGroupToOpen", () => {
  it("va al último grupo que usaste (criterio 2 de la HU-30)", () => {
    expect(pickGroupToOpen(myGroups, "familia")).toBe("familia");
  });

  it("sin cookie, va al primero de tu lista", () => {
    expect(pickGroupToOpen(myGroups, undefined)).toBe("jueves");
  });

  it("si ya no sos miembro de ese grupo, va al primero de tu lista", () => {
    expect(pickGroupToOpen(myGroups, "uno-que-ya-no-es-mio")).toBe("jueves");
  });

  it("una cookie vacía cuenta como que no hay", () => {
    expect(pickGroupToOpen(myGroups, "")).toBe("jueves");
  });

  it("sin grupos, no hay a dónde ir", () => {
    expect(pickGroupToOpen([], "jueves")).toBeNull();
    expect(pickGroupToOpen([], undefined)).toBeNull();
  });
});

describe("lastGroupCookie", () => {
  it("guarda el id del grupo para toda la app, por un año", () => {
    expect(lastGroupCookie("cm123abc")).toBe(
      `${LAST_GROUP_COOKIE}=cm123abc; Path=/; Max-Age=31536000; SameSite=Lax`,
    );
  });

  it("no deja que un id raro rompa la cookie", () => {
    expect(lastGroupCookie("a;b c")).toContain(`${LAST_GROUP_COOKIE}=a%3Bb%20c;`);
  });
});
