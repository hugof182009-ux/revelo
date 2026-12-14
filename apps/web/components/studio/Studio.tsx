"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { brandKitToSettings, settingsToBrandKit } from "@/lib/brand-kit";
import { DEFAULT_SETTINGS, loadLogo, loadSettings, saveLogo, saveSettings, type SavedSettings } from "@/lib/brand-store";
import { takePendingPhotos } from "@/lib/pending-photos";
import type { Brand, VideoOptions } from "@/lib/render/types";
import { getBrowserSupabase } from "@/lib/supabase/client";
import type { BrandKitRow } from "@/lib/supabase/database.types";
import { SAMPLE_AFTER, SAMPLE_BEFORE, SAMPLE_DETAILS, loadFile, loadImage } from "@/lib/render/sample";
import { BrandPanel } from "./BrandPanel";
import { Field, Panel } from "./Field";
import { MAX_DETAILS, MAX_PAIRS, pairsForRender, usesSamples, type EditPair, type Samples } from "./model";
import { PairEditor } from "./PairEditor";
import { Preview } from "./Preview";
import { StylePanel } from "./StylePanel";

const TABS = [
  { id: "pieces", label: "Pièces" },
  { id: "marque", label: "Ma marque" },
  { id: "style", label: "Style" },
] as const;
type TabId = (typeof TABS)[number]["id"];

let nextId = 1;
const newPair = (details: EditPair["details"] = []): EditPair => ({ id: nextId++, before: null, after: null, room: "", details });

/** Réduit le logo (600 px max) avant de le garder sur l'appareil. */
async function shrinkLogo(file: File): Promise<string> {
  const img = await loadFile(file);
  const ratio = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * ratio);
  c.height = Math.round(img.naturalHeight * ratio);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}

/** Compte connecté : le kit de marque vient de la base et y est enregistré. */
export interface StudioAccount {
  workspaceId: string;
  brandKit: BrandKitRow | null;
}

type SaveState = "" | "local" | "compte" | "erreur";
const SAVE_LABEL: Record<SaveState, string> = {
  "": "",
  local: "Enregistré sur cet appareil.",
  compte: "Enregistré dans votre compte.",
  erreur: "Enregistrement dans le compte impossible. Vos réglages restent sur cet appareil.",
};

