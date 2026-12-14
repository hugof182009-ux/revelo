import type { PlanId } from "@/lib/plans";

export type Interval = "month" | "year";
export type PaidPlanId = Exclude<PlanId, "gratuit">;

/** Identifiants des prix Stripe (price_…), par offre et par période. */
export type PriceIds = Record<PaidPlanId, Record<Interval, string | undefined>>;

/** Offres vendues en ligne aujourd'hui. Équipe attend l'invitation des collègues. */
export const PURCHASABLE: readonly PaidPlanId[] = ["pro"];

export function priceFor(prices: PriceIds, plan: PaidPlanId, interval: Interval): string | null {
  if (!PURCHASABLE.includes(plan)) return null;
  return prices[plan][interval] ?? null;
}

export function planForPrice(prices: PriceIds, priceId: string): PaidPlanId | null {
  for (const plan of Object.keys(prices) as PaidPlanId[]) {
    if (prices[plan].month === priceId || prices[plan].year === priceId) return plan;
  }
  return null;
}

/** Forme minimale d'un abonnement Stripe utile ici. */
export interface SubscriptionLike {
  id: string;
  status: string;
  cancel_at_period_end: boolean;
  items: { data: { price: { id: string }; current_period_end?: number }[] };
}

export interface BillingState {
  plan: PlanId;
  stripe_subscription_id: string | null;
  subscription_status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

/** Statuts qui donnent accès à l'offre payée ; past_due laisse le temps de régler un paiement refusé. */
const ACCESS = new Set(["active", "trialing", "past_due"]);

/**
 * État à enregistrer pour un abonnement. Tout ce qui n'est pas clairement payé
 * (annulé, impayé, incomplet, prix inconnu) ramène à l'offre gratuite.
 */
export function stateFromSubscription(sub: SubscriptionLike, prices: PriceIds): BillingState {
  const item = sub.items.data[0];
  const paidPlan = item ? planForPrice(prices, item.price.id) : null;
  const hasAccess = ACCESS.has(sub.status) && paidPlan !== null;
  return {
    plan: hasAccess ? paidPlan : "gratuit",
    stripe_subscription_id: sub.status === "canceled" ? null : sub.id,
    subscription_status: sub.status,
    current_period_end: item?.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null,
    cancel_at_period_end: sub.cancel_at_period_end,
  };
}
