import type { Metadata } from "next";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Studio } from "@/components/studio/Studio";
import { getAccount } from "@/lib/account";

export const metadata: Metadata = {
  title: "Studio",
  description: "Créez votre vidéo avant/après en 3 minutes, avec vos photos de chantier, vos couleurs et votre numéro.",
  alternates: { canonical: "/studio" },
};

export default async function StudioPage() {
  const account = await getAccount();
  return (
    <>
      <SiteHeader />
      <main id="contenu">
        <Studio account={account && { workspaceId: account.workspace.id, brandKit: account.brandKit }} />
      </main>
      <SiteFooter />
    </>
  );
}
