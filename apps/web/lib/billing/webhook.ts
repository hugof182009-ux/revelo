import type { BillingState, PriceIds, SubscriptionLike } from "./plans";
import { stateFromSubscription } from "./plans";

/** Événement Stripe, réduit à ce que le traitement lit. */
export interface StripeEventLike {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
}

export type WorkspaceTarget = { id: string } | { stripeCustomerId: string };

export interface WebhookDeps {
  prices: PriceIds;
  /** Relit l'abonnement chez Stripe : l'ordre d'arrivée des événements n'est pas garanti. */
  retrieveSubscription: (id: string) => Promise<SubscriptionLike>;
  /** Met à jour l'espace ; renvoie le nombre d'espaces touchés. */
  updateWorkspace: (target: WorkspaceTarget, patch: Partial<BillingState> & { stripe_customer_id?: string }) => Promise<number>;
}

export type WebhookOutcome =
  | { handled: true; plan: BillingState["plan"] }
  | { handled: false; reason: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const str = (v: unknown) => (typeof v === "string" ? v : typeof v === "object" && v && "id" in v && typeof v.id === "string" ? v.id : null);

const SUBSCRIPTION_EVENTS = new Set([
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
]);

/**
 * Applique un événement Stripe à l'espace concerné. Rejouer le même événement donne le même état :
 * on enregistre toujours l'état actuel de l'abonnement, jamais une différence.
 */
export async function handleStripeEvent(event: StripeEventLike, deps: WebhookDeps): Promise<WebhookOutcome> {
  const obj = event.data.object;

  if (event.type === "checkout.session.completed") {
    const workspaceId = str(obj.client_reference_id);
    const customerId = str(obj.customer);
    const subscriptionId = str(obj.subscription);
    if (!workspaceId || !UUID.test(workspaceId) || !customerId || !subscriptionId) {
      return { handled: false, reason: "session incomplète" };
    }
    const state = stateFromSubscription(await deps.retrieveSubscription(subscriptionId), deps.prices);
    const touched = await deps.updateWorkspace({ id: workspaceId }, { ...state, stripe_customer_id: customerId });
    return touched ? { handled: true, plan: state.plan } : { handled: false, reason: "espace introuvable" };
  }

  if (SUBSCRIPTION_EVENTS.has(event.type)) {
    const customerId = str(obj.customer);
    const subscriptionId = str(obj.id);
    if (!customerId || !subscriptionId) return { handled: false, reason: "abonnement incomplet" };
    const sub = event.type === "customer.subscription.deleted"
      ? (obj as unknown as SubscriptionLike)
      : await deps.retrieveSubscription(subscriptionId);
    const state = stateFromSubscription(sub, deps.prices);
    const touched = await deps.updateWorkspace({ stripeCustomerId: customerId }, state);
    return touched ? { handled: true, plan: state.plan } : { handled: false, reason: "client inconnu" };
  }

  return { handled: false, reason: "événement ignoré" };
}
