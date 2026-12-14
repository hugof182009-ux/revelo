"use client";

import type { SavedSettings } from "@/lib/brand-store";
import type { FormatId, StyleId, TransitionId } from "@/lib/render/types";
import { Panel } from "./Field";
import { OptionGroup } from "./OptionGroup";

const STYLES = [{ value: "chantier", label: "Chantier" }, { value: "net", label: "Moderne" }, { value: "elegant", label: "Élégant" }] as const;
const TRANSITIONS = [{ value: "volet", label: "Volet" }, { value: "glisse", label: "Glissement" }, { value: "fondu", label: "Fondu" }, { value: "flash", label: "Flash" }] as const;
const FORMATS = [{ value: "916", label: "Vertical 9:16" }, { value: "45", label: "Fil 4:5" }] as const;
const PACES = [{ value: "0.8", label: "Dynamique" }, { value: "1", label: "Normal" }, { value: "1.25", label: "Posé" }] as const;

export function StylePanel({ settings, onChange }: { settings: SavedSettings; onChange: (patch: Partial<SavedSettings>) => void }) {
  return (
    <Panel title="Style de la vidéo">
      <OptionGroup<StyleId> legend="Modèle" name="style" options={STYLES} value={settings.style} onChange={(style) => onChange({ style })} />
      <OptionGroup<TransitionId> legend="Transition avant/après" name="trans" options={TRANSITIONS} value={settings.trans} onChange={(trans) => onChange({ trans })} />
      <OptionGroup<FormatId> legend="Format" name="format" options={FORMATS} value={settings.format} onChange={(format) => onChange({ format })} />
      <OptionGroup<string> legend="Rythme" name="pace" options={PACES} value={settings.pace} onChange={(pace) => onChange({ pace })} />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
        <input type="checkbox" checked={settings.wm} onChange={(e) => onChange({ wm: e.target.checked })} className="size-5 accent-[#FFC400]" />
        Filigrane « Fait avec Révélo » (version gratuite)
      </label>
    </Panel>
  );
}
