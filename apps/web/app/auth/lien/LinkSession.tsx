"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { parseAuthFragment } from "@/lib/auth/fragment";
import { safeNextPath } from "@/lib/auth/redirect";
import { getBrowserSupabase } from "@/lib/supabase/client";

/** Ouvre la session à partir du fragment du lien e-mail, puis va à la page demandée. */
export function LinkSession() {
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    const fragment = parseAuthFragment(window.location.hash);
    const next = safeNextPath(new URLSearchParams(window.location.search).get("suite"));
    // Les jetons ne doivent pas rester dans l'adresse ni dans l'historique.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);

    if (fragment.kind !== "session") {
      setFailed(fragment.kind === "error" && fragment.code === "otp_expired"
        ? "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau."
        : "Ce lien n'est pas valable. Demandez-en un nouveau.");
      return;
    }
    getBrowserSupabase().auth
      .setSession({ access_token: fragment.accessToken, refresh_token: fragment.refreshToken })
      .then(({ error }) => {
        if (error) setFailed("Connexion impossible avec ce lien. Demandez-en un nouveau.");
        else window.location.replace(next);
      })
      .catch(() => setFailed("Connexion impossible pour le moment. Réessayez dans un instant."));
  }, []);

  if (!failed) return <p role="status" className="text-lg text-soft">Connexion en cours…</p>;
  return (
    <div role="alert" className="grid gap-4">
      <p className="m-0 text-lg">{failed}</p>
      <Link href="/connexion" className="btn btn-primary justify-self-start">Recevoir un nouveau lien</Link>
    </div>
  );
}
