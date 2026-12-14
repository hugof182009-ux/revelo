"use client";

import Link from "next/link";
import type { SavedSettings } from "@/lib/brand-store";
import { allowedFormats, type Plan } from "@/lib/plans";
import type { FormatId, StyleId, TransitionId } from "@/lib/render/types";
import { Panel } from "./Field";
import { OptionGroup } from "./OptionGroup";

const STYLES = [{ value: "chantier", label: "Chantier" }, { value: "net", label: "Moderne" }, { value: "elegant", label: "Élégant" }] as const;
const TRANSITIONS = [{ value: "volet", label: "Volet" }, { value: "glisse", label: "Glissement" }, { value: "fondu", label: "Fondu" }, { value: "flash", label: "Flash" }] as const;
const FORMATS = [{ value: "916", label: "Vertical 9:16" }, { value: "45", label: "Fil 4:5" }] as const;
const PACES = [{ value: "0.8", label: "Dynamique" }, { value: "1", label: "Normal" }, { value: "1.25", label: "Posé" }] as const;

export function StylePanel({ settings, plan, onChange }: {
  settings: SavedSettings;
  plan: Plan;
  onChange: (patch: Partial<SavedSettings>) => void;
}) {
  const formats = FORMATS.map((f) => ({ ...f, locked: !allowedFormats(plan).includes(f.value) }));
  const format = allowedFormats(plan).includes(settings.format) ? settings.format : "916";
  return (
    <Panel title="Style de la vidéo">
      <OptionGroup<StyleId> legend="Modèle" name="style" options={STYLES} value={settings.style} onChange={(style) => onChange({ style })} />
      <OptionGroup<TransitionId> legend="Transition avant/après" name="trans" options={TRANSITIONS} value={settings.trans} onChange={(trans) => onChange({ trans })} />
      <OptionGroup<FormatId> legend="Format" name="format" options={formats} value={format} onChange={(format) => onChange({ format })} />
      <OptionGroup<string> legend="Rythme" name="pace" options={PACES} value={settings.pace} onChange={(pace) => onChange({ pace })} />
      <label className={`flex min-h-11 items-center gap-3 text-[15px] ${plan.watermark ? "text-mute" : "cursor-pointer"}`}>
        <input type="checkbox" checked={plan.watermark || settings.wm} disabled={plan.watermark}
          onChange={(e) => onChange({ wm: e.target.checked })} className="size-5 accent-[#FFC400]" />
        Filigrane « Fait avec Révélo »
      </label>
      {plan.watermark && (
        <p className="m-0 text-sm text-mute">
          Filigrane, format 4:5 et logo : <Link href="/#tarifs" className="font-bold text-sig underline">offre Pro</Link>.
        </p>
      )}
    </Panel>
  );
}
