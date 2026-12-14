/**
 * Lecture du fragment (#...) que Supabase ajoute au lien e-mail en mode « lien » :
 * soit les jetons de session, soit une erreur (lien expiré, déjà utilisé...).
 */
export type AuthFragment =
  | { kind: "session"; accessToken: string; refreshToken: string }
  | { kind: "error"; code: string }
  | { kind: "none" };

export function parseAuthFragment(hash: string): AuthFragment {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const error = params.get("error_code") ?? params.get("error");
  if (error) return { kind: "error", code: error };
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (accessToken && refreshToken) return { kind: "session", accessToken, refreshToken };
  return { kind: "none" };
}
