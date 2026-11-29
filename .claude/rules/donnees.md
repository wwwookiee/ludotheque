---
description: "Couche données : seul accès à la base via @libsql/client, sans règle métier, SQL paramétré."
paths:
  - "src/data/**"
---

# Couche données

- Seule couche qui parle à la base (Turso, `@libsql/client`).
- Implémente `GameRepository` (défini dans `src/services`). Stocke et lit, sans règle métier :
  validation, calcul de la clé d'unicité (`normalizeKey`) et tri restent au service. Le dépôt
  garantit seulement que la clé est unique (index unique) et lève `DuplicateGameError` sinon :
  le service ne relit pas toute la table pour vérifier les doublons.
- Requêtes paramétrées uniquement, jamais de SQL concaténé.
- Les erreurs de la base sont converties en erreurs du domaine : rien de libSQL ne remonte.
- Chaque implémentation passe la même suite de tests de contrat (`repository.contract.ts`),
  pour que changer de stockage ne change rien à l'app.
- Changer de stockage = une nouvelle implémentation ici + une ligne dans `src/container.ts`.
- Le dépôt mémoire ne sert qu'aux tests : il ne persiste rien. `container.ts` branche le dépôt
  libSQL ; y brancher le dépôt mémoire casserait « mes jeux sont toujours là après redémarrage ».
- Les clés et l'URL de la base viennent de l'environnement, jamais du code :
  - en local, rien : sans `DATABASE_URL`, l'app utilise `file:local.db`. Ne jamais mettre les
    valeurs Turso dans `.env.local`, sinon l'app locale écrit dans la base en ligne ;
  - en ligne, `DATABASE_URL` et `DATABASE_AUTH_TOKEN` dans les variables Vercel ;
  - pour `pnpm db:push` (schéma et copie de `local.db` vers Turso), dans `.env.turso`, ignoré par git.
- Les scripts de `scripts/` qui touchent la base passent par `src/data` (`migrate`, `exportGames`),
  sans requête à eux.

## Comment vérifier

- `pnpm lint` : bloque `@libsql/*` dans `src/app` et `src/services`.
- Rien hors de `src/data` n'importe la base (doit ne rien afficher ; `scripts/` crée seulement le client) :
  `grep -rn "@libsql" src --include='*.ts' --include='*.tsx' | grep -v '^src/data/'`
- Aucune requête SQL dans `scripts/` (doit ne rien afficher) :
  `grep -rniE 'select|insert|update|delete|execute|batch' scripts`
- SQL concaténé (doit ne rien afficher, aide à la relecture, pas une garantie) :
  `grep -rnE '\$\{' src/data --include='*.ts' | grep -iE 'select|insert|update|delete'`
- `pnpm test` passe, suite de contrat comprise sur chaque implémentation (libSQL et mémoire).
- Quelle implémentation est branchée : `cat src/container.ts`.
- Aucun secret versionné : `git grep -nE 'authToken|libsql://' -- . ':!.env.example'`
