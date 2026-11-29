// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import type { Game } from "@/services/games";
import { emptyValues } from "./add-game-values";
import { GameDeleteConfirm, GameEditForm, GameItem, GameRow } from "./game-item";

afterEach(cleanup);

const noop = () => {};
const catan: Game = { id: "g1", name: "Catan", status: "envie", minPlayers: 3, maxPlayers: 4, duration: 60, publisher: "Kosmos", notes: "Une note" };
const edit = (state: Parameters<typeof GameEditForm>[0]["state"]) => renderToString(<GameEditForm game={catan} state={state} action={noop} pending={false} onCancel={noop} />);
const confirm = (error: string | null = null) => renderToString(<GameDeleteConfirm game={catan} state={{ error }} action={noop} pending={false} onCancel={noop} />);

test("lot 3 : en consultation, le jeu a un bouton « Modifier » et ses détails", () => {
  const html = renderToString(<GameRow game={catan} onEdit={noop} onAskDelete={noop} />);
  expect(html).toContain("Modifier");
  expect(html).toContain("3–4 joueurs · 60 min · Kosmos");
  expect(html).not.toContain("<form");
});

test("lot 3 : en modification, le formulaire est prérempli dans la liste, avec des ids propres au jeu", () => {
  const html = edit({ error: null, fields: [], values: { ...emptyValues, name: "Catan", minPlayers: "3", maxPlayers: "4", duration: "60", publisher: "Kosmos", notes: "Une note" } });
  expect(html).toContain("<form");
  for (const v of ['id="edit-g1-name"', 'value="Catan"', 'value="3"', 'value="60"', 'value="Kosmos"', "Enregistrer", "Annuler"]) expect(html).toContain(v);
});

test("lot 3, critère 2 : un refus affiche le message et le champ nom est signalé", () => {
  const html = edit({ error: "Un jeu porte déjà ce nom.", fields: ["name"], values: { ...emptyValues, name: "Catan" } });
  expect(html).toContain("Un jeu porte déjà ce nom.");
  expect(html).toMatch(/id="edit-g1-name"[^>]*aria-invalid="true"|aria-invalid="true"[^>]*id="edit-g1-name"/);
  expect(html).toContain('id="edit-g1-form-error"');
});

test("lot 4 : en consultation, le jeu a un bouton « Supprimer », sans confirmation affichée", () => {
  const html = renderToString(<GameRow game={catan} onEdit={noop} onAskDelete={noop} />);
  expect(html).toContain('aria-label="Supprimer Catan"');
  expect(html).not.toContain("Confirmer");
});

test("lot 4, critère 1 : la confirmation s'affiche et le jeu est toujours dans la liste", () => {
  const html = confirm();
  expect(html).toContain("Catan");
  expect(html).toContain("Supprimer « Catan » ?");
  expect(html).toContain("Confirmer la suppression");
  expect(html).toContain("Annuler");
});

test("lot 4 : si la suppression échoue, le message du service est affiché", () => {
  const html = confirm("Ce jeu n'existe plus.");
  expect(html).toContain("Ce jeu n&#x27;existe plus.");
  expect(html).toContain('role="alert"');
});

test("lot 4, critère 3 : « Supprimer » demande confirmation sans supprimer, « Annuler » revient à la ligne", () => {
  const deleteAction = vi.fn();
  render(<GameItem game={catan} updateAction={vi.fn()} deleteAction={deleteAction} />);

  fireEvent.click(screen.getByRole("button", { name: "Supprimer Catan" }));
  expect(screen.getByText("Supprimer « Catan » ? Cette action est définitive.")).toBeTruthy();
  expect(deleteAction).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Annuler" }));
  expect(screen.queryByText(/Cette action est définitive/)).toBeNull();
  expect(screen.getByRole("button", { name: "Supprimer Catan" })).toBeTruthy();
  expect(deleteAction).not.toHaveBeenCalled();
});
