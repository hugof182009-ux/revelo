import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isProtectedPath } from "@/lib/auth/redirect";
import { authEnabled, supabaseEnv } from "@/lib/supabase/config";

/**
 * Rafraîchit la session Supabase à chaque requête et protège l'espace compte.
 * Sans Supabase configuré, l'espace compte renvoie vers la page de connexion.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!authEnabled) {
    return isProtectedPath(pathname) ? NextResponse.redirect(new URL("/connexion", request.url)) : NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // getClaims vérifie la signature du jeton : ne pas remplacer par getSession.
  // Si Supabase est injoignable, le site public reste en ligne ; seul l'espace compte est fermé.
  let signedIn = false;
  try {
    const { data } = await supabase.auth.getClaims();
    signedIn = Boolean(data?.claims);
  } catch {
    signedIn = false;
  }

  if (!signedIn && isProtectedPath(pathname)) {
    const login = new URL("/connexion", request.url);
    login.searchParams.set("suite", pathname + search);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  // Le webhook Stripe n'a pas de session : inutile de la rafraîchir.
  matcher: ["/((?!_next/static|_next/image|images/|api/stripe/|favicon.ico|sitemap.xml|robots.txt).*)"],
};
