import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { getStripe, prices, webhookSecret } from "@/lib/billing/config";
import { handleStripeEvent, type StripeEventLike } from "@/lib/billing/webhook";
import { getAdminSupabase } from "@/lib/supabase/admin";

/** Réception des événements Stripe : signature vérifiée, puis offre de l'espace mise à jour. */
export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  if (!webhookSecret) return NextResponse.json({ error: "paiement non configuré" }, { status: 503 });
  if (!signature) return NextResponse.json({ error: "signature manquante" }, { status: 400 });

  const stripe = getStripe();
  const body = await request.text();
  let event: StripeEventLike;
  try {
    // Vérification asynchrone avec Web Crypto : disponible dans Cloudflare Workers comme dans Node.
    event = (await stripe.webhooks.constructEventAsync(
      body, signature, webhookSecret, undefined, Stripe.createSubtleCryptoProvider(),
    )) as unknown as StripeEventLike;
  } catch {
    return NextResponse.json({ error: "signature invalide" }, { status: 400 });
  }

  try {
    const outcome = await handleStripeEvent(event, {
      prices,
      retrieveSubscription: async (id) => stripe.subscriptions.retrieve(id),
      updateWorkspace: async (target, patch) => {
        const query = getAdminSupabase().from("workspaces").update(patch, { count: "exact" });
        const { count, error } = "id" in target
          ? await query.eq("id", target.id)
          : await query.eq("stripe_customer_id", target.stripeCustomerId);
        if (error) throw error;
        return count ?? 0;
      },
    });
    return NextResponse.json({ received: true, ...outcome });
  } catch {
    // 500 : Stripe renverra l'événement plus tard.
    return NextResponse.json({ error: "traitement impossible" }, { status: 500 });
  }
}
