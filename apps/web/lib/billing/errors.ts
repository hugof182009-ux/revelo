export type PaymentFailure = "erreur" | "indisponible";

/**
 * Classe une erreur Stripe pour le message montré au client, et la note dans les journaux
 * du serveur sans aucun secret (type, code, paramètre, message de Stripe).
 */
export function classifyStripeError(step: string, error: unknown): PaymentFailure {
  const e = (error ?? {}) as { type?: string; code?: string; param?: string; message?: string };
  console.error(`[stripe] ${step}`, { type: e.type, code: e.code, param: e.param, message: e.message });
  // Prix ou client introuvable, clé refusée : la configuration ne correspond pas au compte Stripe.
  return e.code === "resource_missing" || e.type === "StripeAuthenticationError" ? "indisponible" : "erreur";
}
