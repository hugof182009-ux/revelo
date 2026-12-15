import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { LEGAL, LEGAL_UPDATED } from "@/lib/legal";

/** Mise en page commune des pages légales : texte lisible, titres hiérarchisés. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto max-w-[760px] px-5 py-16">
        <p className="mono m-0 mb-3 text-sig">Informations légales</p>
        <h1 className="display m-0 mb-3 text-[clamp(38px,6vw,60px)] leading-[1.1]">{title}</h1>
        <p className="m-0 mb-10 text-sm text-mute">Dernière mise à jour : {LEGAL_UPDATED}</p>
        <div className="text-[17px] leading-relaxed text-soft [&_a]:font-semibold [&_a]:text-sig [&_a]:underline [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-ink [&_li]:mb-1.5 [&_p]:my-3 [&_strong]:text-ink [&_ul]:my-3 [&_ul]:pl-5">
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

/** Coordonnées de l'éditeur, ou mention honnête qu'elles sont en cours d'enregistrement. */
export function Editor() {
  if (!LEGAL.name) {
    return <p><strong>Éditeur :</strong> informations en cours d'enregistrement. Le paiement en ligne n'est ouvert qu'une fois ces informations publiées.</p>;
  }
  return (
    <ul>
      <li><strong>Éditeur :</strong> {LEGAL.name}</li>
      {LEGAL.address && <li><strong>Adresse :</strong> {LEGAL.address}</li>}
      {LEGAL.bce && <li><strong>Numéro d'entreprise (BCE) :</strong> {LEGAL.bce}</li>}
      {LEGAL.email && <li><strong>Contact :</strong> <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a></li>}
    </ul>
  );
}

export function ContactLine() {
  return LEGAL.email
    ? <>par e-mail à <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a></>
    : <>via l'adresse de contact indiquée dans les mentions légales</>;
}
