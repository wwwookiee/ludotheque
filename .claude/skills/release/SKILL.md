---
name: release
description: Préparer la mise en ligne — lister ce qui est sur dev et pas encore sur main, vérifier la CI, puis ouvrir la PR dev → main avec un résumé lisible. Ne fusionne jamais. Utiliser seulement quand l'utilisateur tape « /release » ou demande de mettre en ligne / promouvoir dev.
argument-hint: "[--dry-run]"
allowed-tools: Read, Bash
---

# release · mettre dev en ligne

La production Vercel suit `main` ; le travail vit sur `dev`. Promouvoir `dev` est une décision de mise en
ligne : ce skill ne la prend jamais seul, il prépare la PR et la fusion reste à l'utilisateur.
C'est le seul cas où une PR vise `main` (`--base main`).
`--dry-run` : étapes 1 à 3 seulement, sans ouvrir de PR.

## Étapes

1. **L'écart.** `git fetch --quiet`, puis `git log --oneline --no-merges origin/main..origin/dev`.
   Vide : rien à mettre en ligne, dis-le et arrête. Une PR `dev → main` déjà ouverte
   (`gh pr list --base main --head dev --state open`) : donne son lien, mets son corps à jour (étape 4)
   au lieu d'en ouvrir une autre.
2. **Le résumé**, depuis les sujets de commit (format `git-conventional`), regroupé et en français clair :
   - **Lots** : `feat(lot-N)` → « Lot N · <titre> » et son issue ;
   - **Fonctionnalités** et **Corrections** : les autres `feat` et `fix`, une ligne chacun ;
   - **Interne** (tests, CI, règles, outillage) : en une ligne de comptage, sans détail.
   Ajoute les issues fermées par ces commits (`Closes #N`, `feat(lot-N)`).
3. **Prêt ?** Sur la tête de `origin/dev` :
   - CI verte : `gh api repos/{owner}/{repo}/commits/$(git rev-parse origin/dev)/check-runs --jq '.check_runs[] | "\(.name) \(.conclusion)"'`.
     Un échec ou une CI absente : arrête et dis-le, pas de PR.
   - Rien d'inquiétant : bugs ouverts (`gh issue list --label bug --state open`) qui touchent ce qui part,
     surtout la sécurité (ex. #17 avant toute mise en ligne publique). Liste-les et demande si on y va quand même.
   - Une migration de schéma dans l'écart (`src/data/libsql-migrate.ts` modifié) : rappelle
     `pnpm db:push --schema-only` sur Turso avant ou juste après la fusion.
4. **La PR** (sauf `--dry-run`) :
   `gh pr create --base main --head dev --title "Mise en ligne : <lots ou résumé court>" --body "<résumé de l'étape 2, état de la CI, points de l'étape 3>"`.
   Donne le lien. Rappelle que `main` est protégée : la fusion attend la CI verte et se fait sur GitHub.
5. **Après la fusion** (quand l'utilisateur le dit) : rappelle de vérifier le site en ligne (déploiement
   Vercel de `main`) et, si une migration est partie, que `db:push --schema-only` a été fait. Rien d'automatique.

## Règles
- Ne fusionne jamais, ne pousse jamais sur `main`, n'ouvre pas la PR si la CI de `dev` n'est pas verte.
- Pas de fichier de changelog : le corps de la PR est l'historique de la mise en ligne.
