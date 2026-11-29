---
name: backlog-view
description: Afficher le backlog du projet (issues GitHub) dans le chat, filtré ou non par section (lot, bug, relecture, autres), et tenir à jour une page backlog.html qui se recharge seule. Utiliser quand l'utilisateur tape /backlog-view ou demande à voir le backlog.
argument-hint: "[lot|bug|relecture|autres]"
allowed-tools: Read, Bash
---

# backlog-view · le backlog GitHub, lisible

Dans ce projet, le backlog vit dans les issues GitHub (skill `backlog`), pas dans un `BACKLOG.md`.
Les sections viennent des labels : `lot`, `bug`, `relecture`, et `autres` pour le reste. Pas de priorité.
Lecture seule : ce skill ne crée, ne modifie ni ne ferme aucune issue. Le seul fichier écrit est `backlog.html`.

Générateur : `.claude/skills/backlog-view/backlog-html.mjs`, lancé depuis la racine du repo. Il lit les
issues avec `gh api`. Il faut `node` et `gh auth status` connecté ; sinon dis-le en une ligne et arrête.

## Étapes

1. **Chat.** `node .claude/skills/backlog-view/backlog-html.mjs --md $ARGUMENTS` affiche les issues ouvertes
   en tables markdown par section, puis le total. Recopie sa sortie telle quelle. Une section inconnue :
   le script donne les sections valides, relaie-les et arrête.
2. **Page HTML** (jamais filtrée : onglet Backlog = issues ouvertes, onglet Historique = issues fermées,
   « validé » ou « annulé » selon la raison de fermeture).
   1. Cherche un watcher pour ce dossier : pour chaque pid de `pgrep -f '^node .*backlog-html.mjs --watch'`,
      compare `readlink /proc/<pid>/cwd` avec le dossier courant.
   2. Aucun : lance en arrière-plan (`run_in_background: true`, `timeout: 7200000`)
      `node .claude/skills/backlog-view/backlog-html.mjs --watch 30`. Il régénère `backlog.html` toutes les
      30 s depuis GitHub. Jamais deux watchers pour le même dossier.
   3. `backlog.html` est ignoré par git (`/backlog.html` dans `.gitignore`) : ne l'ajoute jamais.
   4. Ouvre la page seulement si le watcher vient d'être lancé (sinon l'onglet est déjà ouvert et se recharge) :
      sous WSL (`uname -r` contient `microsoft`), `explorer.exe "$(wslpath -w "$PWD/backlog.html")"` (code
      de sortie 1 fréquent, à ignorer) ; macOS `open backlog.html` ; autre Linux `xdg-open backlog.html`.
      Échec : dis-le en une ligne et donne le chemin, sans réessayer.
   5. Termine par une ligne : le chemin absolu de `backlog.html`, ouverte ou déjà ouverte, rafraîchie depuis
      GitHub toutes les 30 s ; le watcher s'arrête après 2 h ou en fin de session.
   6. Sous WSL, toujours en dernière ligne le lien Windows : `wslpath -w "$PWD/backlog.html"`, préfixé de
      `file://`, sans le `\\` de tête et avec chaque `\` changé en `/`
      (ex. `file://wsl.localhost/Ubuntu/home/.../backlog.html`).
