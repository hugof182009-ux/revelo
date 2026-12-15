import { NextResponse } from "next/server";
import { isLegalComplete, LEGAL } from "@/lib/legal";

export const dynamic = "force-dynamic";

/**
 * État de la configuration, pour diagnostiquer un déploiement.
 * Ne renvoie que des oui/non et le mode Stripe : jamais une valeur de clé.
 */
export function GET() {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  return NextResponse.json(
    {
      supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
      supabaseSecret: Boolean(process.env.SUPABASE_SECRET_KEY),
      stripeKey: key.startsWith("sk_test_") ? "test" : key.startsWith("sk_live_") ? "réel" : key.startsWith("rk_") ? "restreinte" : key ? "invalide" : "absente",
      stripeWebhookSecret: Boolean(process.env.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_")),
      stripePrices: Boolean(process.env.STRIPE_PRICE_PRO_MONTH && process.env.STRIPE_PRICE_PRO_YEAR),
      legal: isLegalComplete(LEGAL),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
