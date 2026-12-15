"use server";

import { redirect } from "next/navigation";
import { getAccount } from "@/lib/account";
import { automaticTaxParam, billingEnabled, getStripe, prices } from "@/lib/billing/config";
import { classifyStripeError, type PaymentFailure } from "@/lib/billing/errors";
import { priceFor, type Interval } from "@/lib/billing/plans";
import { siteUrlForLinks } from "@/lib/site-server";
import { getServerSupabase } from "@/lib/supabase/server";


/** Ouvre la page de paiement Stripe pour passer en Pro. */
export async function startCheckout(form: FormData): Promise<void> {
  const account = await getAccount();
  if (!account) redirect("/connexion?suite=/compte");
  if (!billingEnabled || account.role !== "owner") redirect("/compte");

  const interval: Interval = form.get("periode") === "year" ? "year" : "month";
  const price = priceFor(prices, "pro", interval);
  if (!price) redirect("/compte");

  const supabase = await getServerSupabase();
  const { data: ws } = await supabase.from("workspaces")
    .select("stripe_customer_id, subscription_status").eq("id", account.workspace.id).single();
  // Déjà abonné : on gère l'abonnement existant plutôt que d'en créer un second.
  if (ws?.stripe_customer_id && ws.subscription_status && ws.subscription_status !== "canceled") return openPortal();

  const site = await siteUrlForLinks();
  const customer = ws?.stripe_customer_id ?? undefined;
  let url: string | null = null;
  let failure: PaymentFailure = "erreur";
  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "subscription",
      locale: "fr",
      client_reference_id: account.workspace.id,
      customer,
      customer_email: customer ? undefined : account.email,
      customer_update: customer ? { address: "auto", name: "auto" } : undefined,
      line_items: [{ price, quantity: 1 }],
      subscription_data: { metadata: { workspace_id: account.workspace.id } },
      metadata: { workspace_id: account.workspace.id },
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      ...automaticTaxParam,
      allow_promotion_codes: true,
      success_url: `${site}/compte?paiement=ok&session={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/compte?paiement=annule`,
    });
    url = session.url;
  } catch (error) {
    failure = classifyStripeError("checkout", error);
  }
  redirect(url ?? `/compte?paiement=${failure}`);
}

/** Espace client Stripe : carte, factures, changement de période, résiliation. */
export async function openPortal(): Promise<void> {
  const account = await getAccount();
  if (!account) redirect("/connexion?suite=/compte");
  if (!billingEnabled || account.role !== "owner") redirect("/compte");
  const supabase = await getServerSupabase();
  const { data: ws } = await supabase.from("workspaces").select("stripe_customer_id").eq("id", account.workspace.id).single();
  if (!ws?.stripe_customer_id) redirect("/compte");
  let url: string | null = null;
  let failure: PaymentFailure = "erreur";
  try {
    const portal = await getStripe().billingPortal.sessions.create({
      customer: ws.stripe_customer_id,
      locale: "fr",
      return_url: `${await siteUrlForLinks()}/compte`,
    });
    url = portal.url;
  } catch (error) {
    failure = classifyStripeError("portail", error);
  }
  redirect(url ?? `/compte?paiement=${failure}`);
}
