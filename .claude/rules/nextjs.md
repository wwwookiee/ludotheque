---
description: "Next.js 16 avec Cache Components : données dynamiques sous Suspense, cache explicite, server-only, actions comme entrées non fiables, proxy.ts, error.tsx."
paths:
  - "src/app/**"
  - "src/components/**"
  - "src/proxy.ts"
  - "src/container.ts"
  - "next.config.ts"
---

# Next.js 16

Ce n'est pas le Next de tes souvenirs : avant d'utiliser une API, lis sa page dans
`node_modules/next/dist/docs/` (voir `AGENTS.md`). `next.config.ts` active `cacheComponents` et
`partialPrefetching`.

## Rendu et cache

- Les données sont dynamiques par défaut. Ce qui dépend de la requête (`searchParams`, `params`,
  `cookies()`, `headers()`, lecture de la base) se lit dans un composant placé sous `<Suspense>`,
  avec un fallback, comme `Games` dans `page.tsx`. Sinon le build échoue.
- `params` et `searchParams` sont des `Promise` : on les attend (`await`) dans le composant sous
  Suspense, jamais dans la page qui l'enveloppe.
- `"use cache"` seulement par choix explicite, avec `cacheTag` et `cacheLife`, et jamais sur une
  donnée propre à un visiteur. Aujourd'hui rien n'est mis en cache : la liste se relit à chaque
  requête.
- Après une écriture, l'action rafraîchit ce qu'elle a changé (`revalidatePath("/")`, ou
  `revalidateTag` si un cache est tagué), et seulement après un succès.
- Pas d'export `runtime` (Cache Components exige Node) ni d'option de segment héritée
  (`dynamic`, `revalidate`, `fetchCache`) : avec Cache Components elles font échouer la route ;
  `"use cache"` et `cacheLife` les remplacent.

## Serveur et client

- Composant serveur par défaut ; `"use client"` le plus bas possible (voir `presentation.md`).
- Ce qui passe d'un composant serveur à un composant client est sérialisable et minimal : les
  champs affichés, pas un objet de la base ni une fonction autre qu'une action serveur.
- `src/container.ts` importe `server-only` : l'importer depuis un composant client casse le build.
  `src/data` ne l'importe pas (les scripts le chargent avec Node) ; `pnpm lint` l'interdit dans
  `src/app` et `src/components`.
- Variables d'environnement : sans `NEXT_PUBLIC_`, elles restent côté serveur. Jamais de
  `NEXT_PUBLIC_` sur un secret ni sur `DATABASE_*`.

## Actions serveur

- Une action est une entrée publique : n'importe qui peut envoyer le même POST sans passer par
  l'écran. Elle reste mince (saisie brute → service → rafraîchissement → résultat, voir
  `validation-serveur.md`).
- Masquer un formulaire n'est pas une protection : quand l'accès sera restreint (lot 7, #17), la
  vérification se fera dans chaque action, pas seulement dans la page ou le proxy.
- Les actions vivent dans des fichiers `"use server"` (`src/app/actions.ts`), pas en ligne dans un
  composant : rien de secret n'est capturé dans une fermeture envoyée au client.

## Fichiers de convention

- `src/proxy.ts`, pas `middleware.ts` (renommé et déprécié en Next 16). Il ne remplace pas la
  vérification dans les actions.
- `src/app/error.tsx` affiche les pannes imprévues (base injoignable) avec « Réessayer » (`retry`).
  Un refus du service n'y arrive jamais : il s'affiche dans le formulaire. En production, le message
  d'une erreur serveur n'est pas transmis, seulement son `digest`.
- `not-found.tsx` quand une route dynamique pourra viser une ressource absente.

## Comment vérifier

- `pnpm build` passe : il échoue si une donnée dynamique est lue hors `<Suspense>`.
- Pas de middleware (doit ne rien afficher) : `ls src/middleware.ts middleware.ts 2>/dev/null`
- Pas d'export interdit (doit ne rien afficher) :
  `grep -rnE "export const (runtime|dynamic|revalidate|fetchCache)\b" src/app`
- Aucun secret exposé (doit ne rien afficher) : `grep -rn "NEXT_PUBLIC_" src | grep -iE "database|token|secret|key"`
- `server-only` en place (doit afficher une ligne) : `grep -n '^import "server-only"' src/container.ts`
- Pas d'action en ligne (doit ne rien afficher) :
  `grep -rn '"use server"' src/app src/components --include='*.tsx'`
