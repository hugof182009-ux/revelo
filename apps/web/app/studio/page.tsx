import type { Metadata } from "next";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { Studio } from "@/components/studio/Studio";
import { getAccount } from "@/lib/account";
import { getLogoUrl, getStudioProject } from "@/lib/projects-server";
import { authEnabled } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Studio",
  description: "Créez votre vidéo avant/après en 3 minutes, avec vos photos de chantier, vos couleurs et votre numéro.",
  alternates: { canonical: "/studio" },
};

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ chantier?: string }> }) {
  const { chantier } = await searchParams;
  const account = await getAccount();
  const [project, logoUrl] = account
    ? await Promise.all([getStudioProject(account, chantier), getLogoUrl(account)])
    : [null, null];

  return (
    <>
      <SiteHeader />
      <main id="contenu">
        <Studio
          // Nouvelle clé par chantier : ouvrir un autre chantier repart d'un studio propre.
          key={project?.id ?? "nouveau"}
          account={account && { workspaceId: account.workspace.id, brandKit: account.brandKit, logoUrl }}
          project={project}
          planId={account?.workspace.plan ?? "gratuit"}
          signInHref={authEnabled && !account ? "/connexion?suite=/studio" : null}
        />
      </main>
      <SiteFooter />
    </>
  );
}
