#!/bin/bash
# PreToolUse sur Bash : demande confirmation avant `pnpm db:push`, qui copie les jeux de local.db dans la
# base en ligne (Turso). `--schema-only` passe sans question : il applique seulement le schéma (idempotent).
commande=$(jq -r '.tool_input.command // empty')
case "$commande" in
  *db:push*|*db-push.mjs*) ;;
  *) exit 0 ;;
esac
case "$commande" in *--schema-only*) exit 0 ;; esac
jq -n '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask",
  permissionDecisionReason: "pnpm db:push écrit dans la base en ligne (Turso) : il y copie les jeux de local.db."}}'
