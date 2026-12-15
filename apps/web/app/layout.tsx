import type { Metadata, Viewport } from "next";
import { Anton, Archivo, DM_Serif_Display, IBM_Plex_Mono } from "next/font/google";
import { AuthFragmentForwarder } from "@/components/AuthFragmentForwarder";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-anton" });
const archivo = Archivo({ weight: ["400", "600", "700", "800", "900"], subsets: ["latin"], display: "swap", variable: "--font-archivo" });
const serif = DM_Serif_Display({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-serif", preload: false });
const mono = IBM_Plex_Mono({ weight: ["400", "600"], subsets: ["latin"], display: "swap", variable: "--font-plex-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} : vos chantiers en vidéo avant/après`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "fr_BE",
    siteName: SITE_NAME,
    title: `${SITE_NAME} : vos chantiers en vidéo avant/après`,
    description: "Deux photos, trois minutes, une vidéo pro avec votre numéro à la fin.",
    images: [{ url: "/images/og-revelo.jpg", width: 1200, height: 630, alt: "Révélo, vidéos avant/après pour artisans" }],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#121211", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-BE" className={`${anton.variable} ${archivo.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <a href="#contenu" className="absolute left-3 -top-16 z-50 rounded bg-sig px-4 py-3 font-extrabold text-noir focus:top-3">
          Aller au contenu
        </a>
        <AuthFragmentForwarder />
        {children}
      </body>
    </html>
  );
}
