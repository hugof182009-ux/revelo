"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_SETTINGS } from "@/lib/brand-store";
import { VideoRenderer, fontsReady, readFonts } from "@/lib/render/renderer";
import { SAMPLE_AFTER, SAMPLE_BEFORE, SAMPLE_DETAILS, loadImage } from "@/lib/render/sample";
import type { SegmentKind } from "@/lib/render/timeline";

const STEPS: { kind: SegmentKind; title: string; text: string }[] = [
  { kind: "intro", title: "L'accroche", text: "Votre titre et votre phrase ouvrent la vidéo. On sait tout de suite de quel chantier on parle." },
  { kind: "before", title: "Avant", text: "La photo du début, prise avec votre téléphone. Rien d'autre à préparer." },
  { kind: "transition", title: "Le volet", text: "Un volet balaie l'image : l'avant devient l'après en une seconde." },
  { kind: "after", title: "Après", text: "Le résultat en plein écran, avec un léger mouvement de caméra." },
  { kind: "detail", title: "Les détails", text: "Vous touchez la photo là où le travail se voit. La caméra zoome et le nomme : douche à l'italienne, niche carrelée." },
  { kind: "split", title: "Côte à côte", text: "Avant et après sur le même écran, pour ceux qui arrivent en cours de route." },
  { kind: "end", title: "Votre numéro", text: "La vidéo finit sur votre nom, votre numéro et votre appel à l'action. Celui qui a aimé sait qui appeler." },
];

/**
 * « Comment ça marche » : la vraie vidéo d'exemple avance image par image avec le défilement,
 * et l'étape correspondante s'affiche à côté. Sans animation demandée : une image fixe et la liste.
 */
export function ScrollFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState<SegmentKind>("intro");
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(reduced);
    let alive = true;
    let raf = 0;
    let cleanup = () => {};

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

      if (reduced) {
        r.draw(r.splitTime);
        return;
      }

      const draw = () => {
        raf = 0;
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const travel = el.offsetHeight - window.innerHeight;
        const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, travel)));
        const t = p * (r.duration - 0.001);
        r.draw(t);
        setActive(r.segmentAt(t).segment.kind);
      };
      const onScroll = () => { if (!raf) raf = requestAnimationFrame(draw); };
      draw();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      cleanup = () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        cancelAnimationFrame(raf);
      };
    })();

    return () => { alive = false; cleanup(); };
  }, []);

  const index = STEPS.findIndex((s) => s.kind === active);
  const step = STEPS[index] ?? STEPS[0]!;

  return (
    <section id="comment" ref={sectionRef} aria-labelledby="film-title" className={`blueprint relative border-y border-line ${reduce ? "py-22" : "h-[460vh]"}`}>
      <div className={`${reduce ? "" : "sticky top-0 h-svh content-center pb-24 pt-[72px] md:pb-10 md:pt-16"} mx-auto grid max-w-[1240px] items-center gap-5 px-5 md:grid-cols-[1fr_minmax(0,360px)] md:gap-14`}>
        <div className="order-2 md:order-1">
          <p className="mono m-0 mb-2 text-[12px] text-sig md:mb-3 md:text-[13px]">Comment ça marche{reduce ? "" : " · faites défiler"}</p>
          <h2 id="film-title" className="display m-0 mb-4 max-w-[20ch] text-[clamp(26px,4vw,52px)] leading-[1.08] md:mb-6">
            Une vidéo de 18 secondes, construite pour vous
          </h2>

          {reduce ? (
            <ol className="m-0 grid list-none gap-4 p-0">
              {STEPS.map((s, i) => (
                <li key={s.kind} className="grid grid-cols-[3rem_1fr] gap-3">
                  <span className="mono pt-1 text-sig">{String(i + 1).padStart(2, "0")}</span>
                  <span><strong className="block text-lg">{s.title}</strong><span className="text-soft">{s.text}</span></span>
                </li>
              ))}
            </ol>
          ) : (
            <>
              <div aria-live="polite" className="min-h-[7.5rem] md:min-h-[11rem]">
                <p className="m-0 flex items-baseline gap-4">
                  <span className="display text-[clamp(40px,7vw,96px)] leading-none text-sig">{String(index + 1).padStart(2, "0")}</span>
                  <span className="display text-[clamp(24px,3.4vw,44px)] leading-none">{step.title}</span>
                </p>
                <p className="m-0 mt-2 max-w-[46ch] text-[15px] text-soft md:mt-3 md:text-lg">{step.text}</p>
              </div>
              <ol aria-hidden className="m-0 mt-4 flex list-none gap-1.5 p-0">
                {STEPS.map((s, i) => (
                  <li key={s.kind} className={`h-1.5 flex-1 rounded-sm transition-colors ${i <= index ? "bg-sig" : "bg-line-2"}`} />
                ))}
              </ol>
            </>
          )}
        </div>

        <div className="order-1 md:order-2">
          <div className="mx-auto w-[min(100%,calc((100svh-26rem)*0.5625))] rounded-[30px] bg-black p-2 shadow-[0_30px_60px_rgba(0,0,0,.5),0_0_0_1px_#2a2a27] md:w-full md:max-w-[340px] md:rounded-[34px] md:p-2.5">
            <canvas ref={canvasRef} width={1080} height={1920} role="img"
              aria-label="Vidéo d'exemple d'une salle de bain, qui avance avec le défilement de la page"
              className="block aspect-[9/16] w-full rounded-[23px] bg-black md:rounded-[25px]" />
          </div>
        </div>
      </div>
    </section>
  );
}
