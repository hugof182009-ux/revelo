/**
 * Configuration publique de Supabase. La clé « publishable » est faite pour le navigateur :
 * la sécurité repose sur les règles RLS de la base, pas sur le secret de cette clé.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Faux tant que les variables ne sont pas définies : le site reste utilisable sans compte. */
export const authEnabled = Boolean(url && key);

/** Connexion Google affichée seulement une fois le fournisseur configuré dans Supabase. */
export const googleEnabled = authEnabled && process.env.NEXT_PUBLIC_AUTH_GOOGLE === "1";

export function supabaseEnv(): { url: string; key: string } {
  if (!url || !key) {
    throw new Error("Supabase non configuré : définir NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }
  return { url, key };
}
