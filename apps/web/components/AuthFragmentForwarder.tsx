"use client";

import { useEffect } from "react";

/**
 * Filet de sécurité : si Supabase renvoie le lien de connexion vers une autre page
 * (adresse de retour refusée → page d'accueil), on transmet la session à /auth/lien.
 */
export function AuthFragmentForwarder() {
  useEffect(() => {
    const { hash, pathname } = window.location;
    if (pathname.startsWith("/auth/lien")) return;
    if (/[#&](access_token|error_code)=/.test(hash)) {
      window.location.replace(`/auth/lien?suite=%2Fcompte${hash}`);
    }
  }, []);
  return null;
}
