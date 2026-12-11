import { describe, expect, it } from "vitest";
import { googleSignInErrorMessage, googleSignInOrigin, googleClient } from "./google";

describe("googleClient", () => {
  it("está disponible si están el id y el secreto", () => {
    expect(googleClient({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: " secreto " })).toEqual({
      clientId: "id",
      clientSecret: "secreto",
    });
  });

  it("no está disponible si falta alguno o está vacío", () => {
    expect(googleClient({})).toBeNull();
    expect(googleClient({ GOOGLE_CLIENT_ID: "id" })).toBeNull();
    expect(googleClient({ GOOGLE_CLIENT_SECRET: "secreto" })).toBeNull();
    expect(googleClient({ GOOGLE_CLIENT_ID: " ", GOOGLE_CLIENT_SECRET: "secreto" })).toBeNull();
  });
});

describe("googleSignInOrigin", () => {
  it("acepta las dos pantallas de cuenta", () => {
    expect(googleSignInOrigin("/ingresar")).toBe("/ingresar");
    expect(googleSignInOrigin("/registrarme")).toBe("/registrarme");
  });

  it("cualquier otra cosa vuelve a Ingresar (no se puede redirigir a cualquier lado)", () => {
    expect(googleSignInOrigin("https://otro-sitio.com")).toBe("/ingresar");
    expect(googleSignInOrigin(null)).toBe("/ingresar");
  });
});

describe("googleSignInErrorMessage", () => {
  it("sin error, no hay mensaje", () => {
    expect(googleSignInErrorMessage(undefined)).toBeUndefined();
  });

  it("si la persona cancela en Google, no hay mensaje", () => {
    expect(googleSignInErrorMessage("access_denied")).toBeUndefined();
  });

  it("si ya tiene cuenta con contraseña sin verificar, le dice que entre con la contraseña", () => {
    expect(googleSignInErrorMessage("account_not_linked")).toBe(
      "Ya tenés una cuenta con ese email. Ingresá con tu email y contraseña.",
    );
  });

  it("cualquier otro error muestra un mensaje general", () => {
    expect(googleSignInErrorMessage("state_mismatch")).toBe(
      "No pudimos ingresar con Google. Probá de nuevo.",
    );
  });
});
