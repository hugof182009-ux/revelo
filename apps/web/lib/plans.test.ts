import { describe, expect, it } from "vitest";
import { PLANS, allowedFormats, applyPlan, canCreateVideo, getPlan, monthsFreeWithYearly, quotaErrorMessage } from "./plans";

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

describe("applyPlan", () => {
  const gratuit = getPlan("gratuit");
  const pro = getPlan("pro");
  const logo = { src: "logo.png" };

  it("impose le filigrane, le 9:16 et retire le logo en Gratuit", () => {
    expect(applyPlan(gratuit, { watermark: false, format: "45", logo })).toEqual({ watermark: true, format: "916", logo: null });
  });

  it("respecte les choix en Pro", () => {
    expect(applyPlan(pro, { watermark: false, format: "45", logo })).toEqual({ watermark: false, format: "45", logo });
    expect(applyPlan(pro, { watermark: true, format: "916", logo: null })).toEqual({ watermark: true, format: "916", logo: null });
  });

  it("suit les limites de la base (3 vidéos en Gratuit)", () => {
    expect(gratuit.videosPerMonth).toBe(3);
    expect(allowedFormats(gratuit)).toEqual(["916"]);
    expect(allowedFormats(pro)).toEqual(["916", "45"]);
  });
});

describe("quotaErrorMessage", () => {
  it("traduit les refus de la base", () => {
    expect(quotaErrorMessage('P0001: limite_atteinte')).toContain("3 vidéos gratuites");
    expect(quotaErrorMessage("format_reserve_pro")).toContain("4:5");
    expect(quotaErrorMessage("network")).toContain("réessayez");
  });
});
