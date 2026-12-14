import Image from "next/image";
import Link from "next/link";
import { GUARANTEES } from "./Hero";

export function FinalCta() {
  return (
    <section aria-labelledby="final-title" className="grid bg-sig text-noir md:grid-cols-2">
      <div className="relative min-h-[320px] md:min-h-[620px]">
        <Image src="/images/hero-atelier.webp" alt="Un artisan au travail dans son atelier" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-[62%_40%] grayscale-[.25]" />
      </div>
      <div className="flex flex-col justify-center px-5 py-16 md:px-12 lg:px-16">
        <p className="mono m-0 mb-4">Votre prochain chantier</p>
        <h2 id="final-title" className="display m-0 mb-8 max-w-[12ch] text-[clamp(44px,6.5vw,92px)] leading-[1.06]">
          Mérite d'être{" "}
          <span className="relative inline-block">vu.<span aria-hidden className="absolute inset-x-0 -bottom-1 h-2.5 rounded-sm bg-noir" /></span>
        </h2>
        <Link href="/studio" className="btn btn-dark min-h-14 self-start px-8 text-base">Créer ma première vidéo, c'est gratuit</Link>
        <ul className="mt-8 grid list-none gap-2.5 p-0">
          {GUARANTEES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 text-[15px] font-bold"><Icon width={20} height={20} className="shrink-0" />{text}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
