/**
 * Identité de l'éditeur (le vendeur), lue au build dans les variables Netlify LEGAL_*.
 * Obligatoire en Belgique avant toute vente : nom, adresse, numéro d'entreprise (BCE), e-mail.
 */
export interface LegalIdentity {
  name: string | null;
  address: string | null;
  bce: string | null;
  email: string | null;
}

export function readLegalIdentity(env: Record<string, string | undefined>): LegalIdentity {
  const v = (k: string) => env[k]?.trim() || null;
  return { name: v("LEGAL_NOM"), address: v("LEGAL_ADRESSE"), bce: v("LEGAL_BCE"), email: v("LEGAL_EMAIL") };
}

/** Vrai seulement quand tout ce que la loi demande est renseigné. */
export function isLegalComplete(id: LegalIdentity): boolean {
  return Boolean(id.name && id.address && id.bce && id.email);
}

export const LEGAL = readLegalIdentity({
  LEGAL_NOM: process.env.LEGAL_NOM,
  LEGAL_ADRESSE: process.env.LEGAL_ADRESSE,
  LEGAL_BCE: process.env.LEGAL_BCE,
  LEGAL_EMAIL: process.env.LEGAL_EMAIL,
});

export const LEGAL_UPDATED = "15 décembre 2026";
