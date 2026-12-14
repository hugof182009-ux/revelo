"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { brandKitToSettings, settingsToBrandKit } from "@/lib/brand-kit";
import { DEFAULT_SETTINGS, loadLogo, loadSettings, saveLogo, saveSettings, type SavedSettings } from "@/lib/brand-store";
import { takePendingPhotos } from "@/lib/pending-photos";
import { applyPlan, getPlan, quotaErrorMessage } from "@/lib/plans";
import type { PlanId } from "@/lib/supabase/database.types";
import type { Brand, VideoOptions } from "@/lib/render/types";
import { getBrowserSupabase } from "@/lib/supabase/client";
import type { BrandKitRow } from "@/lib/supabase/database.types";
import { SAMPLE_AFTER, SAMPLE_BEFORE, SAMPLE_DETAILS, loadFile, loadImage } from "@/lib/render/sample";
import { BrandPanel } from "./BrandPanel";
import { hydrateProject, saveLogo as saveLogoToAccount, saveProject, type LoadedProject } from "./cloud";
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
const newId = () => nextId++;
const newPair = (details: EditPair["details"] = []): EditPair => ({
  id: newId(), before: null, after: null, beforePath: null, afterPath: null, room: "", details,
});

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
  /** Lien signé temporaire vers le logo du compte. */
  logoUrl: string | null;
}

type ProjectState = { status: "idle" | "saving" | "saved" | "error"; message: string };

type SaveState = "" | "local" | "compte" | "erreur";
const SAVE_LABEL: Record<SaveState, string> = {
  "": "",
  local: "Enregistré sur cet appareil.",
  compte: "Enregistré dans votre compte.",
  erreur: "Enregistrement dans le compte impossible. Vos réglages restent sur cet appareil.",
};

