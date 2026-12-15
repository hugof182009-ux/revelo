/** Session Stripe Checkout, réduite à ce que la vérification lit. */
export interface CheckoutSessionLike {
  id: string;
  status: string | null;
  payment_status: string;
  client_reference_id: string | null;
}

/** Forme attendue d'un identifiant de session Checkout. */
export function isCheckoutSessionId(raw: string | undefined): raw is string {
  return typeof raw === "string" && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(raw);
}

/**
 * Une session de retour ne peut activer l'offre que si elle appartient à cet espace et qu'elle est payée.
 * Empêche d'activer son compte avec la session (le lien) de quelqu'un d'autre.
 */
export function sessionActivates(session: CheckoutSessionLike, workspaceId: string): boolean {
  return session.client_reference_id === workspaceId
    && session.status === "complete"
    && (session.payment_status === "paid" || session.payment_status === "no_payment_required");
}
