import { NextResponse } from "next/server";
import { automaticTaxParam, billingTestMode, getStripe, prices } from "@/lib/billing/config";

export const dynamic = "force-dynamic";

/**
 * Diagnostic du paiement, en mode test seulement : refait l'appel du bouton « Passer en Pro »
 * avec une adresse factice, puis annule la session. Renvoie le code d'erreur Stripe, jamais une clé.
 */
export async function GET() {
  if (!billingTestMode) return NextResponse.json({ error: "réservé au mode test" }, { status: 403 });
  const report = (step: string, e: unknown) => {
    const err = e as { type?: string; code?: string; param?: string; statusCode?: number; message?: string };
    const message = (err.message ?? String(e)).replace(/(sk|rk|whsec|sb)_[A-Za-z0-9_*]+/g, "[masqué]").slice(0, 300);
    return NextResponse.json({ ok: false, step, type: err.type, code: err.code, param: err.param, status: err.statusCode, message });
  };
  const stripe = getStripe();
  try {
    await stripe.prices.retrieve(prices.pro.month!);
  } catch (e) {
    return report("prix", e);
  }
  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      locale: "fr",
      customer_email: "diagnostic@example.com",
      line_items: [{ price: prices.pro.month!, quantity: 1 }],
      billing_address_collection: "required",
      tax_id_collection: { enabled: true },
      ...automaticTaxParam,
      allow_promotion_codes: true,
      success_url: "https://revelo.hugof182009.workers.dev/compte?paiement=ok",
      cancel_url: "https://revelo.hugof182009.workers.dev/compte?paiement=annule",
    });
    await stripe.checkout.sessions.expire(session.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return report("session", e);
  }
}
