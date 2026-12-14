import type { FormatId, StyleId, TransitionId } from "./render/types";

/** Réglages gardés sur l'appareil (mêmes clés que le prototype pour ne rien perdre). */
export interface SavedSettings {
  name: string;
  phone: string;
  title: string;
  hook: string;
  cta: string;
  site: string;
  color: string;
  style: StyleId;
  trans: TransitionId;
  format: FormatId;
  pace: string;
  wm: boolean;
}

const KEY = "revelo-v3";
const LOGO_KEY = "revelo-logo";

export const DEFAULT_SETTINGS: SavedSettings = {
  name: "Atelier Dumont",
  phone: "0400 00 00 00",
  title: "Salle de bain complète à Waterloo",
  hook: "Regardez cette transformation",
  cta: "Devis gratuit",
  site: "@atelierdumont",
  color: "#FFC400",
  style: "chantier",
  trans: "volet",
  format: "916",
  pace: "1",
  wm: true,
};

export function loadSettings(): SavedSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SavedSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: SavedSettings): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* stockage plein ou bloqué */ }
}

export function loadLogo(): string | null {
  try { return localStorage.getItem(LOGO_KEY); } catch { return null; }
}

export function saveLogo(dataUrl: string): void {
  try { localStorage.setItem(LOGO_KEY, dataUrl); } catch { /* logo trop lourd : on le garde pour la session */ }
}
