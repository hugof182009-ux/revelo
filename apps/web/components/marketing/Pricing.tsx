"use client";

import Link from "next/link";
import { useState } from "react";
import { IconCheck } from "@/components/ui/icons";
import { PURCHASABLE } from "@/lib/billing/plans";
import { allowedFormats, formatEur, monthsFreeWithYearly, PLANS, type Plan, type PlanId } from "@/lib/plans";

type Billing = "mois" | "an";

const FORMAT_LABEL = { "916": "9:16", "45": "4:5" } as const;

/** Lignes du devis : une désignation, une valeur par offre. */
const LINES: { label: string; value: (p: Plan) => string | boolean }[] = [
  { label: "Vidéos par mois", value: (p) => (p.videosPerMonth === null ? "Illimitées" : String(p.videosPerMonth)) },
  { label: "Sans filigrane Révélo", value: (p) => !p.watermark },
  { label: "Votre logo sur la vidéo", value: (p) => p.logo },
  { label: "Formats", value: (p) => allowedFormats(p).map((f) => FORMAT_LABEL[f]).join(" · ") },
  { label: "Utilisateurs", value: (p) => String(p.seats) },
];

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <IconCheck width={20} height={20} aria-label="Inclus" className="mx-auto" />;
  if (value === false) return <span aria-label="Non inclus" className="text-[#8a877f]">—</span>;
  return <>{value}</>;
}

/** paymentsOpen : le paiement Stripe est configuré sur le serveur. */
export function Pricing({ paymentsOpen }: { paymentsOpen: boolean }) {
  const [billing, setBilling] = useState<Billing>("mois");
  const [mobilePlan, setMobilePlan] = useState<PlanId>("pro");

  const price = (p: Plan) => (billing === "an" && p.monthlyEur > 0 ? p.yearlyEur : p.monthlyEur);
  const colClass = (p: Plan) =>
    `${p.id === mobilePlan ? "table-cell" : "hidden md:table-cell"} ${p.highlighted ? "bg-sig" : ""}`;

  return (
    <section id="tarifs" aria-labelledby="tarifs-title" className="py-22">
      <div className="mx-auto max-w-[1080px] px-5">
        <p className="mono m-0 mb-3 text-sig">Tarifs</p>
        <h2 id="tarifs-title" className="display m-0 mb-4 text-[clamp(38px,5.5vw,64px)] leading-[1.08]">Un devis clair, sans engagement</h2>
        <p className="m-0 mb-10 max-w-[56ch] text-lg text-soft">Commencez gratuitement. Passez en Pro quand vos vidéos vous rapportent des chantiers.</p>

        <div className="rounded-sm bg-[#F2F0EB] text-noir shadow-[0_30px_60px_rgba(0,0,0,.45)]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-noir px-5 py-5 md:px-8">
            <div>
              <p className="mono m-0 text-[12px] text-[#55534d]">Devis n° RÉV-2027</p>
              <p className="m-0 mt-1 text-lg font-extrabold">Objet : vidéos avant/après de vos chantiers</p>
            </div>
            <div role="group" aria-label="Période de facturation" className="inline-flex rounded-sm border-2 border-noir p-0.5">
              {(["mois", "an"] as const).map((b) => (
                <button key={b} type="button" aria-pressed={billing === b} onClick={() => setBilling(b)}
                  className={`min-h-11 px-4 text-sm font-extrabold ${billing === b ? "bg-noir text-sig" : "text-noir hover:bg-noir/10"}`}>
                  {b === "mois" ? "Mensuel" : "Annuel · 2 mois offerts"}
                </button>
              ))}
            </div>
          </div>

          <div role="group" aria-label="Offre affichée" className="grid grid-cols-3 gap-1 border-b border-noir/20 p-2 md:hidden">
            {PLANS.map((p) => (
              <button key={p.id} type="button" aria-pressed={mobilePlan === p.id} onClick={() => setMobilePlan(p.id)}
                className={`min-h-11 rounded-sm text-sm font-extrabold ${mobilePlan === p.id ? "bg-noir text-sig" : "bg-noir/5"}`}>
                {p.name}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Comparaison des offres Gratuit, Pro et Équipe</caption>
              <thead>
                <tr className="border-b border-noir/20">
                  <th scope="col" className="mono w-[42%] px-5 py-4 text-[12px] text-[#55534d] md:px-8">Désignation</th>
                  {PLANS.map((p) => (
                    <th key={p.id} scope="col" className={`${colClass(p)} px-4 py-4 text-center align-bottom`}>
                      {p.highlighted && <span className="mono mb-1 block text-[11px]">Recommandé</span>}
                      <span className="display block text-[28px] leading-none">{p.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {LINES.map((line, i) => (
                  <tr key={line.label} className="border-b border-noir/15">
                    <th scope="row" className="px-5 py-3.5 font-semibold md:px-8">
                      <span className="mono mr-3 text-[12px] text-[#55534d]">{String(i + 1).padStart(2, "0")}</span>{line.label}
                    </th>
                    {PLANS.map((p) => (
                      <td key={p.id} className={`${colClass(p)} px-4 py-3.5 text-center font-semibold`}><Cell value={line.value(p)} /></td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="px-5 py-5 align-top md:px-8">
                    <span className="block text-lg font-extrabold">Total HTVA</span>
                    <span className="text-sm font-normal text-[#55534d]">par {billing === "an" ? "an" : "mois"}, TVA belge de 21 % en plus</span>
                  </th>
                  {PLANS.map((p) => (
                    <td key={p.id} className={`${colClass(p)} px-4 py-5 text-center`}>
                      <span className="display block text-[44px] leading-none">{formatEur(price(p))}</span>
                      {billing === "an" && p.monthlyEur > 0 && (
                        <span className="mt-1 block text-xs font-semibold">{monthsFreeWithYearly(p)} mois offerts</span>
                      )}
                      <PlanAction plan={p} paymentsOpen={paymentsOpen} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 border-noir px-5 py-5 md:px-8">
            <p className="m-0 max-w-[52ch] text-sm text-[#3d3b36]">
              Sans engagement : vous arrêtez quand vous voulez et gardez vos vidéos.{" "}
              {paymentsOpen ? "Paiement sécurisé par Stripe, facture avec TVA." : "Le paiement en ligne arrive bientôt."}
            </p>
            <p className="m-0 text-sm font-semibold">
              Bon pour accord : <span aria-hidden className="ml-1 inline-block w-28 border-b-2 border-dotted border-noir align-bottom" />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlanAction({ plan, paymentsOpen }: { plan: Plan; paymentsOpen: boolean }) {
  const look = `btn btn-sm mt-4 w-full ${plan.highlighted ? "btn-dark" : "border-noir text-noir"}`;
  if (plan.monthlyEur === 0) return <Link href="/studio" className={look}>Commencer</Link>;
  if (!PURCHASABLE.includes(plan.id as (typeof PURCHASABLE)[number])) {
    return <span className="mt-4 block text-sm font-bold text-[#55534d]">Bientôt disponible</span>;
  }
  return paymentsOpen
    ? <Link href="/compte" className={look}>Choisir {plan.name}</Link>
    : <Link href="/studio" className={look}>Essayer</Link>;
}
