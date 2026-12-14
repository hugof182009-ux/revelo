"use client";

import Link from "next/link";
import { useState } from "react";
import { IconCheck, IconShield } from "@/components/ui/icons";
import { formatEur, monthsFreeWithYearly, PLANS, type Plan } from "@/lib/plans";

type Billing = "mois" | "an";

function features(plan: Plan): string[] {
  const list = [
    plan.videosPerMonth === null ? "Vidéos illimitées" : `${plan.videosPerMonth} vidéos par mois`,
    plan.watermark ? "Petit filigrane Révélo" : "Sans filigrane",
    `Formats ${plan.formats.join(", ")}`,
  ];
  if (plan.logo) list.push("Votre logo sur chaque vidéo");
  if (plan.seats > 1) list.push(`${plan.seats} utilisateurs`);
  return list;
}

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("mois");

  return (
    <section id="tarifs" aria-labelledby="tarifs-title" className="py-22">
      <div className="mx-auto max-w-[1240px] px-5">
        <div className="text-center">
          <h2 id="tarifs-title" className="display mb-4 text-[clamp(38px,5.5vw,64px)] leading-[1.12]">Un prix simple, sans engagement</h2>
          <p className="mx-auto max-w-[60ch] text-lg text-[#c9c5bc]">Commencez gratuitement. Passez en Pro quand vos vidéos vous rapportent.</p>
          <div role="group" aria-label="Période de facturation" className="mt-6 inline-flex rounded border border-line-2 bg-panel p-1">
            {(["mois", "an"] as const).map((b) => (
              <button key={b} type="button" aria-pressed={billing === b} onClick={() => setBilling(b)}
                className={`min-h-11 rounded-[3px] px-5 text-[15px] font-extrabold ${billing === b ? "bg-sig text-noir" : "text-soft hover:text-ink"}`}>
                {b === "mois" ? "Mensuel" : "Annuel · 2 mois offerts"}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid items-stretch gap-5 md:grid-cols-3">
          {PLANS.map((plan) => {
            const yearly = billing === "an" && plan.monthlyEur > 0;
            const price = yearly ? plan.yearlyEur : plan.monthlyEur;
            return (
              <article key={plan.id} aria-labelledby={`plan-${plan.id}`}
                className={`relative flex flex-col rounded border p-6 ${plan.highlighted ? "border-sig bg-sig text-noir" : "border-line bg-panel"}`}>
                {plan.highlighted && (
                  <span className="absolute -top-3 left-6 rounded bg-noir px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-sig">Recommandé</span>
                )}
                <h3 id={`plan-${plan.id}`} className="display m-0 text-[32px]">{plan.name}</h3>
                <p className={`mb-5 mt-1 min-h-12 ${plan.highlighted ? "text-noir/80" : "text-mute"}`}>{plan.forWho}</p>
                <p className="m-0 flex items-baseline gap-1.5">
                  <b className="display text-[52px] leading-none">{formatEur(price)}</b>
                  {plan.monthlyEur > 0 && <small className="text-base font-bold">HTVA / {yearly ? "an" : "mois"}</small>}
                </p>
                <p className={`mb-5 mt-2 text-sm ${plan.highlighted ? "text-noir/80" : "text-mute"}`}>
                  {plan.monthlyEur === 0 ? "Pour toujours" : yearly ? `Facturé une fois par an, soit ${monthsFreeWithYearly(plan)} mois offerts` : "Facturé chaque mois"}
                </p>
                <ul className="mb-6 grid list-none gap-2.5 p-0">
                  {features(plan).map((f) => (
                    <li key={f} className="flex items-start gap-2.5"><IconCheck width={20} height={20} className={`mt-0.5 shrink-0 ${plan.highlighted ? "text-noir" : "text-sig"}`} />{f}</li>
                  ))}
                </ul>
                <Link href="/studio" className={`btn mt-auto ${plan.highlighted ? "btn-dark" : ""}`}>
                  {plan.monthlyEur === 0 ? "Créer une vidéo gratuite" : "Essayer le studio"}
                </Link>
              </article>
            );
          })}
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-[15px] text-soft">
          <IconShield width={20} height={20} className="shrink-0 text-sig" />
          Sans engagement. Les paiements en ligne arrivent bientôt.
        </p>
      </div>
    </section>
  );
}
