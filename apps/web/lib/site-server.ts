import "server-only";
import { headers } from "next/headers";
import { originFromHeaders, SITE_IS_PLACEHOLDER, SITE_URL } from "./site";

/**
 * Adresse à mettre dans les liens envoyés ailleurs (e-mail de connexion, retour de Stripe).
 * Si l'adresse configurée manque, on prend celle du site réellement visité :
 * Supabase et Stripe ne renvoient de toute façon que vers les adresses autorisées.
 */
export async function siteUrlForLinks(): Promise<string> {
  if (!SITE_IS_PLACEHOLDER) return SITE_URL;
  const h = await headers();
  return originFromHeaders((n) => h.get(n)) ?? SITE_URL;
}
