import { describe, expect, it } from "vitest";
import { isLegalComplete, readLegalIdentity } from "./legal";

describe("identité de l'éditeur", () => {
  it("est complète seulement avec nom, adresse, BCE et e-mail", () => {
    const full = readLegalIdentity({ LEGAL_NOM: "Révélo SRL", LEGAL_ADRESSE: "Waterloo, Belgique", LEGAL_BCE: "BE 0123.456.789", LEGAL_EMAIL: "contact@revelo.be" });
    expect(isLegalComplete(full)).toBe(true);
    expect(isLegalComplete({ ...full, bce: null })).toBe(false);
  });
  it("traite une valeur vide comme absente", () => {
    expect(readLegalIdentity({ LEGAL_NOM: "   " }).name).toBeNull();
  });
});
