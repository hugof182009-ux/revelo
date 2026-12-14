import { describe, expect, it } from "vitest";
import { AFTER_LOGIN, isProtectedPath, isValidEmail, loginOtpType, safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("garde un chemin interne", () => {
    expect(safeNextPath("/studio")).toBe("/studio");
    expect(safeNextPath("/compte?onglet=marque")).toBe("/compte?onglet=marque");
  });

  it("renvoie vers le compte quand rien n'est fourni", () => {
    expect(safeNextPath(null)).toBe(AFTER_LOGIN);
    expect(safeNextPath("")).toBe(AFTER_LOGIN);
  });

  it("refuse toute redirection vers un autre site", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "/\nLocation: x"]) {
      expect(safeNextPath(bad)).toBe(AFTER_LOGIN);
    }
  });
});

describe("isValidEmail", () => {
  it("accepte une adresse normale", () => {
    expect(isValidEmail("contact@atelier-dumont.be")).toBe(true);
    expect(isValidEmail("  jean.dupont@gmail.com ")).toBe(true);
  });
  it("refuse les adresses incomplètes", () => {
    for (const bad of ["", "jean", "jean@", "jean@gmail", "a b@c.be"]) expect(isValidEmail(bad)).toBe(false);
  });
});

describe("isProtectedPath", () => {
  it("protège l'espace compte seulement", () => {
    expect(isProtectedPath("/compte")).toBe(true);
    expect(isProtectedPath("/compte/marque")).toBe(true);
    expect(isProtectedPath("/comptes")).toBe(false);
    expect(isProtectedPath("/studio")).toBe(false);
    expect(isProtectedPath("/")).toBe(false);
  });
});

describe("loginOtpType", () => {
  it("accepte les liens de connexion et d'inscription", () => {
    expect(loginOtpType("email")).toBe("email");
    expect(loginOtpType("magiclink")).toBe("magiclink");
    expect(loginOtpType("signup")).toBe("signup");
  });
  it("refuse les autres usages (récupération, invitation, changement d'e-mail)", () => {
    for (const t of ["recovery", "invite", "email_change", "", null]) expect(loginOtpType(t)).toBeNull();
  });
});
