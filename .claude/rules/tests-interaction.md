---
description: "Tests de composants : vrais clics dans jsdom, éléments trouvés par rôle et nom accessible, jamais de hooks simulés."
paths:
  - "src/**/*.test.tsx"
---

# Tests de composants

Décision et options écartées : `docs/decisions/002-tests-interaction-jsdom.md`.

- Un rendu sans interaction reste en `renderToString` (environnement Node, plus rapide).
- Un test qui clique, tape ou enchaîne des états passe par jsdom et `@testing-library/react` :
  - en tête du fichier, `// @vitest-environment jsdom` (pas de jsdom global) ;
  - `afterEach(cleanup)` dans le fichier (pas de globals Vitest, donc pas de nettoyage automatique) ;
  - les gestes passent par `fireEvent` sur l'élément, jamais par l'appel direct d'un gestionnaire
    (`props.onClick()`, `onCancel()`).
- On trouve un élément comme l'utilisateur le voit : `getByRole(rôle, { name })`, puis `getByLabelText`,
  puis `getByText`. Jamais par classe, `id`, `data-*` ni position dans l'arbre. Un élément introuvable
  par son rôle et son nom est un défaut d'accessibilité à corriger dans le composant (voir
  `presentation.md`), pas dans le test.
- On teste ce qui s'affiche et ce qui est appelé, jamais l'implémentation : pas de `vi.mock("react")`,
  pas de `useState` simulé, pas de composant appelé comme une fonction.
- Les actions serveur passées en props sont des `vi.fn()` ; un critère « rien n'est supprimé /
  enregistré » se prouve par `expect(action).not.toHaveBeenCalled()`.
- `getBy…` lève déjà si l'élément manque : pas de `expect(getBy…).toBeTruthy()`. L'absence se prouve
  par `expect(queryBy…).toBeNull()`.
- « Inchangé » se prouve en comparant le rendu avant et après (`container.innerHTML`), pas en
  retrouvant un seul élément.
- Un nouveau test d'interaction se voit échouer : casse exprès le comportement, constate le rouge,
  remets le code.

## Comment vérifier

- Aucun hook ni module React simulé (doit ne rien afficher) :
  `grep -rnE 'vi\.mock\("react"|useState.*vi\.fn' src --include='*.test.tsx'`
- Tout fichier qui utilise Testing Library déclare jsdom (doit ne rien afficher) :
  `for f in $(grep -rl '@testing-library/react' src); do grep -q '@vitest-environment jsdom' "$f" || echo "sans jsdom: $f"; done`
- Aucune assertion de présence redondante (doit ne rien afficher) :
  `grep -rnE 'expect\(screen\.getBy[^)]*\)+\.toBeTruthy' src --include='*.test.tsx'`
- `pnpm test` passe.
