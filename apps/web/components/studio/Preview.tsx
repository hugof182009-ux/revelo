"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconCheck, IconPause, IconPlay } from "@/components/ui/icons";
import { canRecord, downloadBlob, recordCanvas, slugFileName, type Recording } from "@/lib/render/recorder";
import { FORMAT_SIZE, VideoRenderer, fontsReady, readFonts } from "@/lib/render/renderer";
import type { Brand, RenderPair, VideoOptions } from "@/lib/render/types";

const fmt = (s: number) => s.toLocaleString("fr-BE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Aperçu en boucle, curseur de lecture, création de la vidéo et de l'image fixe. */
export function Preview({ pairs, brand, opts, isSample, beforeRecord, quotaLabel }: {
  pairs: RenderPair[] | null;
  brand: Brand;
  opts: VideoOptions;
  isSample: boolean;
  /** Réserve la vidéo auprès du compte ; renvoie un message si elle est refusée. */
  beforeRecord?: (duration: number) => Promise<string | null>;
  /** Vidéos restantes ce mois-ci, si l'offre est limitée. */
  quotaLabel?: string | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<VideoRenderer | null>(null);
  const timeRef = useRef(0);
  const pausedRef = useRef(false);
  const busyRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const firstSceneRef = useRef(true);

  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(1);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<(Recording & { url: string }) | null>(null);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { busyRef.current = busy; }, [busy]);

  // Création du moteur de rendu une fois les polices chargées.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fonts = readFonts();
    let alive = true;
    fontsReady(fonts).then(() => {
      if (!alive) return;
      rendererRef.current = new VideoRenderer(canvas, fonts);
      setReady(true);
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    return () => { alive = false; };
  }, []);

  // Mise à jour de la scène à chaque modification.
  useEffect(() => {
    const r = rendererRef.current;
    if (!ready || !r || !pairs || busyRef.current) return;
    r.setScene(pairs, brand, opts);
    setDuration(r.duration);
    if (firstSceneRef.current && pausedRef.current) timeRef.current = r.splitTime;
    firstSceneRef.current = false;
    timeRef.current = Math.min(timeRef.current, r.duration - 0.001);
    r.draw(timeRef.current);
  }, [ready, pairs, brand, opts]);

  // Boucle de lecture.
  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const loop = (now: number) => {
      const r = rendererRef.current;
      // Les photos d'exemple peuvent arriver après les polices : on attend la scène.
      if (r?.hasScene && !busyRef.current) {
        if (!pausedRef.current) timeRef.current = (timeRef.current + (now - last) / 1000) % r.duration;
        r.draw(timeRef.current);
        if (now - lastUi > 100) { setTime(timeRef.current); lastUi = now; }
      }
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const seek = (value: number) => {
    timeRef.current = (value / 1000) * duration;
    setTime(timeRef.current);
  };

  const fileBase = slugFileName(brand.name);

  const makeVideo = async () => {
    const r = rendererRef.current;
    const canvas = canvasRef.current;
    if (!r?.hasScene || !canvas || busy) return;
    if (!canRecord()) {
      setStatus("Ce navigateur ne peut pas créer la vidéo. Essayez Chrome ou Safari à jour.");
      return;
    }
    setBusy(true);
    if (beforeRecord) {
      setStatus("Vérification de votre offre…");
      const refused = await beforeRecord(r.duration);
      if (refused) {
        setStatus(refused);
        setBusy(false);
        return;
      }
    }
    setResult(null);
    setProgress(0);
    setStatus("Création de la vidéo… gardez cet onglet ouvert.");
    try {
      const rec = await recordCanvas(canvas, r.duration, (t) => r.draw(t), setProgress);
      setResult({ ...rec, url: URL.createObjectURL(rec.blob) });
      setStatus(rec.extension === "webm"
        ? "Vidéo prête (WebM). Pour un MP4, utilisez Safari ou un Chrome récent."
        : `Vidéo prête : MP4, ${Math.round(r.duration)} secondes.`);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    } catch {
      setStatus("Impossible de créer la vidéo dans ce navigateur.");
    } finally {
      setBusy(false);
    }
  };

  const makeStill = async () => {
    const r = rendererRef.current;
    const canvas = canvasRef.current;
    if (!r || !canvas || busy) return;
    if (!r.hasScene) return;
    const keep = timeRef.current;
    r.draw(r.splitTime);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
    r.draw(keep);
    if (blob) downloadBlob(blob, `${fileBase}-avant-apres.png`);
  };

  const { w, h } = FORMAT_SIZE[opts.format];

  return (
    <section aria-label="Aperçu et export" className="lg:sticky lg:top-24">
      <div className="mx-auto max-w-[340px] rounded-[34px] bg-black p-2.5 shadow-[0_30px_60px_rgba(0,0,0,.5),0_0_0_1px_#2a2a27]">
        <canvas ref={canvasRef} width={w} height={h} style={{ aspectRatio: `${w} / ${h}` }}
          className="block w-full rounded-[25px] bg-black" role="img" aria-label="Aperçu de votre vidéo" />
      </div>

      <div className="mx-auto mt-3 flex max-w-[340px] items-center gap-3">
        <button type="button" onClick={() => setPaused((p) => !p)} disabled={busy} aria-label={paused ? "Lire l'aperçu" : "Mettre l'aperçu en pause"}
          className="btn btn-sm size-11 shrink-0 p-0">
          {paused ? <IconPlay width={18} height={18} /> : <IconPause width={18} height={18} />}
        </button>
        <input type="range" min={0} max={1000} value={Math.round((time / duration) * 1000)} disabled={busy}
          onChange={(e) => seek(Number(e.target.value))} aria-label="Position dans la vidéo"
          aria-valuetext={`${fmt(time)} secondes sur ${fmt(duration)}`} className="flex-1 accent-[#FFC400]" />
        <span className="w-24 shrink-0 text-right text-sm tabular-nums text-mute">{fmt(time)} / {Math.round(duration)} s</span>
      </div>

      {isSample && <p className="mx-auto mt-2 max-w-[340px] text-center text-sm text-mute">Photos d'exemple. Ajoutez les vôtres dans l'onglet Pièces.</p>}

      <div className="mx-auto mt-4 grid max-w-[340px] gap-2.5">
        <button type="button" onClick={makeVideo} disabled={busy || !ready} className="btn btn-primary min-h-14 text-base">
          {busy ? "Création en cours…" : "Créer la vidéo"}
        </button>
        <button type="button" onClick={makeStill} disabled={busy || !ready} className="btn">Image avant/après</button>
      </div>

      {quotaLabel && <p className="mx-auto mb-0 mt-2 max-w-[340px] text-center text-sm text-mute">{quotaLabel}</p>}

      {busy && (
        <div className="mx-auto mt-3 h-2 max-w-[340px] overflow-hidden rounded bg-panel-2" role="progressbar" aria-label="Création de la vidéo" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <i className="block h-full bg-sig transition-[width]" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      <p role="status" className="mx-auto mt-2 max-w-[340px] text-center text-sm text-soft">{status}</p>

      {result && (
        <div ref={resultRef} className="mx-auto mt-4 max-w-[340px]">
          <h3 className="display mb-3 mt-0 text-2xl">Votre vidéo est prête</h3>
          <video src={result.url} controls playsInline loop className="block w-full rounded-xl bg-black" />
          <button type="button" onClick={() => downloadBlob(result.blob, `${fileBase}.${result.extension}`)} className="btn btn-primary mt-3 w-full">
            Enregistrer la vidéo
          </button>
          <div className="mt-5 rounded border border-line bg-panel p-5" role="region" aria-label="Conseils de publication">
            <h3 className="m-0 mb-3 flex items-center gap-2.5 text-lg font-extrabold">
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-sig text-noir"><IconCheck width={18} height={18} /></span>
              Et maintenant ?
            </h3>
            <ol className="m-0 grid gap-1.5 pl-5 text-soft">
              <li>Publiez le jour même, en Reel et en Story.</li>
              <li>Ajoutez un son tendance dans Instagram ou TikTok.</li>
              <li>Écrivez la ville en légende : « Salle de bain à Waterloo ».</li>
            </ol>
            {opts.watermark && (
              <p className="mb-0 mt-4 text-sm text-mute">
                Retirez le filigrane et ajoutez votre logo avec <Link href="/#tarifs" className="font-bold text-sig underline">Révélo Pro</Link>.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
