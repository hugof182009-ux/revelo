/**
 * Source unique des offres. Les prix sont hors TVA (clients professionnels, Belgique : TVA 21 %).
 * Les limites servent à l'affichage ET, plus tard, au contrôle côté serveur.
 */
export type PlanId = "gratuit" | "pro" | "equipe";

export interface Plan {
  id: PlanId;
  name: string;
  forWho: string;
  monthlyEur: number;
  yearlyEur: number;
  /** null = illimité (usage raisonnable) */
  videosPerMonth: number | null;
  watermark: boolean;
  logo: boolean;
  formats: ReadonlyArray<"9:16" | "4:5" | "1:1">;
  seats: number;
  highlighted: boolean;
}

export const PLANS: readonly Plan[] = [
  {
    id: "gratuit",
    name: "Gratuit",
    forWho: "Pour tester",
    monthlyEur: 0,
    yearlyEur: 0,
    videosPerMonth: 3,
    watermark: true,
    logo: false,
    formats: ["9:16"],
    seats: 1,
    highlighted: false,
  },
  {
    id: "pro",
    name: "Pro",
    forWho: "Pour l'artisan qui publie chaque chantier",
    monthlyEur: 29,
    yearlyEur: 290,
    videosPerMonth: null,
    watermark: false,
    logo: true,
    formats: ["9:16", "4:5", "1:1"],
    seats: 1,
    highlighted: true,
  },
  {
    id: "equipe",
    name: "Équipe",
    forWho: "Pour les entreprises avec plusieurs équipes",
    monthlyEur: 59,
    yearlyEur: 590,
    videosPerMonth: null,
    watermark: false,
    logo: true,
    formats: ["9:16", "4:5", "1:1"],
    seats: 5,
    highlighted: false,
  },
] as const;

export function getPlan(id: PlanId): Plan {
  const plan = PLANS.find((p) => p.id === id);
  if (!plan) throw new Error(`Offre inconnue : ${id}`);
  return plan;
}

/** Mois offerts par le paiement annuel (arrondi à l'entier). */
export function monthsFreeWithYearly(plan: Plan): number {
  if (plan.monthlyEur === 0) return 0;
  return Math.round((plan.monthlyEur * 12 - plan.yearlyEur) / plan.monthlyEur);
}

export interface UsageCheck {
  allowed: boolean;
  remaining: number | null;
}

/** Peut-on créer une vidéo de plus ce mois-ci ? */
export function canCreateVideo(plan: Plan, videosThisMonth: number): UsageCheck {
  if (!Number.isInteger(videosThisMonth) || videosThisMonth < 0) {
    throw new Error("Le compteur de vidéos doit être un entier positif");
  }
  if (plan.videosPerMonth === null) return { allowed: true, remaining: null };
  const remaining = Math.max(0, plan.videosPerMonth - videosThisMonth);
  return { allowed: remaining > 0, remaining };
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat("fr-BE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

/** Formats du studio permis par l'offre ("916" = 9:16, "45" = 4:5). */
export function allowedFormats(plan: Plan): ReadonlyArray<"916" | "45"> {
  return plan.formats.includes("4:5") ? ["916", "45"] : ["916"];
}

/**
 * Réglages réellement appliqués à la vidéo selon l'offre :
 * filigrane imposé, format et logo réservés au Pro. Le serveur applique les mêmes règles.
 */
export function applyPlan<L>(plan: Plan, wanted: { watermark: boolean; format: "916" | "45"; logo: L | null }) {
  return {
    watermark: plan.watermark ? true : wanted.watermark,
    format: allowedFormats(plan).includes(wanted.format) ? wanted.format : "916",
    logo: plan.logo ? wanted.logo : null,
  } as const;
}

/** Messages des refus renvoyés par la base (record_video). */
export function quotaErrorMessage(raw: string): string {
  if (raw.includes("limite_atteinte")) return "Vous avez utilisé vos 3 vidéos gratuites ce mois-ci. Passez en Pro pour continuer.";
  if (raw.includes("format_reserve_pro")) return "Le format 4:5 est réservé à l'offre Pro.";
  return "Création impossible pour le moment. Vérifiez votre connexion et réessayez.";
}
