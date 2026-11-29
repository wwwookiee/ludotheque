"use client"; // une limite d'erreur Next est forcément un composant client

import { Button } from "@/components/ui/button";

// Panne imprévue (base injoignable, réseau) : jamais un refus du service, qui s'affiche dans le formulaire.
// En production, Next ne transmet pas le message d'une erreur serveur, seulement son identifiant (digest).
// Pas nommée « Error » (comme dans la doc Next) : elle masquerait la classe Error utilisée ci-dessous.
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-8 sm:px-8">
      <h1 className="font-heading text-4xl font-bold">Ma ludothèque</h1>
      <div role="alert" className="flex flex-col gap-2">
        <p className="font-medium">La liste n&apos;a pas pu être chargée.</p>
        <p className="text-sm text-muted-foreground">Le problème vient sans doute de la base de données. Réessaie dans un instant.</p>
        {digest && <p className="font-mono text-xs text-muted-foreground">Référence : {digest}</p>}
      </div>
      <Button type="button" onClick={() => retry()}>
        Réessayer
      </Button>
    </main>
  );
}
