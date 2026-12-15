const PLACEHOLDER = "https://revelo.example";

/**
 * Adresse publique du site : NEXT_PUBLIC_SITE_URL si elle est définie,
 * sinon l'adresse que Netlify fournit d'office (URL), sinon une adresse factice.
 */
export function resolveSiteUrl(env: { NEXT_PUBLIC_SITE_URL?: string; URL?: string }): string {
  const pick = [env.NEXT_PUBLIC_SITE_URL, env.URL].find((v) => v && /^https?:\/\//.test(v) && !v.startsWith(PLACEHOLDER));
  return (pick ?? PLACEHOLDER).replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL, URL: process.env.URL });
export const SITE_IS_PLACEHOLDER = SITE_URL === PLACEHOLDER;
export const SITE_NAME = "Révélo";
export const SITE_DESCRIPTION =
  "Révélo transforme vos photos de chantier avant/après en vidéo verticale pour Instagram, TikTok et Facebook. Pour les artisans du bâtiment en Belgique.";

/** Origine d'une requête (en-têtes du proxy de l'hébergeur), ou null si elle est illisible. */
export function originFromHeaders(get: (name: string) => string | null): string | null {
  const host = (get("x-forwarded-host") ?? get("host"))?.split(",")[0]?.trim();
  if (!host || !/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return null;
  const proto = get("x-forwarded-proto")?.split(",")[0]?.trim() === "http" ? "http" : "https";
  return `${proto}://${host}`;
}
