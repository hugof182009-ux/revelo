import type { Metadata } from "next";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Studio } from "@/components/studio/Studio";

export const metadata: Metadata = {
  title: "Studio",
  description: "Créez votre vidéo avant/après en 3 minutes, avec vos photos de chantier, vos couleurs et votre numéro.",
  alternates: { canonical: "/studio" },
};

export default function StudioPage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu">
        <Studio />
      </main>
      <SiteFooter />
    </>
  );
}
