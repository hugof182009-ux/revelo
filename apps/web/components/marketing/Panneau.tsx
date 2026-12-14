import Image from "next/image";

/* À VALIDER PAR LE FONDATEUR : texte réel sur l'origine de Révélo. */
const ROWS = [
  ["Travaux", "Vidéos avant/après de vos chantiers"],
  ["Maître d'ouvrage", "Vous"],
  ["Photos", "Les vôtres, uniquement. Aucun détail inventé par une IA."],
  ["Avis clients", "Aucun faux avis ni faux chiffre sur ce site."],
  ["Durée", "Sans engagement. Vous partez quand vous voulez."],
  ["Origine", "Une entreprise de rénovation en Belgique"],
] as const;

/** Les engagements, présentés comme le panneau planté devant chaque chantier. */
export function Panneau() {
  return (
    <section id="pourquoi" aria-labelledby="panneau-title" className="relative isolate overflow-hidden py-22">
      <Image src="/images/mur-briques.webp" alt="" fill sizes="100vw" className="-z-20 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[rgba(18,18,17,.84)]" />
      <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div>
          <p className="mono m-0 mb-3 text-sig">Pourquoi Révélo</p>
          <h2 id="panneau-title" className="display m-0 mb-5 text-[clamp(38px,5.5vw,64px)] leading-[1.08]">Né sur un chantier, pas dans une agence</h2>
          <p className="m-0 mb-4 max-w-[52ch] text-lg text-soft">
            Mon père dirige une entreprise de rénovation en Belgique. Ses chantiers sont superbes, mais entre les devis,
            les factures et les clients, il n'a jamais le temps de les montrer.
          </p>
          <p className="m-0 max-w-[52ch] text-lg text-soft">Révélo est né pour ça : que votre travail se voie, sans y passer vos soirées.</p>
        </div>

        <div className="border-[10px] border-sig bg-sig p-0 shadow-[0_30px_60px_rgba(0,0,0,.5)]">
          <div aria-hidden className="hazard-dark h-4" />
          <div className="bg-[#F7F6F2] text-noir">
            <div className="flex items-center justify-between gap-3 bg-noir px-5 py-3 text-[#F7F6F2]">
              <span className="display text-2xl tracking-wide">Panneau de chantier</span>
              <span className="mono text-[12px] text-sig">Révélo</span>
            </div>
            <dl className="m-0">
              {ROWS.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,9.5rem)_1fr] gap-3 border-b border-noir/15 px-5 py-3 last:border-0 sm:grid-cols-[12rem_1fr]">
                  <dt className="mono pt-0.5 text-[12px] text-[#55534d]">{k}</dt>
                  <dd className="m-0 font-bold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
