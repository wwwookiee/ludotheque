---
name: backlog-validate
description: Clôturer une issue du backlog dont le travail est livré sur dev — vérifier la preuve, fermer l'issue comme terminée avec un commentaire, puis ranger son worktree. Utiliser quand l'utilisateur tape « /backlog-validate N » ou dit qu'un lot, un bug ou une relecture est fini.
argument-hint: "<numéro d'issue, ex. 4 ou #4>"
allowed-tools: Read, Bash, Agent
---

# backlog-validate · fermer ce qui est livré

Le backlog vit dans les issues GitHub (skill `backlog`). Valider = fermer l'issue comme terminée.
La fermeture est l'historique : `backlog-view` l'affiche « validé ». Aucun fichier à tenir à jour.

Pourquoi ce skill : un `Closes #N` ne ferme l'issue que s'il arrive sur `dev` (branche par défaut).
Une PR mergée ailleurs, ou sans `Closes`, laisse l'issue ouverte.

## Étapes

1. **L'issue.** `$ARGUMENTS` est un numéro (`4` ou `#4`). Pas de numéro : demande-le. Pas de recherche
   par titre. `gh issue view <N> --json state,title,labels`. Déjà fermée (par un `Closes`) : dis-le et passe à l'étape 4.
2. **La preuve, sur `dev`.** `git fetch --quiet`, puis cherche :
   - une PR mergée qui la cite (pas `--search "<N>"` : il remonte toute PR contenant le chiffre) :
     `gh pr list --state merged --limit 200 --json number,title,baseRefName,mergedAt,body --jq '.[] | select(.body | test("#<N>\\b"))'` ;
   - un commit sur `origin/dev` qui la cite : `git log origin/dev --oneline -E --grep "#<N>\b"` ;
   - pour un lot (titre « Lot L · … »), son commit `feat(lot-L)` du skill `lot`, qui ne cite pas
     toujours l'issue : `git log origin/dev --oneline --grep "(lot-L)" -F`.
   Une PR mergée vers `main` ou un commit trouvé ailleurs compte seulement s'il est aussi dans
   `origin/dev` (`git merge-base --is-ancestor <sha> origin/dev`). Une PR fermée sans merge ne prouve rien,
   même si ses commits sont arrivés sur `dev` autrement : c'est le commit qui fait foi.
   **Aucune preuve : ne ferme pas.** Dis ce que tu as cherché et laisse l'utilisateur décider. Fermer une
   issue dont le code n'est pas sur `dev` cache du travail qui reste à faire.
3. **Fermer**, en français, avec la preuve :
   `gh issue close <N> --reason completed --comment "Livré sur dev par <PR #x ou commit sha> (<date>). Fermée à la main : <pourquoi le Closes n'a pas suffi>."`
4. **Critères et relectures** (aussi pour une issue déjà fermée) :
   - Lot : chaque critère du corps est coché (`- [x]`). Des `- [ ]` restants : liste-les et demande s'ils
     sont prouvés (alors coche-les avec `gh issue edit`, en citant le test) ou s'ils restent à faire (alors
     rouvre ou crée une issue, et ne présente pas le lot comme fini).
   - Relectures ouvertes sur ce lot : `gh issue list --state open --label relecture --search "#<N>"`, plus
     celles qui citent le lot (« Lot L », « lot L »). Liste-les : elles ne bloquent pas la fermeture, mais
     le lot n'est propre qu'une fois traitées.
5. **Le worktree.** Cherche-le dans `git worktree list --porcelain` : branche `<type>/<N>-…` ou dossier
   `.claude/worktrees/<N>-…`. Jamais deviné : aucun → dis-le en une ligne ; plusieurs → liste-les et demande.
   Trouvé : il doit être propre (`git -C <chemin> status --porcelain` vide) et sa branche déjà sur
   `origin/dev` (`git merge-base --is-ancestor <branche> origin/dev`). Sinon arrête et montre ce qui reste :
   une issue livrée avec du travail non fusionné est une contradiction à signaler, pas à forcer.
   Tout est bon : fais supprimer le worktree par l'agent `worktree-manager` (il ferme aussi son serveur de dev).
6. **Compte rendu** : l'issue fermée (lien) et sa preuve, l'état des critères et des relectures, le worktree rangé ou la raison de le garder.

## Règles
- Une issue par appel. Jamais `--reason "not planned"` ici : un abandon passe par `backlog-remove`.
- Jamais `--force` ni `-D`. Jamais de commit : ce skill ne modifie aucun fichier du repo.
