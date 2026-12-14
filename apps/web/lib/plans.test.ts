import { describe, expect, it } from "vitest";
import { PLANS, canCreateVideo, getPlan, monthsFreeWithYearly } from "./plans";

describe("offres", () => {
  it("une seule offre est mise en avant", () => {
    expect(PLANS.filter((p) => p.highlighted).map((p) => p.id)).toEqual(["pro"]);
  });

  it("l'annuel offre deux mois sur les offres payantes", () => {
    expect(monthsFreeWithYearly(getPlan("pro"))).toBe(2);
    expect(monthsFreeWithYearly(getPlan("equipe"))).toBe(2);
    expect(monthsFreeWithYearly(getPlan("gratuit"))).toBe(0);
  });

  it("l'offre gratuite garde le filigrane et le seul format vertical", () => {
    const g = getPlan("gratuit");
    expect(g.watermark).toBe(true);
    expect(g.formats).toEqual(["9:16"]);
  });
});

describe("limite de vidéos", () => {
  it("gratuit : 3 vidéos par mois, puis bloqué", () => {
    const g = getPlan("gratuit");
    expect(canCreateVideo(g, 0)).toEqual({ allowed: true, remaining: 3 });
    expect(canCreateVideo(g, 2)).toEqual({ allowed: true, remaining: 1 });
    expect(canCreateVideo(g, 3)).toEqual({ allowed: false, remaining: 0 });
    expect(canCreateVideo(g, 9)).toEqual({ allowed: false, remaining: 0 });
  });

  it("pro : jamais bloqué", () => {
    expect(canCreateVideo(getPlan("pro"), 500)).toEqual({ allowed: true, remaining: null });
  });

  it("refuse un compteur invalide", () => {
    expect(() => canCreateVideo(getPlan("gratuit"), -1)).toThrow();
    expect(() => canCreateVideo(getPlan("gratuit"), 1.5)).toThrow();
  });
});
