"use server";

import { redirect } from "next/navigation";
import { isValidEmail, safeNextPath } from "@/lib/auth/redirect";
import { authEnabled } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";

export interface LoginState {
  status: "idle" | "sent" | "error";
  message: string;
  email?: string;
}

/** Retour de Google (échange de code, même navigateur obligatoire). */
function callbackUrl(next: string): string {
  return `${SITE_URL}/auth/callback?suite=${encodeURIComponent(safeNextPath(next))}`;
}

/**
 * Retour du lien e-mail. Le modèle d'e-mail Supabase y ajoute token_hash et type :
 * le lien marche alors sur n'importe quel appareil, même ouvert depuis l'application Gmail.
 */
function confirmUrl(next: string): string {
  return `${SITE_URL}/auth/confirm?suite=${encodeURIComponent(safeNextPath(next))}`;
}

export async function sendMagicLink(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!authEnabled) return { status: "error", message: "La connexion n'est pas encore ouverte." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) return { status: "error", message: "Vérifiez votre adresse e-mail.", email };

  let error: { status?: number } | null;
  try {
    const supabase = await getServerSupabase();
    ({ error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: confirmUrl(String(form.get("suite") ?? "")), shouldCreateUser: true },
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
    options: { redirectTo: callbackUrl(String(form.get("suite") ?? "")) },
  });
  if (error || !data.url) redirect("/connexion?erreur=google");
  redirect(data.url);
}