export function Studio({ account = null, project = null, signInHref = null, planId = "gratuit" }: {
  /** Offre de l'espace ; « gratuit » sans compte. */
  planId?: PlanId;
  account?: StudioAccount | null;
  project?: LoadedProject | null;
  /** Lien vers la connexion quand les comptes sont ouverts et que personne n'est connecté. */
  signInHref?: string | null;
}) {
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
  const [projectId, setProjectId] = useState<string | null>(project?.id ?? null);
  const [projectState, setProjectState] = useState<ProjectState>({ status: "idle", message: "" });
  const savedFilesRef = useRef<string[]>(
    project?.pairs.flatMap((p) => [p.before?.path, p.after?.path]).filter((x): x is string => Boolean(x)) ?? [],
  );
  const logoPathRef = useRef<string | null>(account?.brandKit?.logo_path ?? null);

  // Réglages, logo, photos d'exemple et photos venues de la page d'accueil.
  useEffect(() => {
    const local = loadSettings();
    let initial = account?.brandKit ? { ...local, ...brandKitToSettings(account.brandKit) } : local;
    if (project) initial = { ...initial, title: project.title, hook: project.hook };
    settingsRef.current = initial;
    setSettings(initial);
    setHydrated(true);
    const logoSrc = account?.logoUrl ?? loadLogo();
    if (logoSrc) loadImage(logoSrc).then(setLogo).catch(() => undefined);
    Promise.all([loadImage(SAMPLE_BEFORE), loadImage(SAMPLE_AFTER)]).then(([before, after]) => setSamples({ before, after }));

    if (project) {
      hydrateProject(project, newId)
        .then((loaded) => setPairs(loaded.length ? loaded : [newPair()]))
        .catch(() => setMessage("Certaines photos du chantier n'ont pas pu être chargées."));
      return;
    }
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
    let img: HTMLImageElement;
    try {
      const data = await shrinkLogo(file);
      img = await loadImage(data);
      setLogo(img);
      saveLogo(data);
      setMessage("");
    } catch {
      setMessage("Logo illisible. Essayez un PNG ou JPG.");
      return;
    }
    if (!account) return;
    try {
      logoPathRef.current = await saveLogoToAccount(account.workspaceId, img, logoPathRef.current);
      flash("compte");
    } catch {
      flash("erreur");
    }
  };

  const onSaveProject = async () => {
    if (!account || projectState.status === "saving") return;
    if (!pairs.some((p) => p.before || p.after)) {
      setProjectState({ status: "error", message: "Ajoutez au moins une photo avant d'enregistrer." });
      return;
    }
    setProjectState({ status: "saving", message: "Envoi des photos…" });
    try {
      const result = await saveProject({
        workspaceId: account.workspaceId, projectId, title: settingsRef.current.title, hook: settingsRef.current.hook,
        pairs, previousFiles: savedFilesRef.current,
      });
      savedFilesRef.current = result.files;
      setProjectId(result.projectId);
      // Les photos envoyées gardent leur chemin ; on ne touche pas aux pièces modifiées pendant l'envoi.
      setPairs((current) => current.map((p) => {
        const saved = result.pairs.find((x) => x.id === p.id);
        if (!saved) return p;
        return {
          ...p,
          beforePath: p.before === saved.before ? saved.beforePath : p.beforePath,
          afterPath: p.after === saved.after ? saved.afterPath : p.afterPath,
        };
      }));
      window.history.replaceState(null, "", `/studio?chantier=${result.projectId}`);
      const time = new Date().toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" });
      setProjectState({ status: "saved", message: `Chantier enregistré à ${time}.` });
    } catch {
      setProjectState({ status: "error", message: "Enregistrement impossible. Vérifiez votre connexion et réessayez." });
    }
  };

  const updatePair = (id: number, next: EditPair) => setPairs((ps) => ps.map((p) => (p.id === id ? next : p)));

  const onPhoto = async (id: number, slot: "before" | "after", file: File) => {
    try {
      const img = await loadFile(file);
      setPairs((ps) => ps.map((p) => (p.id !== id ? p : { ...p, [slot]: img, [`${slot}Path`]: null, details: slot === "after" ? [] : p.details })));
      setMessage("");
    } catch {
      setMessage("Image illisible. Essayez une photo JPG ou PNG.");
    }
  };

  const plan = getPlan(planId);
  const applied = useMemo(
    () => applyPlan(plan, { watermark: settings.wm, format: settings.format, logo }),
    [plan, settings.wm, settings.format, logo],
  );

  const brand: Brand = useMemo(() => ({
    name: settings.name, phone: settings.phone, title: settings.title, hook: settings.hook,
    cta: settings.cta, site: settings.site, color: settings.color, logo: applied.logo,
  }), [settings, applied.logo]);

  const opts: VideoOptions = useMemo(() => ({
    style: settings.style, transition: settings.trans, format: applied.format,
    pace: Number(settings.pace) || 1, watermark: applied.watermark,
  }), [settings.style, settings.trans, settings.pace, applied.format, applied.watermark]);

  // Vidéos restantes ce mois-ci (comptes en offre limitée).
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    if (!account || plan.videosPerMonth === null) return;
    getBrowserSupabase().rpc("video_quota", { ws: account.workspaceId }).then(({ data }) => {
      const left = (data as { remaining?: number | null } | null)?.remaining;
      if (typeof left === "number") setRemaining(left);
    });
  }, [account, plan.videosPerMonth]);

  const beforeRecord = account
    ? async (duration: number): Promise<string | null> => {
        const { data, error } = await getBrowserSupabase().rpc("record_video", {
          ws: account.workspaceId, project: projectId, video_format: opts.format, duration, wants_watermark: opts.watermark,
        });
        if (error) return quotaErrorMessage(error.message);
        const left = (data as { remaining?: number | null } | null)?.remaining;
        setRemaining(typeof left === "number" ? left : null);
        return null;
      }
    : undefined;

  const quotaLabel = remaining === null ? null
    : remaining === 0 ? "Plus de vidéo gratuite ce mois-ci."
    : `Il vous reste ${remaining} vidéo${remaining > 1 ? "s" : ""} gratuite${remaining > 1 ? "s" : ""} ce mois-ci.`;

  const renderPairs = useMemo(() => (samples ? pairsForRender(pairs, samples) : null), [pairs, samples]);
  const sample = usesSamples(pairs);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display m-0 text-[clamp(44px,7vw,72px)] leading-none">Studio</h1>
        <p className="m-0 text-mute">
          {account ? "Vos chantiers sont enregistrés dans votre compte." : "Vos photos restent sur cet appareil."}
        </p>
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
                {account && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button type="button" onClick={onSaveProject} disabled={projectState.status === "saving"} className="btn btn-primary btn-sm">
                      {projectState.status === "saving" ? "Enregistrement…" : projectId ? "Enregistrer les modifications" : "Enregistrer le chantier"}
                    </button>
                    <p role="status" className={`m-0 text-sm ${projectState.status === "error" ? "text-sig" : "text-mute"}`}>{projectState.message}</p>
                  </div>
                )}
                {!account && signInHref && (
                  <p className="mb-0 mt-4 text-sm text-mute">
                    <Link href={signInHref} className="font-bold text-sig underline">Connectez-vous</Link> pour garder vos chantiers et les retrouver sur tous vos appareils.
                  </p>
                )}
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
              <BrandPanel settings={settings} logoInVideo={plan.logo} logoSrc={logo?.src ?? null} savedLabel={SAVE_LABEL[saveState]} onChange={updateSettings} onLogo={onLogo} />
            </div>
            <div id="pane-style" role="tabpanel" aria-labelledby="tab-style" hidden={tab !== "style"}>
              <StylePanel settings={settings} plan={plan} onChange={updateSettings} />
            </div>
          </form>
        </div>

        <div className="order-1 lg:order-2">
          <Preview pairs={renderPairs} brand={brand} opts={opts} isSample={sample} beforeRecord={beforeRecord} quotaLabel={quotaLabel} />
        </div>
      </div>
    </div>
  );
}
