# Révélo

Vidéos avant/après pour les artisans du bâtiment en Belgique francophone : deux photos de chantier deviennent une vidéo verticale prête pour Instagram, TikTok et Facebook.

## Structure

```
apps/web     Application Next.js (App Router, TypeScript, Tailwind CSS v4)
legacy/      Prototype HTML d'origine, gardé comme référence
```

Dans `apps/web` :

- `app/` : routes (`/` accueil, `/studio`, `sitemap.xml`, `robots.txt`)
- `components/marketing/` : sections de la page d'accueil
- `components/studio/` : le studio (pièces, marque, style, aperçu et export)
- `lib/render/` : moteur de rendu Canvas 2D et enregistrement MediaRecorder
- `lib/plans.ts` : offres et limites (source unique)

## Démarrer

Node 20 ou plus récent.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # tests Vitest
npm run typecheck
npm run build
```

Copier `.env.example` en `apps/web/.env.local` et adapter les valeurs. Aucun secret dans le dépôt.

## Déploiement

Netlify, configuré par `netlify.toml` (base `apps/web`).
