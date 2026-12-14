"use client";

import type { ChangeEvent, MouseEvent } from "react";
import { IconCamera, IconCross } from "@/components/ui/icons";
import { SAMPLE_AFTER } from "@/lib/render/sample";
import { Field } from "./Field";
import { MAX_DETAILS, type EditPair } from "./model";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function PhotoDrop({ label, src, onFile }: { label: string; src: string | null; onFile: (f: File) => void }) {
  const change = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onFile(f);
    e.target.value = "";
  };
  return (
    <label className="relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded border-2 border-dashed border-line-2 bg-panel-2 hover:border-sig focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-sig">
      <input type="file" accept="image/*" onChange={change} className="absolute inset-0 z-10 size-full cursor-pointer opacity-0" aria-label={`Photo ${label.toLowerCase()}`} />
      {src ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- photo locale (blob) */}
          <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute left-1.5 top-1.5 rounded bg-sig px-2 py-0.5 text-xs font-extrabold text-noir">{label}</span>
        </>
      ) : (
        <span className="flex flex-col items-center gap-1 p-2 text-center text-sm">
          <IconCamera width={28} height={28} className="text-sig" />
          <strong>{label}</strong>
          <small className="text-mute">Glissez ou touchez</small>
        </span>
      )}
    </label>
  );
}

export function PairEditor({ pair, index, canRemove, isSample, onChange, onRemove, onPhoto, onLimit }: {
  pair: EditPair;
  index: number;
  canRemove: boolean;
  isSample: boolean;
  onChange: (p: EditPair) => void;
  onRemove: () => void;
  onPhoto: (slot: "before" | "after", f: File) => void;
  onLimit: () => void;
}) {
  const afterSrc = pair.after?.src ?? (isSample ? SAMPLE_AFTER : null);

  const addDetail = (e: MouseEvent<HTMLButtonElement>) => {
    if (pair.details.length >= MAX_DETAILS) return onLimit();
    const r = e.currentTarget.getBoundingClientRect();
    // Au clavier, clientX/Y valent 0 : on place le point au centre.
    const keyboard = e.clientX === 0 && e.clientY === 0;
    const u = keyboard ? 0.5 : clamp01((e.clientX - r.left) / r.width);
    const v = keyboard ? 0.5 : clamp01((e.clientY - r.top) / r.height);
    onChange({ ...pair, details: [...pair.details, { u, v, label: `Détail ${pair.details.length + 1}` }] });
  };

  const setLabel = (j: number, label: string) =>
    onChange({ ...pair, details: pair.details.map((d, k) => (k === j ? { ...d, label } : d)) });
  const removeDetail = (j: number) => onChange({ ...pair, details: pair.details.filter((_, k) => k !== j) });

  return (
    <div className="mb-4 rounded border border-line bg-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="display m-0 text-2xl">Pièce {index + 1}</h2>
        {canRemove && <button type="button" onClick={onRemove} className="btn btn-sm">Retirer</button>}
      </div>
      <Field label="Nom de la pièce ou des travaux" value={pair.room} placeholder="Ex. Cuisine, Façade, Terrasse"
        onChange={(e) => onChange({ ...pair, room: e.target.value })} />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <PhotoDrop label="Avant" src={pair.before?.src ?? null} onFile={(f) => onPhoto("before", f)} />
        <PhotoDrop label="Après" src={pair.after?.src ?? null} onFile={(f) => onPhoto("after", f)} />
      </div>
      <p className="mb-3 mt-4 text-sm text-mute">
        {afterSrc
          ? `${pair.after ? "" : "Exemple. "}Touchez la photo après pour pointer jusqu'à ${MAX_DETAILS} détails. La vidéo zoomera dessus.`
          : "Ajoutez la photo après pour pointer les détails."}
      </p>
      {afterSrc && (
        <button type="button" onClick={addDetail} aria-label={`Ajouter un détail sur la photo après de la pièce ${index + 1}`}
          className="relative mx-auto block w-full max-w-[340px] cursor-crosshair overflow-hidden rounded border border-line-2 p-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- photo locale (blob) */}
          <img src={afterSrc} alt="" className="block w-full" />
          {pair.details.map((d, j) => (
            <span key={j} aria-hidden style={{ left: `${d.u * 100}%`, top: `${d.v * 100}%` }}
              className="absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-noir bg-sig text-sm font-extrabold text-noir shadow">
              {j + 1}
            </span>
          ))}
        </button>
      )}
      {pair.details.length > 0 && (
        <ol className="mt-3 grid list-none gap-2 p-0">
          {pair.details.map((d, j) => (
            <li key={j} className="flex items-center gap-2">
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-sig text-sm font-extrabold text-noir">{j + 1}</span>
              <input value={d.label} onChange={(e) => setLabel(j, e.target.value)} aria-label={`Nom du détail ${j + 1}`}
                className="min-h-11 flex-1 rounded border border-line-2 bg-[#121211] px-3 text-ink focus:border-sig focus:outline-none" />
              <button type="button" onClick={() => removeDetail(j)} aria-label={`Supprimer le détail ${j + 1}`}
                className="grid size-11 shrink-0 place-items-center rounded border border-line-2 text-mute hover:border-ink hover:text-ink">
                <IconCross width={18} height={18} />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
