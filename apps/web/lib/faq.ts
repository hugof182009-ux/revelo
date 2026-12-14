export interface FaqItem { q: string; a: string }

/** Les vraies objections des artisans. Sert à la page et au balisage FAQPage. */
export const FAQ: readonly FaqItem[] = [
  { q: "Je ne suis pas doué avec les réseaux sociaux. C'est pour moi ?", a: "Oui. Vous ajoutez deux photos, vous touchez les détails, vous enregistrez. La vidéo est prête à publier : il ne reste qu'à l'envoyer sur Instagram, Facebook ou TikTok depuis votre téléphone." },
  { q: "Mes photos sont prises au téléphone. Ça suffit ?", a: "Oui. Prenez la photo avant et la photo après depuis le même endroit, avec de la lumière. C'est tout ce qu'il faut." },
  { q: "Combien de temps ça prend ?", a: "Environ 3 minutes pour ajouter les photos et pointer les détails. La création de la vidéo dure le temps de la vidéo, entre 15 et 35 secondes." },
  { q: "La vidéo invente-t-elle des choses ?", a: "Non. Révélo n'utilise que vos vraies photos. Les mouvements de caméra et les zooms montrent votre travail tel qu'il est : vos clients voient exactement ce que vous avez réalisé." },
  { q: "Ça marche pour les toitures, les façades, les jardins ?", a: "Oui. Tout chantier qui se voit en deux photos marche : toiture, façade, terrasse, jardin, cuisine, salle de bain, peinture, sols." },
  { q: "Je peux annuler quand je veux ?", a: "Oui. L'abonnement est sans engagement. Vous gardez les vidéos déjà créées." },
  { q: "Mes photos sont-elles envoyées quelque part ?", a: "Non. Dans cette version, tout est préparé dans votre navigateur. Vos photos restent sur votre appareil." },
];
