"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseEnv } from "./config";
import type { Database } from "./database.types";

let client: SupabaseClient<Database> | undefined;

/** Client Supabase du navigateur (un seul par onglet). */
export function getBrowserSupabase(): SupabaseClient<Database> {
  if (!client) {
    const { url, key } = supabaseEnv();
    client = createBrowserClient<Database>(url, key);
  }
  return client;
}
