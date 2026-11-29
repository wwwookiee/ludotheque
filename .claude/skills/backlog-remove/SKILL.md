---
name: backlog-remove
description: Abandonner une issue du backlog — la fermer comme non prévue avec la raison, fermer sa PR ouverte, et décider avec l'utilisateur du sort de son worktree. Utiliser quand l'utilisateur tape « /backlog-remove N » ou demande d'annuler, d'abandonner ou de retirer un sujet du backlog.
argument-hint: "<numéro d'issue> [raison]"
allowed-tools: Read, Bash, Agent, AskUserQuestion
---

# backlog-remove · abandonner proprement

Abandonner = fermer l'issue **comme non prévue**. `backlog-view` l'affiche alors « annulé ».
Jamais `--reason completed` : ce serait déclarer livré un travail abandonné, et cette erreur dure.

## Étapes

1. **L'issue.** Le premier mot de `$ARGUMENTS` est le numéro (`12` ou `#12`), le reste la raison. Pas de
   numéro : demande-le. `gh issue view <N> --json state,title,labels,body`. Déjà fermée : dis-le et arrête.
2. **Confirmer.** Montre le numéro, le titre et le label, et demande la confirmation (`AskUserQuestion`).
   Pas de raison donnée : demande-la dans la même question, sans en inventer une.
   Un lot (`lot`) : rappelle que `lots.md` le décrit encore ; ce skill ne modifie pas `lots.md`.
   Une issue qui en bloque d'autres (`Bloqué par #<N>` dans d'autres issues :
   `gh issue list --search "Bloqué par #<N>"`) : signale-les.
3. **Fermer** : `gh issue close <N> --reason "not planned" --comment "Abandonnée : <raison>."`
4. **La PR ouverte.** Cherche celles qui citent l'issue (`gh pr list --state open --search "<N> in:body"`)
   et celle de sa branche (étape 5). Ferme-les avec le même motif : `gh pr close <n> --comment "<raison>"`.
5. **Le worktree.** Cherche-le dans `git worktree list --porcelain` : branche `<type>/<N>-…` ou dossier
   `.claude/worktrees/<N>-…`. Jamais deviné : aucun → dis-le en une ligne ; plusieurs → liste-les et demande.
   Ici, du travail non fusionné est **le cas normal** : il n'existe nulle part ailleurs. Inspecte d'abord :
   `git -C <chemin> status --porcelain`, puis `git fetch --quiet` et `git log origin/dev..<branche> --oneline`.
   - Rien ne serait perdu : fais supprimer le worktree par l'agent `worktree-manager`.
   - Quelque chose serait perdu : montre les fichiers et les commits, et demande : le supprimer quand même,
     le garder, ou pousser la branche d'abord. Ne décide pas à sa place. Supprimer quand même : seulement
     sur ce choix explicite, et c'est le seul cas où `--force` / `-D` est permis.
6. **Compte rendu** : l'issue fermée comme non prévue (lien), les PR fermées, le worktree supprimé ou gardé.

## Règles
- Une issue par appel. Ce skill ne modifie aucun fichier du repo et ne commite rien.
