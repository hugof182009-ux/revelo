import Link from "next/link";
import { IconCard, IconPhone, IconTimer } from "@/components/ui/icons";
import { DemoPhone } from "./DemoPhone";
import { SplitTitle } from "./SplitTitle";

export const GUARANTEES = [
  { icon: IconCard, text: "Sans carte bancaire" },
  { icon: IconPhone, text: "Vos photos de téléphone suffisent" },
  { icon: IconTimer, text: "Prête en 3 minutes" },
] as const;

const CALLOUTS = [
  { top: "13%", text: "Titre du chantier" },
  { top: "47%", text: "Avant / après" },
  { top: "80%", text: "Votre numéro" },
] as const;

/** Le produit dessiné comme un plan : cotes et repères autour de la vraie vidéo. */
function PhoneDrawing() {
  return (
    <div className="relative mx-auto w-full max-w-[340px] pl-10 pt-10 lg:pl-14 lg:pt-12">
      <div aria-hidden className="dim-h left-10 right-0 top-3 lg:left-14 lg:top-4">
        <span className="dim-label mono left-1/2 -top-3 -translate-x-1/2 text-[11px] text-sig">1080 px</span>
      </div>
      <div aria-hidden className="dim-v bottom-12 left-3 top-10 lg:left-4 lg:top-12">
        <span className="dim-label mono -left-3 top-1/2 -translate-y-1/2 -rotate-90 text-[11px] text-sig">1920 px · 9:16</span>
      </div>
      <div className="relative">
        <DemoPhone />
        <ul aria-hidden className="absolute -right-48 top-0 hidden h-[calc(100%-3rem)] w-44 list-none p-0 xl:block">
          {CALLOUTS.map((c) => (
            <li key={c.text} className="absolute left-0 flex items-center gap-2" style={{ top: c.top }}>
              <span className="h-px w-8 bg-sig" />
              <span className="mono text-[11px] text-soft">{c.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="blueprint relative isolate overflow-hidden">
      <div className="mx-auto grid min-h-[calc(100svh-82px)] max-w-[1240px] items-center gap-12 px-5 pb-16 pt-10 lg:grid-cols-[1.1fr_.9fr] lg:pt-6">
        <div>
          <p className="mono enter m-0 mb-6 inline-flex items-center gap-3 text-sig">
            <span aria-hidden className="h-px w-10 bg-sig" />Pour les artisans du bâtiment · Belgique
          </p>
          <SplitTitle
            id="hero-title"
            className="display m-0 mb-7 text-[clamp(56px,7.8vw,114px)] leading-[1.13]"
            lines={[{ text: "Deux photos." }, { text: "Une vidéo." }, { text: "Des devis.", accent: true }]}
          />
          <p className="enter mb-9 max-w-[54ch] text-lg text-soft md:text-xl" style={{ ["--d" as string]: "450ms" }}>
            Révélo transforme les photos avant/après de vos chantiers en vidéo verticale pour Instagram, TikTok et
            Facebook, avec vos plus beaux détails et votre numéro à la fin.
          </p>
          <div className="enter flex flex-wrap gap-3" style={{ ["--d" as string]: "600ms" }}>
            <Link href="/studio" className="btn btn-primary min-h-14 px-7 text-base">Créer ma vidéo gratuite</Link>
            <a href="#comment" className="btn min-h-14 px-7 text-base">Voir comment ça marche</a>
          </div>
          <ul className="enter mt-7 flex list-none flex-wrap gap-x-6 gap-y-2.5 p-0" style={{ ["--d" as string]: "750ms" }}>
            {GUARANTEES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 text-[15px] font-semibold text-soft">
                <Icon width={20} height={20} className="shrink-0 text-sig" />{text}
              </li>
            ))}
          </ul>
        </div>
        <div className="enter" style={{ ["--d" as string]: "250ms" }}>
          <PhoneDrawing />
        </div>
      </div>
    </section>
  );
}
