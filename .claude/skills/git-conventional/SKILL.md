---
name: git-conventional
description: Écrit et vérifie les messages de commit au format Conventional Commits. À utiliser avant chaque commit, ou quand on demande un message de commit.
---

# git-conventional · des commits lisibles

Ce skill rédige et vérifie le message. Il ne committe pas : on ne committe que sur demande.

## Le format

```
<type>[(portée)]: <description>

[corps, facultatif]

[pied, facultatif : BREAKING CHANGE: …]
```

## Les types

| Type | Pour |
|---|---|
| `feat` | une fonctionnalité |
| `fix` | une correction de bug |
| `docs` | la documentation seule |
| `style` | la mise en forme, sans changer le comportement |
| `refactor` | une réécriture, sans changer le comportement |
| `perf` | une amélioration de performance |
| `test` | des tests ajoutés ou modifiés |
| `build` | le build ou les dépendances |
| `ci` | la configuration de la CI |
| `chore` | la maintenance, l'outillage |
| `revert` | l'annulation d'un commit |

## Les règles

- Le type est l'un de ceux du tableau.
- La portée est facultative, en minuscules : lettres, chiffres, tirets. Prends la couche touchée : `ui` (`src/app`, `src/components`), `games` (`src/services`), `data` (`src/data`), `container` (`src/container.ts`), `config` (ESLint, Vitest, Next, scripts comme `db:push`), ou `deps`, `rules` (`.claude/`), `docs`.
- Sous `.claude/` : `docs(rules)` pour le texte d'une règle, d'un agent ou d'un skill ; `chore(rules)` pour l'outillage (réglages, hooks).
- La description commence par une minuscule, à l'impératif (« add », « ajoute »), sans point final. L'en-tête entier (type, portée et description) fait 100 caractères au plus.
- Un changement qui casse la compatibilité : `!` après le type (`feat!:`) et un pied `BREAKING CHANGE:` qui dit quoi faire.
- Un commit = un changement. Deux changements sans rapport : deux commits.

## Exemples

```
feat(ui): ajoute le tri par durée dans la liste
fix(games): refuse un nombre de joueurs négatif
fix(data): convertit la violation d'unicité en DuplicateGameError
chore(deps): met à jour next
```

Refusés : `Ajout de la page` (pas de type), `feat ajoute la page` (pas de deux-points), `feat(UI): ajoute la page` (portée en majuscules), `feat: Ajoute la page.` (majuscule et point final).
