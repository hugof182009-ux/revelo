import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/**
 * Client avec la clé secrète Supabase : ignore les règles RLS.
 * Réservé au webhook Stripe, seul autorisé à changer l'offre d'un espace.
 */
export function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("SUPABASE_SECRET_KEY manquante");
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
