---
description: "Écrire et modifier les lots et l'intention : critères testables en Étant donné / quand / alors, lots.md et issues GitHub synchronisés."
paths:
  - "lots.md"
  - "INTENT.md"
---

# Lots et intention

`INTENT.md` dit le besoin et les règles métier ; `lots.md` le découpe en lots livrables. Chaque lot
a son issue GitHub (label `lot`, titre « Lot N · <titre> »), que traitent `/lot N`, la revue et
`backlog-validate`.

- Un lot est une chose que l'utilisateur fait de bout en bout, de l'écran à la base, livrée en une
  PR sur `dev`. Son titre commence par un verbe.
- Un lot = un titre `## Lot N · <titre>`, un paragraphe qui décrit le parcours, puis ses critères.
- Chaque critère suit `Étant donné <état>, quand <geste>, alors <résultat observable>.` Un seul geste
  par critère ; le résultat se voit à l'écran ou après redémarrage, jamais « le code fait X ».
- Un critère doit pouvoir être prouvé par un test (service, présentation ou données). Valeurs
  concrètes (« Catan », min 5 et max 3), pas « un jeu quelconque ». Flou ou intestable : réécris-le
  ou signale-le, ne le laisse pas tel quel.
- Une règle métier nouvelle ou changée va d'abord dans `INTENT.md`, puis dans les critères des lots
  concernés. Un lot ne contredit jamais `INTENT.md`.
- Les numéros de lot ne se réutilisent pas et l'ordre reste celui de livraison.
- **Synchronisation** : modifier un lot dans `lots.md` (titre, parcours ou critère) oblige à mettre à
  jour le corps de son issue dans la même session (`gh issue edit <n> --body-file …`), critères en
  cases `- [ ]`. Un lot ajouté : son issue est créée avec le skill `backlog`. Sinon `/lot N` et la revue
  travaillent sur deux versions du lot.
- Un lot déjà livré (issue fermée) ne se réécrit pas : un changement de besoin fait un nouveau lot.

## Comment vérifier

- Chaque critère d'un lot suit le format (doit ne rien afficher ; « Pour chaque lot » n'est pas vérifié) :
  `awk '/^## /{lot=/^## Lot /} lot && /^- / && !/^- Étant donné .+, quand .+, alors .+\.$/ {print NR": "$0}' lots.md`
- Chaque lot a son issue (compare les deux listes) :
  `grep -oE '^## Lot [0-9]+' lots.md` et `gh issue list --label lot --state all --json title --jq '.[].title'`
- Après une modification d'un lot, le corps de l'issue reprend les mêmes critères :
  `gh issue view <n> --json body --jq .body`
