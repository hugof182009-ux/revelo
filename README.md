# Révélo

Vidéos avant/après pour les artisans du bâtiment en Belgique francophone : deux photos de chantier deviennent une vidéo verticale prête pour Instagram, TikTok et Facebook.

## Structure

```
apps/web     Application Next.js (App Router, TypeScript, Tailwind CSS v4)
supabase/    Migrations SQL et tests pgTAP de la base (comptes, droits RLS)
scripts/     Outils de développement (tests de la base en local)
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
npm run test:db    # migrations + tests de sécurité de la base (Postgres 16 et pgTAP requis)
npm run typecheck
npm run build
```

Copier `.env.example` en `apps/web/.env.local` et adapter les valeurs. Aucun secret dans le dépôt.

## Comptes (Supabase)

Sans variables Supabase, le site et le studio marchent sans compte, et `/compte` renvoie vers `/connexion`.

1. Créer un projet Supabase (région UE).
2. Appliquer `supabase/migrations/*.sql` dans l'éditeur SQL, dans l'ordre.
3. Authentication > URL Configuration : Site URL = adresse du site, et ajouter `https://<site>/auth/callback` aux Redirect URLs.
4. Renseigner les variables de `.env.example` dans Netlify.

## Déploiement (Cloudflare Workers, plan gratuit)

Le site tourne sur Cloudflare Workers grâce à OpenNext (`apps/web/wrangler.jsonc`, `apps/web/open-next.config.ts`).

- Tester en local dans l'environnement Cloudflare : `npm run cf:preview -w @revelo/web` (variables dans `apps/web/.dev.vars`).
- Déploiement automatique : Cloudflare > Workers & Pages > projet relié au dépôt GitHub, dossier racine `apps/web`,
  commande de build `npx opennextjs-cloudflare build`, commande de déploiement `npx opennextjs-cloudflare deploy`.
- Variables de build (lues à la construction) : `NEXT_PUBLIC_*` et `LEGAL_*`.
- Variables d'exécution (Settings > Variables and secrets) : `STRIPE_*`, `SUPABASE_SECRET_KEY` (en secret), et de nouveau les `NEXT_PUBLIC_*`.
