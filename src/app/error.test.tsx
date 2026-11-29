// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import ErrorPage from "./error";

afterEach(cleanup);

test("une panne affiche un message, sa référence, et « Réessayer » relance le chargement", () => {
  const retry = vi.fn();
  render(<ErrorPage error={Object.assign(new Error("base injoignable"), { digest: "abc123" })} retry={retry} />);

  screen.getByRole("alert");
  screen.getByText("Référence : abc123");
  expect(screen.queryByText(/base injoignable/)).toBeNull(); // le message technique n'est pas affiché

  fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
  expect(retry).toHaveBeenCalledOnce();
});

test("une erreur sans référence ou qui n'est pas une Error n'affiche pas de référence", () => {
  render(<ErrorPage error="boom" retry={vi.fn()} />);
  expect(screen.queryByText(/Référence/)).toBeNull();
});
