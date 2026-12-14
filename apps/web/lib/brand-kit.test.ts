import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "./brand-store";
import { brandKitToSettings, settingsToBrandKit } from "./brand-kit";
import type { BrandKitRow } from "./supabase/database.types";

const row: BrandKitRow = {
  workspace_id: "w1", company_name: "Toitures Lambert", phone: "0470 12 34 56", cta: "Devis gratuit",
  site: "@toitureslambert", color: "#1D4ED8", style: "net", transition: "fondu", format: "45",
  pace: 1.25, watermark: false, logo_path: null, updated_at: "2026-12-14T10:00:00Z",
};

describe("kit de marque", () => {
  it("se recharge dans le studio sans toucher au titre ni à l'accroche", () => {
    const patch = brandKitToSettings(row);
    expect(patch).toMatchObject({ name: "Toitures Lambert", trans: "fondu", pace: "1.25", wm: false });
    expect(patch).not.toHaveProperty("title");
    expect(patch).not.toHaveProperty("hook");
  });

  it("fait l'aller-retour sans perte", () => {
    const settings = { ...DEFAULT_SETTINGS, ...brandKitToSettings(row) };
    const { workspace_id: _w, logo_path: _l, updated_at: _u, ...expected } = row;
    expect(settingsToBrandKit(settings)).toEqual(expected);
  });

  it("borne les valeurs avant l'envoi", () => {
    const out = settingsToBrandKit({ ...DEFAULT_SETTINGS, name: "  " + "A".repeat(120), color: "rouge", pace: "3" });
    expect(out.company_name).toHaveLength(80);
    expect(out.color).toBe("#FFC400");
    expect(out.pace).toBe(1);
  });
});
