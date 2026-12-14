import type { SavedSettings } from "./brand-store";
import type { BrandKitRow, Database } from "./supabase/database.types";

type BrandKitUpdate = Database["public"]["Tables"]["brand_kits"]["Update"];

const PACES = [0.8, 1, 1.25] as const;

/** Kit de marque du compte → réglages du studio (titre et accroche restent propres au projet). */
export function brandKitToSettings(row: BrandKitRow): Partial<SavedSettings> {
  return {
    name: row.company_name,
    phone: row.phone,
    cta: row.cta,
    site: row.site,
    color: row.color,
    style: row.style,
    trans: row.transition,
    format: row.format,
    pace: String(row.pace),
    wm: row.watermark,
  };
}

/** Réglages du studio → mise à jour du kit de marque, avec les mêmes bornes que la base. */
export function settingsToBrandKit(s: SavedSettings): BrandKitUpdate {
  const pace = Number(s.pace);
  return {
    company_name: s.name.trim().slice(0, 80),
    phone: s.phone.trim().slice(0, 40),
    cta: s.cta.trim().slice(0, 60),
    site: s.site.trim().slice(0, 80),
    color: /^#[0-9a-fA-F]{6}$/.test(s.color) ? s.color.toUpperCase() : "#FFC400",
    style: s.style,
    transition: s.trans,
    format: s.format,
    pace: PACES.find((p) => p === pace) ?? 1,
    watermark: s.wm,
  };
}
