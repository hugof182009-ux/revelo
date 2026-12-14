import { NextResponse, type NextRequest } from "next/server";
import { safeNextPath } from "@/lib/auth/redirect";
import { authEnabled } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * Retour de Google (code à échanger) ou du lien e-mail (session dans le fragment #...).
 * Le fragment n'arrive jamais au serveur : on renvoie vers /auth/lien, et le navigateur
 * le conserve pendant la redirection.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("suite"));

  if (code && authEnabled) {
    const supabase = await getServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  if (code || searchParams.get("error")) return NextResponse.redirect(new URL("/connexion?erreur=lien", origin));

  const lien = new URL("/auth/lien", origin);
  lien.searchParams.set("suite", next);
  return NextResponse.redirect(lien);
}
