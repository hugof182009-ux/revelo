import Link from "next/link";
import { Logo } from "@/components/ui/icons";

const COLUMNS = [
  { title: "Produit", links: [["/studio", "Studio"], ["/#comment", "Comment ça marche"], ["/#exemple", "Exemple"], ["/#tarifs", "Tarifs"]] },
  { title: "Aide", links: [["/#faq", "Questions fréquentes"], ["/compte", "Mon compte"]] },
  { title: "Légal", links: [["/mentions-legales", "Mentions légales"], ["/confidentialite", "Confidentialité"], ["/conditions", "Conditions de vente"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-[#0e0e0d] pb-28 pt-14 text-[15px] text-mute md:pb-10">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 text-ink" aria-label="Révélo, accueil">
            <Logo size={30} /><b className="display text-2xl tracking-wide">RÉVÉLO</b>
          </Link>
          <p className="mt-3">Les vidéos avant/après des artisans du bâtiment, en Belgique.</p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-3 mt-0 text-sm font-extrabold uppercase tracking-wider text-ink">{col.title}</h2>
            <ul className="m-0 grid list-none gap-2 p-0">
              {col.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="inline-block py-1 hover:text-ink">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto mt-10 flex max-w-[1240px] flex-wrap justify-between gap-3 border-t border-line px-5 pt-6 text-sm">
        <span>© {new Date().getFullYear()} Révélo</span>
        <span>Photos d'illustration : Will Suddreth, Olek Buzunov, 99.films, Mateusz Sobczak (Unsplash).</span>
      </div>
    </footer>
  );
}
