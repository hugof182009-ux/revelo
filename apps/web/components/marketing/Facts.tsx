/** Uniquement des faits sur le produit, aucun chiffre de clientèle. */
const FACTS = [
  { big: "3 min", small: "de la photo à la vidéo" },
  { big: "2 photos", small: "suffisent : avant et après" },
  { big: "0 €", small: "pour commencer, sans carte" },
  { big: "100 %", small: "vos vraies photos, rien d'inventé" },
];

export function Facts() {
  return (
    <section aria-label="Révélo en bref" className="border-b border-line">
      <dl className="mx-auto grid max-w-[1240px] grid-cols-2 px-5 md:grid-cols-4">
        {FACTS.map((f, i) => (
          <div key={f.big} className={`flex flex-col-reverse gap-1.5 py-6 md:py-7 ${i % 2 ? "border-l border-line pl-4" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l md:pl-5" : ""} ${i > 0 ? "md:pl-5" : ""}`}>
            <dt className="text-[15px] text-soft">{f.small}</dt>
            <dd className="display text-[clamp(38px,4.2vw,56px)] leading-none text-sig">{f.big}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
