import { describe, expect, it } from "vitest";
import { normalizeEmail, validateRegistration, validateSignIn } from "./credentials";

const valid = { name: "Santi", email: "santi@example.com", password: "12345678" };

describe("validateRegistration", () => {
  it("acepta datos válidos y los normaliza", () => {
    const result = validateRegistration({
      name: "  Santi   Bertola ",
      email: " Santi@Example.COM ",
      password: "12345678",
    });
    expect(result).toEqual({
      ok: true,
      value: { name: "Santi Bertola", email: "santi@example.com", password: "12345678" },
    });
  });

  it("rechaza una contraseña de menos de 8 caracteres (criterio de aceptación)", () => {
    const result = validateRegistration({ ...valid, password: "1234567" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.password).toMatch(/al menos 8/);
  });

  it("no toca los espacios de la contraseña", () => {
    const result = validateRegistration({ ...valid, password: " 1234567 " });
    expect(result.ok && result.value.password).toBe(" 1234567 ");
  });

  it("pide nombre y email, y avisa todos los errores juntos", () => {
    const result = validateRegistration({ name: "  ", email: "", password: "" });
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(Object.keys(result.errors).sort()).toEqual(["email", "name", "password"]);
  });

  it.each(["santi", "santi@", "santi@example", "san ti@example.com"])(
    "rechaza el email inválido %j",
    (email) => {
      const result = validateRegistration({ ...valid, email });
      expect(result.ok).toBe(false);
    },
  );

  it("limita el largo del nombre", () => {
    expect(validateRegistration({ ...valid, name: "a".repeat(51) }).ok).toBe(false);
    expect(validateRegistration({ ...valid, name: "a".repeat(50) }).ok).toBe(true);
  });
});

describe("validateSignIn", () => {
  it("acepta email y contraseña, sin exigir largo mínimo", () => {
    expect(validateSignIn({ email: "A@b.co", password: "x" })).toEqual({
      ok: true,
      value: { email: "a@b.co", password: "x" },
    });
  });

  it("pide la contraseña", () => {
    const result = validateSignIn({ email: "a@b.co", password: "" });
    expect(result.ok).toBe(false);
  });
});

describe("normalizeEmail", () => {
  it("saca espacios y pasa a minúsculas", () => {
    expect(normalizeEmail("  Hola@Mail.Com ")).toBe("hola@mail.com");
  });
});
