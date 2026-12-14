import Link from "next/link";
import { GUARANTEES } from "./Hero";

export function FinalCta() {
  return (
    <section aria-labelledby="final-title" className="bg-sig text-noir">
      <div aria-hidden className="hazard-dark h-3.5" />
      <div className="mx-auto max-w-[1240px] px-5 py-22 text-center">
        <h2 id="final-title" className="display mx-auto mb-8 max-w-[16ch] text-[clamp(44px,8vw,96px)] leading-[1.12]">
          Votre prochain chantier mérite d'être{" "}
          <span className="relative inline-block">vu.<span aria-hidden className="absolute inset-x-0 -bottom-1 h-2.5 rounded-sm bg-noir" /></span>
        </h2>
        <Link href="/studio" className="btn btn-dark min-h-14 px-8 text-base">Créer ma première vidéo, c'est gratuit</Link>
        <ul className="mt-7 flex list-none flex-wrap justify-center gap-x-6 gap-y-2.5 p-0">
          {GUARANTEES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 text-[15px] font-bold"><Icon width={20} height={20} className="shrink-0" />{text}</li>
          ))}
        </ul>
      </div>
      <div aria-hidden className="hazard-dark h-3.5" />
    </section>
  );
}
