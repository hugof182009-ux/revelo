"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Erreur inattendue dans une page : message clair et moyen de réessayer, jamais une page blanche. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[page]", error.digest ?? error.message);
  }, [error]);

  return (
    <main id="contenu" className="blueprint grid min-h-[70vh] place-items-center px-5 py-20">
      <div className="max-w-[560px] text-center">
        <p className="mono m-0 mb-4 text-sig">Erreur</p>
        <h1 className="display m-0 mb-5 text-[clamp(40px,7vw,80px)] leading-[1.08]">Un imprévu sur le chantier</h1>
        <p className="m-0 mb-8 text-lg text-soft">
          Cette page n'a pas pu s'afficher. Réessayez ; si le problème continue, revenez dans quelques minutes.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">Réessayer</button>
          <Link href="/" className="btn">Retour à l'accueil</Link>
        </div>
        {error.digest && <p className="mono mt-8 text-[11px] text-mute">Référence : {error.digest}</p>}
      </div>
    </main>
  );
}
