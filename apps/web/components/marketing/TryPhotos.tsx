"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { IconArrow, IconCamera } from "@/components/ui/icons";
import { setPendingPhotos } from "@/lib/pending-photos";

type Slot = "before" | "after";

/** Deux photos du visiteur → le studio s'ouvre avec sa vidéo. Rien n'est envoyé. */
export function TryPhotos() {
  const router = useRouter();
  const [files, setFiles] = useState<Partial<Record<Slot, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<Slot, string>>>({});

  const pick = (slot: Slot) => (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFiles((x) => ({ ...x, [slot]: f }));
    setPreviews((x) => ({ ...x, [slot]: URL.createObjectURL(f) }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setPendingPhotos(files);
    router.push("/studio");
  };

  const slot = (key: Slot, label: string) => (
    <label className={`relative grid aspect-[4/3] cursor-pointer place-items-center overflow-hidden rounded border-2 border-dashed border-line-2 bg-panel-2 transition-colors hover:border-sig focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-sig`}>
      <input type="file" accept="image/*" className="absolute inset-0 z-10 size-full cursor-pointer opacity-0" onChange={pick(key)} />
      {previews[key] ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (blob) */}
          <img src={previews[key]} alt={`Votre ${label.toLowerCase()}`} className="absolute inset-0 size-full object-cover" />
          <span className="absolute left-1.5 top-1.5 z-[1] rounded bg-sig px-2 py-0.5 text-xs font-extrabold text-noir">{label}</span>
        </>
      ) : (
        <span className="flex flex-col items-center gap-1 p-1.5 text-center text-sm font-extrabold">
          <IconCamera width={28} height={28} className="text-sig" />{label}
        </span>
      )}
    </label>
  );

  return (
    <form onSubmit={submit} aria-labelledby="try-title" className="mt-8 rounded border border-line bg-panel p-4.5">
      <p id="try-title" className="mb-3 mt-0 text-[15px] text-soft"><b className="text-sig">À vous :</b> deux photos de votre téléphone, et votre vidéo est prête. Sans inscription.</p>
      <div className="mb-3.5 grid grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)] items-center gap-2">
        {slot("before", "Photo avant")}
        <IconArrow width={24} height={24} className="mx-auto text-sig" />
        {slot("after", "Photo après")}
      </div>
      <button type="submit" className="btn btn-primary w-full">Créer ma vidéo gratuite</button>
    </form>
  );
}
