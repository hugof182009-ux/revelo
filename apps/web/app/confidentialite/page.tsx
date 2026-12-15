import type { Metadata } from "next";
import { ContactLine, Editor, LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Politique de confidentialité", alternates: { canonical: "/confidentialite" } };

export default function Confidentialite() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        Cette page explique quelles données Révélo traite, pourquoi, où elles sont stockées et comment exercer vos
        droits, conformément au Règlement général sur la protection des données (RGPD).
      </p>

      <h2>Responsable du traitement</h2>
      <Editor />

      <h2>Sans compte</h2>
      <p>
        Le studio fonctionne sans inscription. Dans ce cas, vos photos ne quittent pas votre appareil : la vidéo est
        fabriquée dans votre navigateur. Vos réglages (nom, couleur, logo) sont gardés dans le stockage de votre
        navigateur, sur votre appareil seulement.
      </p>

      <h2>Avec un compte : les données traitées</h2>
      <ul>
        <li><strong>Votre adresse e-mail</strong>, pour vous connecter par lien de connexion.</li>
        <li><strong>Votre kit de marque</strong> : nom de l'entreprise, téléphone, site ou compte Instagram, couleur, style, logo.</li>
        <li><strong>Vos chantiers</strong> : titres, pièces, points de détail et photos que vous choisissez d'enregistrer.</li>
        <li><strong>Le compteur de vidéos</strong> : date, format, durée, pour appliquer les limites de l'offre.</li>
        <li><strong>Votre abonnement</strong> : offre, statut et dates. Le paiement est traité par Stripe : nous ne voyons jamais votre numéro de carte.</li>
      </ul>

      <h2>Pourquoi</h2>
      <ul>
        <li>Fournir le service que vous demandez (compte, studio, abonnement) : exécution du contrat.</li>
        <li>Facturer et conserver les pièces comptables : obligation légale.</li>
        <li>Protéger le service contre les abus (limites d'envoi, sécurité) : intérêt légitime.</li>
      </ul>
      <p>Vos photos ne servent qu'à fabriquer vos vidéos. Elles ne sont ni vendues, ni montrées à d'autres clients, ni utilisées pour entraîner une intelligence artificielle.</p>

      <h2>Où sont vos données</h2>
      <ul>
        <li><strong>Supabase</strong> (comptes, chantiers, photos) : centre de données de Francfort, Union européenne.</li>
        <li><strong>Stripe</strong> (paiements et factures) : Stripe Payments Europe, Irlande.</li>
        <li><strong>Netlify</strong> (hébergement du site) : États-Unis, avec les garanties prévues par le RGPD pour les transferts hors de l'Union européenne.</li>
      </ul>

      <h2>Combien de temps</h2>
      <ul>
        <li>Compte, kit de marque et chantiers : tant que votre compte existe.</li>
        <li>Photos d'un chantier : supprimées quand vous supprimez le chantier.</li>
        <li>Factures et pièces comptables : pendant la durée de conservation imposée par la loi belge.</li>
      </ul>

      <h2>Cookies</h2>
      <p>
        Révélo n'utilise que les cookies nécessaires pour vous garder connecté. Aucun cookie publicitaire, aucune mesure
        d'audience, aucun pixel de réseau social.
      </p>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez demander l'accès à vos données, leur correction, leur suppression, leur portabilité, ou vous opposer
        à un traitement, <ContactLine />. Nous répondons dans un délai d'un mois. Vous pouvez aussi introduire une
        plainte auprès de l'Autorité de protection des données (<a href="https://www.autoriteprotectiondonnees.be" rel="noopener noreferrer">autoriteprotectiondonnees.be</a>).
      </p>
    </LegalPage>
  );
}
