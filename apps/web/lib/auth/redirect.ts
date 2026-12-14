export const AFTER_LOGIN = "/compte";

/**
 * Chemin de retour après connexion, limité au site lui-même.
 * Refuse les URL absolues et les formes « //hote » ou « /\hote » qui mèneraient ailleurs.
 */
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/")) return AFTER_LOGIN;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return AFTER_LOGIN;
  if (/[\u0000-\u001f]/.test(raw)) return AFTER_LOGIN;
  return raw;
}

/** Contrôle volontairement simple : le vrai test est la réception du lien. */
export function isValidEmail(raw: string): boolean {
  const email = raw.trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

/** Pages réservées aux comptes connectés. */
export const PROTECTED_PREFIXES = ["/compte"] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Types de lien e-mail acceptés par /auth/confirm (connexion et première inscription). */
const LOGIN_OTP_TYPES = ["email", "magiclink", "signup"] as const;
export type LoginOtpType = (typeof LOGIN_OTP_TYPES)[number];

export function loginOtpType(raw: string | null | undefined): LoginOtpType | null {
  return LOGIN_OTP_TYPES.find((t) => t === raw) ?? null;
}
