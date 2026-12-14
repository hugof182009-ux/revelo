import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { safeNextPath } from "@/lib/auth/redirect";
import { authEnabled, googleEnabled } from "@/lib/supabase/config";
import { getServerSupabase } from "@/lib/supabase/server";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

const ERRORS: Record<string, string> = {
  lien: "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.",
  google: "La connexion Google a échoué. Essayez avec votre e-mail.",
};

async function isSignedIn(): Promise<boolean> {
  try {
    const supabase = await getServerSupabase();
    const { data } = await supabase.auth.getClaims();
    return Boolean(data?.claims);
  } catch {
    return false;
  }
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ suite?: string; erreur?: string }> }) {
  const { suite, erreur } = await searchParams;
  const next = safeNextPath(suite);

  if (authEnabled && (await isSignedIn())) redirect(next);

  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto grid min-h-[70vh] max-w-[480px] content-center px-5 py-16">
        <h1 className="display m-0 text-[clamp(40px,8vw,60px)] leading-[1.1]">Connexion</h1>
        <p className="mb-7 mt-3 text-soft">Pas de mot de passe : vous recevez un lien par e-mail. Votre compte est créé à la première connexion.</p>
        {erreur && ERRORS[erreur] && <p role="alert" className="mb-4 mt-0 rounded border border-sig/40 bg-sig/10 p-3 text-sm">{ERRORS[erreur]}</p>}
        {authEnabled ? (
          <LoginForm suite={next} google={googleEnabled} />
        ) : (
          <p className="rounded border border-line bg-panel p-5 text-soft">
            Les comptes arrivent bientôt. En attendant, le <Link href="/studio" className="font-bold text-sig underline">studio</Link> marche sans inscription.
          </p>
        )}
      </main>
    </>
  );
}
