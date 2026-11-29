---
name: lot
description: Traiter un lot de lots.md selon le process du projet : vérifier qu'il est prêt, plan validé, TDD, revue avant PR, leçons du lot, preuves, PR vers dev avec CI verte. Utiliser quand l'utilisateur tape « /lot N » ou demande de traiter un lot.
---

# lot · notre façon de développer un lot

Ce skill définit le process du projet. Il s'applique à chaque lot, sans le redire.
Argument : le numéro du lot ($ARGUMENTS).

## 1. Préparer
- Pars de dev à jour, sur une branche dédiée : `git checkout dev && git pull --ff-only origin dev && git checkout -b feature/lot-$ARGUMENTS-<slug>`.
- Trouve l'issue du lot : `gh issue list --label lot --state all --search "Lot $ARGUMENTS"`. Déjà fermée : dis-le et arrête.
- Lis le lot $ARGUMENTS dans lots.md, puis INTENT.md et les règles de .claude/rules/.

## 2. Vérifier que le lot est prêt
Avant tout plan. Un point en échec : dis-le et propose la correction ; ne code rien avant mon accord.
- **Critères au format** « Étant donné …, quand …, alors … » : la commande `awk` de
  `.claude/rules/lots.md` ne liste aucune ligne du lot. Sinon, propose la réécriture.
- **lots.md et l'issue disent la même chose** (parcours et critères) : `gh issue view <N> --json body`.
  Écart : propose de resynchroniser l'issue d'abord (règle `lots.md`).
- **Dépendances levées** : chaque `Bloqué par #X` du corps de l'issue pointe une issue fermée
  (`gh issue view X --json state`). Une ouverte : le lot attend.
- **Bugs ouverts liés** : `gh issue list --label bug --state open` ; un bug qui touche le lot (même
  couche, même écran, ou qui cite le lot) est listé dans le plan, traité dans le lot ou explicitement reporté.

## 3. Planifier, puis attendre ma validation
- Les tâches, couche par couche : présentation, service, données.
- Pour chaque critère d'acceptation : le ou les tests qui le prouvent, et la couche testée.
- Si un critère est flou ou impossible à tester, signale-le.
- **Nouveau terrain** : le lot touche une librairie, un type de fichier ou une couche qu'aucune règle de
  `.claude/rules/` ne couvre (ex. lot 7 : contrôle d'accès, `proxy.ts`) ? Mets dans le plan un brouillon
  de règle, avec sa section « Comment vérifier », et l'ADR s'il y a un choix d'architecture.
- STOP : attends ma validation du plan et des critères avant d'écrire.

## 4. Exécuter en TDD
- Écris d'abord les tests. Ils couvrent les trois couches : service, présentation, données.
- Lance `pnpm test` : ils échouent. Garde cette sortie rouge.
- Écris le code, couche par couche, jusqu'à ce que `pnpm test` passe.
- Un seul commit pour le lot : `feat(lot-$ARGUMENTS): <titre du lot>`. Une correction issue de la revue
  (étape 6) : `fix(lot-$ARGUMENTS): …`.

## 5. Vérifier
- `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint` et `pnpm build` passent.
- Chaque critère a son test. La sortie rouge a été vue avant le code.
- Les règles de .claude/rules/ sont respectées (leurs sections « Comment vérifier »).
- **Écran** : lance `pnpm dev`, ouvre les écrans touchés avec le MCP Playwright, capture-les en clair ET
  en sombre et montre-les-moi. Le MCP ne démarre pas (navigateur absent) : écris « écran non vérifié »
  dans la PR et dis-le, ne prétends pas l'avoir vu.

## 6. Revue avant la PR
- Pousse la branche, puis lance en parallèle l'agent `revue` (sur le diff `dev...HEAD`) et l'agent
  `securite` (sur la branche).
- Constat qui relève du lot : corrige-le dans la branche (`fix(lot-N)`), puis relance l'étape 5.
- Constat hors lot : une issue `relecture` (ou `bug` pour la sécurité) avec le skill `backlog`, qui cite
  le lot. Ne le code pas ici.
- Donne-moi la liste : corrigé, reporté (avec le numéro d'issue), écarté (avec la raison).

## 7. Leçons du lot
Avant la PR, regarde ce qui a coincé pendant le lot :
- un constat de revue (étape 6) qu'une règle aurait évité ;
- une correction que je t'ai faite pendant le lot ;
- un piège rencontré (outil, API, convention) ;
- une erreur déjà vue dans une issue `relecture` d'un lot précédent.

Propose **au plus deux** leçons. Pour chacune : le constat, le moyen le plus solide qui l'empêche (dans
l'ordre : test, règle ESLint, ligne dans une règle de `.claude/rules/`, `CLAUDE.md` seulement si ça vaut
partout), le fichier visé et sa vérification. Compléter une règle existante passe avant en créer une.
Signale aussi une règle que le lot a rendue fausse ou inutile.
Rien n'est écrit sans mon accord. Accepté : commit séparé `docs(rules): …` (ou `chore(config): …` pour
un lint) dans la même branche. Hors du lot : issue avec le skill `backlog`. Rien à signaler : dis-le en une ligne.

## 8. Ouvrir la PR
- Ouvre la PR vers dev (`gh pr create --base dev`) et donne-moi le lien.
- Le corps contient `Closes #N` (l'issue du lot) : elle se fermera à la fusion sur dev.
- Dans le corps : les critères cochés, le test de chaque critère, la sortie rouge puis la sortie verte de
  `pnpm test`, l'état de l'écran (vérifié clair/sombre ou non), les issues ouvertes par la revue, et les leçons retenues.
- **Coche les critères dans l'issue** : réécris son corps avec `- [x]` pour chaque critère prouvé par un
  test (`gh issue edit <N> --body-file …`). Un critère non prouvé reste `- [ ]` et tu le dis.
- **Attends la CI** : `gh pr checks <pr> --watch`. Rouge : corrige sur la branche et attends de nouveau.
  Ne me rends la main qu'avec une CI verte, ou avec l'échec expliqué.

## Nomenclature des commits
Format et portées : skill `git-conventional`. Pour les lots :
- `feat(lot-N): <titre du lot>` : un lot.
- `fix(lot-N): <ce qui est corrigé>` : une correction.
- `chore(<portée>): <quoi>` : mise en place, outillage.
- `docs(<portée>): <quoi>` : documentation.

## Après
- Fusion de la PR : `/backlog-validate N` ferme proprement si GitHub ne l'a pas fait.
- Mise en ligne : `/release`, quand je la demande.

## Règles
- Ne sors pas du lot. Une idée hors lot : signale-la, ne la code pas.
- Ne fusionne jamais : la fusion est à moi.
