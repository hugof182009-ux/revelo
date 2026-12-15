import "server-only";
import Stripe from "stripe";
import { isLegalComplete, LEGAL } from "@/lib/legal";
import type { PriceIds } from "./plans";

/** Configuration Stripe (secrète, côté serveur). Sans elle, le paiement en ligne reste fermé. */
const secretKey = process.env.STRIPE_SECRET_KEY;
export const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const prices: PriceIds = {
  pro: { month: process.env.STRIPE_PRICE_PRO_MONTH, year: process.env.STRIPE_PRICE_PRO_YEAR },
  equipe: { month: process.env.STRIPE_PRICE_EQUIPE_MONTH, year: process.env.STRIPE_PRICE_EQUIPE_YEAR },
};

/** Clé de test : on peut tester le paiement. Clé réelle : seulement si l'éditeur est identifié (loi belge). */
export const billingTestMode = Boolean(secretKey?.startsWith("sk_test_"));
export const billingEnabled = Boolean(
  secretKey && prices.pro.month && prices.pro.year && (billingTestMode || isLegalComplete(LEGAL)),
);

/**
 * TVA. Par défaut on n'envoie rien : Stripe applique le réglage du compte
 * (avec « Managed Payments », Stripe gère la TVA lui-même et refuse automatic_tax désactivé).
 * STRIPE_AUTOMATIC_TAX=1 force Stripe Tax si le compte l'utilise sans Managed Payments.
 */
export const automaticTaxParam: { automatic_tax?: { enabled: true } } =
  process.env.STRIPE_AUTOMATIC_TAX === "1" ? { automatic_tax: { enabled: true } } : {};

let client: Stripe | undefined;
export function getStripe(): Stripe {
  if (!secretKey) throw new Error("Stripe non configuré : STRIPE_SECRET_KEY manquante");
  // fetch : le client HTTP de Node ne fonctionne pas dans Cloudflare Workers ; fetch marche partout.
  client ??= new Stripe(secretKey, { appInfo: { name: "Révélo" }, httpClient: Stripe.createFetchHttpClient() });
  return client;
}
