import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, Editor, LegalPage } from "@/components/legal/LegalPage";
import { formatEur, getPlan } from "@/lib/plans";

export const metadata: Metadata = { title: "Conditions d'utilisation et de vente", alternates: { canonical: "/conditions" } };

export default function Conditions() {
  const free = getPlan("gratuit");
  const pro = getPlan("pro");
  return (
    <LegalPage title="Conditions d'utilisation et de vente">
      <h2>1. Qui vend</h2>
      <Editor />

      <h2>2. À qui s'adresse Révélo</h2>
      <p>
        Révélo est un service destiné aux professionnels du bâtiment (indépendants et entreprises). En souscrivant
        une offre payante, vous déclarez agir à des fins professionnelles.
      </p>

      <h2>3. Le service</h2>
      <p>
        Révélo transforme vos photos de chantier avant/après en vidéo. La vidéo est fabriquée dans votre navigateur à
        partir de vos propres photos ; Révélo n'invente aucun détail. Le service évolue : nous pouvons l'améliorer,
        sans retirer une fonction essentielle d'une offre payée en cours.
      </p>

      <h2>4. Les offres</h2>
      <ul>
        <li><strong>Gratuit</strong> : {free.videosPerMonth} vidéos par mois avec un compte, filigrane Révélo, format 9:16.</li>
        <li><strong>Pro</strong> : {formatEur(pro.monthlyEur)} HTVA par mois ou {formatEur(pro.yearlyEur)} HTVA par an ; vidéos illimitées dans un usage normal, sans filigrane, avec votre logo, formats 9:16 et 4:5.</li>
      </ul>
      <p>Les prix sont hors TVA ; la TVA applicable est ajoutée sur la facture. Le détail à jour figure sur la <Link href="/#tarifs">page des tarifs</Link>.</p>

      <h2>5. Paiement et renouvellement</h2>
      <p>
        Le paiement se fait par carte ou par un autre moyen proposé par Stripe, notre prestataire de paiement.
        L'abonnement se renouvelle automatiquement à la fin de chaque période (mois ou année). La facture est disponible
        dans votre espace client.
      </p>

      <h2>6. Sans engagement</h2>
      <p>
        Vous pouvez résilier à tout moment depuis « Mon compte », bouton « Gérer mon abonnement ». La résiliation prend
        effet à la fin de la période déjà payée ; la période commencée n'est pas remboursée. Vous gardez les vidéos
        déjà créées.
      </p>

      <h2>7. Vos photos et vos vidéos</h2>
      <p>
        Vous garantissez avoir le droit d'utiliser les photos que vous importez (photos de vos chantiers, avec l'accord
        de vos clients si elles montrent leur domicile). Les vidéos créées vous appartiennent. Révélo n'utilise vos
        photos que pour fabriquer vos vidéos (voir la <Link href="/confidentialite">politique de confidentialité</Link>).
      </p>

      <h2>8. Disponibilité et responsabilité</h2>
      <p>
        Nous faisons de notre mieux pour que Révélo fonctionne en continu, sans pouvoir le garantir. Gardez une copie
        de vos photos. Notre responsabilité est limitée au montant payé pour les douze derniers mois.
      </p>

      <h2>9. Contact et litiges</h2>
      <p>
        Pour toute question ou réclamation, contactez-nous <ContactLine />. Le droit belge s'applique ; à défaut
        d'accord amiable, les tribunaux du siège de l'éditeur sont compétents.
      </p>
    </LegalPage>
  );
}
