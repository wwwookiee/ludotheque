---
description: "Couche présentation : passer par @/container, composants du design system, jetons du thème seulement."
paths:
  - "src/app/**"
  - "src/components/**"
---

# Couche présentation

- N'appelle que la couche service, via `@/container`. Jamais `@/data` ni `@libsql/*`.
- N'utilise que les composants du design system (`src/components/ui/`) et des classes Tailwind
  sur les jetons shadcn (`bg-card`, `text-muted-foreground`…).
- Aucune couleur en dur : ni hex, `rgb()`, `oklch()`, ni valeur arbitraire (`bg-[#…]`), ni
  couleur de palette Tailwind (`bg-red-500`, `text-white`). Une couleur manque ? On l'ajoute au
  thème dans `globals.css`, en clair ET en sombre.
- Composant serveur par défaut. `"use client"` seulement pour l'interactivité (état, événements).
- Aucune règle métier ici : ni validation, ni tri, ni filtre. Quand le service refuse une saisie,
  afficher son message tel quel et garder la saisie de l'utilisateur.
- Tout écran est vérifié en clair ET en sombre.
- Un composant nouveau ou modifié met aussi à jour `/design-system` (voir `design-system.md`).

## Accessibilité

- Tout bouton ou lien a un nom accessible qui dit l'action et sa cible : son texte, ou un
  `aria-label` quand il n'y a qu'une icône ou que plusieurs se ressemblent (« Supprimer Catan »).
- Tout champ a son libellé relié (`Field`, qui pose `<Label htmlFor>`) ; pas de placeholder comme
  seul libellé.
- Une erreur s'affiche dans un élément `role="alert"` avec un `id` ; chaque champ fautif porte
  `aria-invalid` et `aria-describedby` vers ce message (comme `game-fields.tsx` et `filters.tsx`).
- Tout se fait au clavier : éléments natifs (`button`, `a`, `input`) ou composants `ui/`, jamais un
  `div` cliquable ; le focus reste visible.
- Une action destructrice ou une confirmation garde le jeu nommé dans le texte, pas seulement « Êtes-vous sûr ? ».
- Les tests d'interaction trouvent les éléments par rôle et nom (`tests-interaction.md`) : un élément
  introuvable ainsi est un défaut ici.

## Comment vérifier

- `pnpm lint` : bloque `@/data` et `@libsql/*` dans `src/app`, et toute couleur en dur dans
  `src/app` et `src/components` (hors `ui/`).
- `"use client"` justifié : `grep -rln '"use client"' src/app src/components`, et chaque fichier
  listé a un état ou un événement. Aucune commande ne le prouve, c'est une relecture.
- Ouvrir la page et basculer clair/sombre avec le bouton.
- Aucun élément cliquable non natif (doit ne rien afficher) :
  `grep -rnE '<(div|span|li)[^>]*onClick' src/app src/components --include='*.tsx' | grep -v '/ui/'`
- Champ fautif relié à son message : `grep -rn 'aria-invalid' src/components --include='*.tsx' | grep -v '/ui/'`
  donne des lignes qui posent aussi `aria-describedby`.
- Parcourir l'écran au clavier seul (Tab, Entrée, Échap) : chaque geste est faisable, le focus se voit.
