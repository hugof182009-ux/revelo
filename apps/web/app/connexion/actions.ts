"use server";

import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { isValidEmail, safeNextPath } from "@/lib/auth/redirect";
import { authEnabled, supabaseEnv } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";
import { siteUrlForLinks } from "@/lib/site-server";

export interface LoginState {
  status: "idle" | "sent" | "error";
  message: string;
  email?: string;
}

/** Adresse de retour autorisée dans Supabase (Redirect URLs), pour Google comme pour le lien e-mail. */
async function callbackUrl(next: string): Promise<string> {
  return `${await siteUrlForLinks()}/auth/callback?suite=${encodeURIComponent(safeNextPath(next))}`;
}

/**
 * Client d'envoi du lien e-mail en mode « lien » (implicit) : la session revient dans le fragment
 * de l'adresse, ce qui marche sur n'importe quel appareil, même ouvert depuis l'application Gmail.
 * Le mode PKCE des clients SSR exige au contraire le navigateur qui a demandé le lien.
 */
function linkMailer() {
  const { url, key } = supabaseEnv();
  return createClient(url, key, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function sendMagicLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!authEnabled) return { status: "error", message: "La connexion n'est pas encore ouverte." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) return { status: "error", message: "Vérifiez votre adresse e-mail.", email };

  let error: { status?: number } | null;
  try {
    ({ error } = await linkMailer().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: await callbackUrl(String(form.get("suite") ?? "")), shouldCreateUser: true },
    }));
  } catch {
    error = {};
  }
  if (error) {
    const tooMany = error.status === 429;
    return {
      status: "error",
      email,
      message: tooMany ? "Trop de demandes. Réessayez dans une minute." : "L'envoi a échoué. Réessayez dans un instant.",
    };
  }
  return { status: "sent", email, message: `Lien envoyé à ${email}. Ouvrez-le sur cet appareil.` };
}

export async function signInWithGoogle(form: FormData): Promise<void> {
  const supabase = await getServerSupabase();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: await callbackUrl(String(form.get("suite") ?? "")) },
  });
  if (error || !data.url) redirect("/connexion?erreur=google");
  redirect(data.url);
}
