import Image from "next/image";
import Link from "next/link";
import { IconCard, IconPhone, IconTimer } from "@/components/ui/icons";
import { DemoPhone } from "./DemoPhone";
import { SplitTitle } from "./SplitTitle";

export const GUARANTEES = [
  { icon: IconCard, text: "Sans carte bancaire" },
  { icon: IconPhone, text: "Vos photos restent sur votre téléphone" },
  { icon: IconTimer, text: "Prête en 3 minutes" },
] as const;

export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-[#0b0b0a]">
      <Image src="/images/hero-atelier.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[62%_40%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(11,11,10,.88),rgba(11,11,10,.95)_60%,#121211)] lg:bg-[linear-gradient(90deg,rgba(11,11,10,.96)_0%,rgba(11,11,10,.86)_36%,rgba(11,11,10,.35)_66%,rgba(11,11,10,.55)_100%),linear-gradient(0deg,#121211_0%,rgba(18,18,17,0)_26%)]" />
      <div className="mx-auto grid max-w-[1240px] items-center gap-14 px-5 pb-20 pt-9 lg:grid-cols-[1.1fr_.9fr] lg:pt-14">
        <div>
          <SplitTitle
            id="hero-title"
            className="display mb-6 text-[clamp(44px,11vw,112px)] leading-[1.14]"
            lines={[{ text: "Plus de demandes" }, { text: "de devis" }, { text: "grâce à vos chantiers.", accent: true }]}
          />
          <p className="enter mb-8 max-w-[60ch] text-xl text-soft" style={{ ["--d" as string]: "450ms" }}>
            Pour les artisans du bâtiment. Deux photos de chantier. Trois minutes. Une vidéo pro pour Instagram, TikTok
            et Facebook, avec vos plus beaux détails et votre numéro à la fin.
          </p>
          <div className="enter flex flex-wrap gap-3" style={{ ["--d" as string]: "600ms" }}>
            <Link href="/studio" className="btn btn-primary min-h-14 px-7 text-base">Créer ma vidéo gratuite</Link>
            <a href="#exemple" className="btn min-h-14 px-7 text-base">Voir un exemple</a>
          </div>
          <ul className="enter mt-5 flex flex-wrap gap-x-6 gap-y-2.5" style={{ ["--d" as string]: "750ms" }}>
            {GUARANTEES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 text-[15px] font-semibold text-soft">
                <Icon width={20} height={20} className="shrink-0 text-sig" />{text}
              </li>
            ))}
          </ul>
        </div>
        <div className="enter" style={{ ["--d" as string]: "250ms" }}>
          <DemoPhone />
        </div>
      </div>
    </section>
  );
}
