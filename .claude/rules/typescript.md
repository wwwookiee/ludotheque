---
description: "TypeScript : strict sans échappatoire, unknown aux frontières, unions fermées et exhaustives, types du domaine venus du service."
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript

- `strict` plus `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`,
  `noImplicitReturns` (`tsconfig.json`). On n'en retire aucun pour faire passer du code.
- Ni `any`, ni `@ts-ignore`. `@ts-expect-error` seulement avec un commentaire qui dit pourquoi.
- Ni `as` pour contourner un type, ni `!` pour forcer une valeur non nulle : on resserre par un test
  (`typeof`, `instanceof`, `in`, `?? valeur`, retour anticipé) ou on corrige la source du type.
  `as const` et `satisfies` sont permis : ils ne mentent pas sur le type. Exceptions, toujours
  commentées : un élargissement (`as readonly string[]`), un helper générique où TypeScript perd le
  type (`Object.fromEntries` dans `omitUndefined`), une saisie volontairement invalide dans un test
  (`as never`).
- Accès par index (`tab[i]`, `obj[clé]`, `match[1]`) : la valeur peut être `undefined`. Un `?? …`
  n'est juste que si la valeur par défaut ne cache pas une erreur ; sinon on teste et on échoue
  clairement.
- Frontières (saisie, JSON, base, `catch`, `error.tsx`) : `unknown`, puis on vérifie avant d'utiliser.
  Le service reçoit la saisie brute et la valide (voir `validation-serveur.md`).
- `import type` pour un import qui ne sert qu'aux types.
- Les types du domaine (`Game`, `RawFilters`, états de formulaire…) sont définis une fois, dans le
  service ou à côté du composant qui les possède, puis importés. Pas de copie d'un type ailleurs.
- États fermés en union de littéraux (`"view" | "edit" | "confirm"`), pas en `string` ni en
  plusieurs booléens. Un `switch` sur une union traite tous les cas.
- Pas d'`enum` : union de littéraux ou objet `as const`.
- Pas de nom qui masque un global (`Error`, `Map`, `Date`, `name`…) : la doc Next nomme son
  composant d'erreur `Error`, ce qui casse `instanceof Error` dans le fichier.
- Fonction exportée : types des paramètres écrits ; type de retour écrit quand il fait partie du
  contrat (service, dépôt), inféré sinon.

## Comment vérifier

- `pnpm exec tsc --noEmit` passe (après `pnpm exec next typegen` dans un dossier neuf).
- `pnpm lint` bloque `!` (`no-non-null-assertion`), les imports de types sans `import type`
  (`consistent-type-imports`) et les `switch` incomplets (`switch-exhaustiveness-check`).
- Échappatoires (doit ne rien afficher) :
  `grep -rnE ':\s*any\b|as any|@ts-ignore|<any>' src --include='*.ts' --include='*.tsx'`
- `as` restants (relecture : seul un élargissement, comme `as readonly string[]`, se justifie) :
  `grep -rnE '\bas [A-Za-z({[]' src --include='*.ts' --include='*.tsx' | grep -vE 'as const|^[^:]+:[0-9]+:import |\* as '`
