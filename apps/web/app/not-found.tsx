import Link from "next/link";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className="blueprint grid min-h-[70vh] place-items-center px-5 py-20">
        <div className="max-w-[560px] text-center">
          <p className="mono m-0 mb-4 text-sig">Erreur 404</p>
          <h1 className="display m-0 mb-5 text-[clamp(44px,8vw,88px)] leading-[1.08]">Ce chantier n'existe pas</h1>
          <p className="m-0 mb-8 text-lg text-soft">La page demandée a été déplacée ou n'a jamais existé.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-primary">Retour à l'accueil</Link>
            <Link href="/studio" className="btn">Ouvrir le studio</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
