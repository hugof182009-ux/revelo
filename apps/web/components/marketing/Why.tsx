import Image from "next/image";
import { IconCheck } from "@/components/ui/icons";

/* À VALIDER PAR LE FONDATEUR : texte réel sur l'origine de Révélo. */
const PROMISES = [
  "Uniquement vos vraies photos. Jamais de détail inventé.",
  "Pas de faux avis ni de faux chiffres sur ce site.",
  "Vos photos restent sur votre appareil.",
  "Sans engagement : vous partez quand vous voulez.",
];

export function Why() {
  return (
    <section id="pourquoi" aria-labelledby="why-title" className="relative isolate py-22">
      <Image src="/images/mur-briques.webp" alt="" fill sizes="100vw" className="-z-20 object-cover grayscale-[.2]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(18,18,17,.95)_0%,rgba(18,18,17,.86)_55%,rgba(18,18,17,.7)_100%)]" />
      <div className="mx-auto grid max-w-[1240px] items-start gap-12 px-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div>
          <h2 id="why-title" className="display mb-4 text-[clamp(38px,5.5vw,64px)] leading-[1.12]">Né dans une entreprise de rénovation</h2>
          <p className="max-w-[60ch] text-[19px] text-soft">Mon père dirige une entreprise de rénovation en Belgique. Ses chantiers sont superbes. Mais entre les devis, les factures et les clients, il n'a jamais le temps de les montrer.</p>
          <p className="max-w-[60ch] text-[19px] text-soft">Révélo est né pour ça : que votre travail se voie, sans y passer vos soirées.</p>
          <p className="mt-6 flex items-center gap-3">
            <span aria-hidden className="display grid size-10 place-items-center rounded-full bg-sig text-xl text-noir">R</span>
            <span><strong>Le fondateur de Révélo</strong><br /><small className="text-mute">Belgique</small></span>
          </p>
        </div>
        <div className="rounded-b border border-t-[6px] border-line border-t-sig bg-[#1c1c1a]/90 p-6">
          <h3 className="display mb-1 mt-0 text-[28px]">Nos engagements</h3>
          <ul className="mt-4 grid list-none gap-3 p-0">
            {PROMISES.map((p) => (<li key={p} className="flex items-start gap-3"><IconCheck width={22} height={22} className="mt-0.5 shrink-0 text-sig" />{p}</li>))}
          </ul>
        </div>
      </div>
    </section>
  );
}
