import type { Metadata } from "next";
import Link from "next/link";
import { Editor, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales" } };

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales">
      <h2>Éditeur du site</h2>
      <Editor />

      <h2>Hébergement</h2>
      <ul>
        <li><strong>Site :</strong> Netlify, Inc., San Francisco, États-Unis.</li>
        <li><strong>Comptes, chantiers et photos :</strong> Supabase, centre de données de Francfort (Union européenne).</li>
        <li><strong>Paiements :</strong> Stripe Payments Europe, Dublin, Irlande.</li>
      </ul>

      <h2>Propriété intellectuelle</h2>
      <p>
        Le nom Révélo, le site et le studio sont protégés. Les vidéos que vous créez avec vos propres photos vous
        appartiennent : vous pouvez les publier où vous voulez.
      </p>
      <p>Photos d'illustration du site : Will Suddreth, Olek Buzunov, 99.films et Mateusz Sobczak, sur Unsplash.</p>

      <h2>Données personnelles</h2>
      <p>Voir la <Link href="/confidentialite">politique de confidentialité</Link> et les <Link href="/conditions">conditions d'utilisation et de vente</Link>.</p>
    </LegalPage>
  );
}