export function Studio({ account = null }: { account?: StudioAccount | null }) {
  const [tab, setTab] = useState<TabId>("pieces");
  const [settings, setSettings] = useState<SavedSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("");
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [pairs, setPairs] = useState<EditPair[]>(() => [newPair(SAMPLE_DETAILS.map((d) => ({ ...d })))]);
  const [samples, setSamples] = useState<Samples | null>(null);
  const [message, setMessage] = useState("");
  const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const remoteTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const settingsRef = useRef(settings);

  // Réglages, logo, photos d'exemple et photos venues de la page d'accueil.
  useEffect(() => {
    const local = loadSettings();
    const initial = account?.brandKit ? { ...local, ...brandKitToSettings(account.brandKit) } : local;
    settingsRef.current = initial;
    setSettings(initial);
    setHydrated(true);
    const logoData = loadLogo();
    if (logoData) loadImage(logoData).then(setLogo).catch(() => undefined);
    Promise.all([loadImage(SAMPLE_BEFORE), loadImage(SAMPLE_AFTER)]).then(([before, after]) => setSamples({ before, after }));

    const pending = takePendingPhotos();
    if (pending.before || pending.after) {
      Promise.all([pending.before && loadFile(pending.before), pending.after && loadFile(pending.after)])
        .then(([before, after]) => setPairs([{ ...newPair(), before: before || null, after: after || null }]))
        .catch(() => setMessage("Image illisible. Essayez une photo JPG ou PNG."));
    }
  }, []);

  const flash = (state: SaveState) => {
    setSaveState(state);
    clearTimeout(savedTimer.current);
    if (state !== "erreur") savedTimer.current = setTimeout(() => setSaveState(""), 1800);
  };

  const updateSettings = (patch: Partial<SavedSettings>) => {
    const next = { ...settingsRef.current, ...patch };
    settingsRef.current = next;
    setSettings(next);
    saveSettings(next);
    if (!account) return flash("local");

    clearTimeout(remoteTimer.current);
    remoteTimer.current = setTimeout(async () => {
      const { error } = await getBrowserSupabase()
        .from("brand_kits")
        .update(settingsToBrandKit(settingsRef.current))
        .eq("workspace_id", account.workspaceId);
      flash(error ? "erreur" : "compte");
    }, 800);
  };

  const onLogo = async (file: File) => {
    try {
      const data = await shrinkLogo(file);
      setLogo(await loadImage(data));
      saveLogo(data);
      setMessage("");
    } catch {
      setMessage("Logo illisible. Essayez un PNG ou JPG.");
    }
  };

  const updatePair = (id: number, next: EditPair) => setPairs((ps) => ps.map((p) => (p.id === id ? next : p)));

  const onPhoto = async (id: number, slot: "before" | "after", file: File) => {
    try {
      const img = await loadFile(file);
      setPairs((ps) => ps.map((p) => (p.id !== id ? p : { ...p, [slot]: img, details: slot === "after" ? [] : p.details })));
      setMessage("");
    } catch {
      setMessage("Image illisible. Essayez une photo JPG ou PNG.");
    }
  };

  const brand: Brand = useMemo(() => ({
    name: settings.name, phone: settings.phone, title: settings.title, hook: settings.hook,
    cta: settings.cta, site: settings.site, color: settings.color, logo,
  }), [settings, logo]);

  const opts: VideoOptions = useMemo(() => ({
    style: settings.style, transition: settings.trans, format: settings.format,
    pace: Number(settings.pace) || 1, watermark: settings.wm,
  }), [settings]);

  const renderPairs = useMemo(() => (samples ? pairsForRender(pairs, samples) : null), [pairs, samples]);
  const sample = usesSamples(pairs);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display m-0 text-[clamp(44px,7vw,72px)] leading-none">Studio</h1>
        <p className="m-0 text-mute">Vos photos restent sur cet appareil.</p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)]">
        <div className="order-2 lg:order-1">
          <div role="tablist" aria-label="Étapes" className="mb-4 grid grid-cols-3 gap-1 rounded border border-line bg-panel p-1">
            {TABS.map((t, i) => (
              <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls={`pane-${t.id}`}
                onClick={() => setTab(t.id)}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-[3px] text-[15px] font-extrabold ${tab === t.id ? "bg-sig text-noir" : "text-soft hover:text-ink"}`}>
                <span aria-hidden className={`grid size-6 place-items-center rounded-full text-xs ${tab === t.id ? "bg-noir text-sig" : "bg-panel-2"}`}>{i + 1}</span>
                {t.label}
              </button>
            ))}
          </div>

          <p role="status" className="m-0 text-sm text-sig empty:hidden">{message}</p>

          <form onSubmit={(e) => e.preventDefault()} autoComplete="off" aria-busy={!hydrated}>
            <div id="pane-pieces" role="tabpanel" aria-labelledby="tab-pieces" hidden={tab !== "pieces"}>
              <Panel title="Le projet">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Titre du projet" value={settings.title} onChange={(e) => updateSettings({ title: e.target.value })} />
                  <Field label="Phrase d'accroche" value={settings.hook} onChange={(e) => updateSettings({ hook: e.target.value })} />
                </div>
              </Panel>
              {pairs.map((p, i) => (
                <PairEditor key={p.id} pair={p} index={i} canRemove={pairs.length > 1} isSample={i === 0 && sample}
                  onChange={(next) => updatePair(p.id, next)}
                  onRemove={() => setPairs((ps) => ps.filter((x) => x.id !== p.id))}
                  onPhoto={(slot, f) => onPhoto(p.id, slot, f)}
                  onLimit={() => setMessage(`Maximum ${MAX_DETAILS} détails par pièce.`)} />
              ))}
              {pairs.length < MAX_PAIRS && (
                <button type="button" className="btn btn-sm" onClick={() => setPairs((ps) => [...ps, newPair()])}>Ajouter une pièce</button>
              )}
            </div>
            <div id="pane-marque" role="tabpanel" aria-labelledby="tab-marque" hidden={tab !== "marque"}>
              <BrandPanel settings={settings} logoSrc={logo?.src ?? null} savedLabel={SAVE_LABEL[saveState]} onChange={updateSettings} onLogo={onLogo} />
            </div>
            <div id="pane-style" role="tabpanel" aria-labelledby="tab-style" hidden={tab !== "style"}>
              <StylePanel settings={settings} onChange={updateSettings} />
            </div>
          </form>
        </div>

        <div className="order-1 lg:order-2">
          <Preview pairs={renderPairs} brand={brand} opts={opts} isSample={sample} />
        </div>
      </div>
    </div>
  );
}
