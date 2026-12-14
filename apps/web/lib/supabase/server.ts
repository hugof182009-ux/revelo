import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseEnv } from "./config";
import type { Database } from "./database.types";

/** Client Supabase côté serveur, lié aux cookies de la requête. Un nouveau client par requête. */
export async function getServerSupabase() {
  const { url, key } = supabaseEnv();
  const store = await cookies();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Appel depuis un Server Component : le proxy se charge de rafraîchir les cookies.
        }
      },
    },
  });
}
