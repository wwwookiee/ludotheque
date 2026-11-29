# ADR 002 — Tests d'interaction des composants avec jsdom et Testing Library

- Status: accepted
- Date: 2026-11-29
- Scope: story #13

## Context
Les tests de composants rendaient en HTML (`renderToString`) dans l'environnement Node de Vitest :
aucun DOM, donc aucun clic possible. Le critère 3 du lot 4 (« Annuler » ne supprime pas) demande de
prouver un enchaînement d'interactions sur `GameItem`.

## Decision
`jsdom` et `@testing-library/react` en devDependencies. Un fichier de test qui a besoin d'un DOM
l'active par l'en-tête `// @vitest-environment jsdom` ; les autres restent en Node. Les clics passent
par `fireEvent`, les éléments sont trouvés par rôle et nom accessible.

## Considered options
- Mocker `useState` de React et appeler les composants comme des fonctions — rejected because fragile
  (dépend des hooks internes) et ne teste pas de vrais clics : un bouton mal branché passe inaperçu.
- `jsdom` global dans `vitest.config` — rejected because ralentit tous les tests pour quelques fichiers.
- `@testing-library/user-event` — rejected because `fireEvent` suffit pour l'instant ; à ajouter si un
  test a besoin de frappe clavier réaliste.

## Consequences
- Vrais tests d'interaction possibles (utile aussi pour #14, filtres et Précédent/Suivant).
- Deux dépendances de dev en plus, à maintenir.
- Chaque fichier jsdom appelle `afterEach(cleanup)` (pas de globals Vitest).
