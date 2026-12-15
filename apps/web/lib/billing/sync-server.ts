import "server-only";
import type { Account } from "@/lib/account";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { classifyStripeError } from "./errors";
import { getStripe, prices } from "./config";
import { stateFromSubscription } from "./plans";
import { isCheckoutSessionId, sessionActivates } from "./sync";

/**
 * Au retour de Stripe, vérifie la session directement auprès de Stripe et active l'offre tout de suite,
 * sans attendre le webhook (qui reste la source pour les renouvellements et les résiliations).
 * Ne fait rien si la session n'est pas celle de cet espace ou n'est pas payée.
 */
export async function syncCheckoutReturn(account: Account, sessionId: string | undefined): Promise<boolean> {
  if (!isCheckoutSessionId(sessionId)) return false;
  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!sessionActivates(session, account.workspace.id)) return false;
    const customer = typeof session.customer === "string" ? session.customer : session.customer?.id;
    const subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
    if (!customer || !subscriptionId) return false;
    const state = stateFromSubscription(await stripe.subscriptions.retrieve(subscriptionId), prices);
    const { error } = await getAdminSupabase().from("workspaces")
      .update({ ...state, stripe_customer_id: customer }).eq("id", account.workspace.id);
    if (error) throw error;
    return true;
  } catch (e) {
    classifyStripeError("retour", e);
    return false;
  }
}
