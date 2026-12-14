"use client";

import { useEffect, useRef, useState } from "react";
import { IconPause, IconPlay } from "@/components/ui/icons";
import { DEFAULT_SETTINGS } from "@/lib/brand-store";
import { VideoRenderer, fontsReady, readFonts } from "@/lib/render/renderer";
import { SAMPLE_AFTER, SAMPLE_BEFORE, SAMPLE_DETAILS, loadImage } from "@/lib/render/sample";

/** Vidéo d'exemple qui tourne en boucle dans le téléphone du haut de page. */
export function DemoPhone() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) setPaused(true);
    let raf = 0;
    let alive = true;
    (async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const fonts = readFonts();
      const [before, after] = await Promise.all([loadImage(SAMPLE_BEFORE), loadImage(SAMPLE_AFTER), fontsReady(fonts)]);
      if (!alive) return;
      const r = new VideoRenderer(canvas, fonts);
      const s = DEFAULT_SETTINGS;
      r.setScene(
        [{ before, after, room: "", details: SAMPLE_DETAILS }],
        { name: s.name, phone: s.phone, title: s.title, hook: s.hook, cta: s.cta, site: s.site, color: s.color, logo: null },
        { style: "chantier", transition: "volet", format: "916", pace: 1, watermark: true },
      );
      let t = reduce ? r.splitTime : 0;
      let last = performance.now();
      const loop = (now: number) => {
        if (!pausedRef.current) t = (t + (now - last) / 1000) % r.duration;
        last = now;
        r.draw(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    })();
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <div aria-hidden className="pointer-events-none absolute -left-[170px] top-[9%] z-10 hidden -rotate-6 flex-col items-end text-sig xl:flex">
        <span className="text-right font-hand text-2xl leading-tight">Votre chantier,<br />en vidéo</span>
        <svg viewBox="0 0 120 90" width="92" height="70" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 10 C 40 6, 78 18, 96 58" /><path d="M80 52 L 97 62 L 104 42" />
        </svg>
      </div>
      <div className="mx-auto max-w-[340px] rounded-[34px] bg-black p-2.5 shadow-[0_30px_60px_rgba(0,0,0,.5),0_0_0_1px_#2a2a27]">
        <canvas ref={canvasRef} width={1080} height={1920} className="block aspect-[9/16] w-full rounded-[25px] bg-black" aria-label="Exemple de vidéo avant/après d'une salle de bain, en lecture" role="img" />
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="mx-auto mt-2 flex min-h-11 items-center gap-2 text-sm font-semibold text-mute hover:text-ink"
      >
        {paused ? <IconPlay width={16} height={16} /> : <IconPause width={16} height={16} />}
        {paused ? "Relancer l'exemple" : "Mettre l'exemple en pause"}
      </button>
    </div>
  );
}
