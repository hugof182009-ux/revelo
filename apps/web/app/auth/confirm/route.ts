import { NextResponse, type NextRequest } from "next/server";
import { loginOtpType, safeNextPath } from "@/lib/auth/redirect";
import { authEnabled } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * Lien de connexion reçu par e-mail : vérifie le jeton et ouvre la session.
 * Ne dépend pas du navigateur qui a demandé le lien.
 * Sans token_hash (ancien modèle d'e-mail), on passe la main à /auth/callback.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("suite"));
  const tokenHash = searchParams.get("token_hash");
  const type = loginOtpType(searchParams.get("type"));

  if (!tokenHash && searchParams.get("code")) {
    const url = new URL("/auth/callback", origin);
    url.search = searchParams.toString();
    return NextResponse.redirect(url);
  }

  if (authEnabled && tokenHash && type) {
    const supabase = await getServerSupabase();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL("/connexion?erreur=lien", origin));
}
