"use client";

import type { ChangeEvent } from "react";
import type { SavedSettings } from "@/lib/brand-store";
import { Field, Panel } from "./Field";

const COLORS = ["#FFC400", "#E8500F", "#C8371E", "#1D4ED8", "#0F766E", "#F2F0EB"] as const;
type TextKey = "name" | "phone" | "cta" | "site";

const FIELDS: { key: TextKey; label: string; type?: string }[] = [
  { key: "name", label: "Nom de l'entreprise" },
  { key: "phone", label: "Téléphone", type: "tel" },
  { key: "cta", label: "Appel à l'action" },
  { key: "site", label: "Site web ou Instagram" },
];

export function BrandPanel({ settings, logoSrc, logoInVideo, savedLabel, onChange, onLogo }: {
  /** Faux en Gratuit : le logo est gardé mais n'apparaît pas dans la vidéo. */
  logoInVideo: boolean;
  settings: SavedSettings;
  logoSrc: string | null;
  savedLabel: string;
  onChange: (patch: Partial<SavedSettings>) => void;
  onLogo: (f: File) => void;
}) {
  const pickLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onLogo(f);
    e.target.value = "";
  };

  return (
    <Panel title="Kit de marque" hint="Rempli une fois, réutilisé dans toutes vos vidéos.">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <Field key={f.key} label={f.label} type={f.type ?? "text"} value={settings[f.key]} onChange={(e) => onChange({ [f.key]: e.target.value })} />
        ))}
      </div>

      <label className="mt-5 flex min-h-24 cursor-pointer items-center gap-4 rounded border-2 border-dashed border-line-2 bg-panel-2 p-4 hover:border-sig focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-sig">
        <input type="file" accept="image/*" onChange={pickLogo} className="sr-only" />
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element -- logo stocké localement
          <img src={logoSrc} alt="Votre logo" className="max-h-16 max-w-32 object-contain" />
        ) : (
          <span className="grid size-16 place-items-center rounded bg-[#121211] text-xs text-mute">Logo</span>
        )}
        <span><strong>{logoSrc ? "Changer le logo" : "Ajouter votre logo"}</strong><br /><small className="text-mute">{logoInVideo ? "PNG ou JPG" : "Apparaît dans vos vidéos avec l'offre Pro"}</small></span>
      </label>

      <fieldset className="m-0 mt-5 border-0 p-0">
        <legend className="mb-2 text-sm font-extrabold text-soft">Couleur de votre entreprise</legend>
        <div className="flex flex-wrap items-center gap-2.5">
          {COLORS.map((c) => (
            <label key={c} className="relative">
              <input type="radio" name="color" value={c} checked={settings.color.toUpperCase() === c} onChange={() => onChange({ color: c })}
                aria-label={`Couleur ${c}`} className="peer absolute inset-0 opacity-0" />
              <span style={{ background: c }} className="block size-11 cursor-pointer rounded-full border-2 border-line-2 peer-checked:border-ink peer-checked:ring-3 peer-checked:ring-sig peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sig" />
            </label>
          ))}
          <input type="color" value={settings.color} onChange={(e) => onChange({ color: e.target.value })} aria-label="Autre couleur"
            className="size-11 cursor-pointer rounded border border-line-2 bg-transparent" />
        </div>
      </fieldset>
      <p role="status" className="mb-0 mt-4 min-h-5 text-sm text-mute">{savedLabel}</p>
    </Panel>
  );
}
