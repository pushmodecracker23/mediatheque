import { screen, within } from "@testing-library/react";
import { delay, HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";
import { server } from "@/test/server";

function loanRow(title: string) {
  const link = screen.getByRole("link", { name: title });
  return link.closest("li")!;
}

describe("LoansPage", () => {
  test("affiche les emprunts, en retard ou non", async () => {
    renderApp("/emprunts", { user: lea });

    expect(await screen.findByRole("link", { name: "Fondation" })).toBeInTheDocument();
    expect(within(loanRow("Les Misérables")).getByText(/En retard : il y a/)).toBeInTheDocument();
    expect(within(loanRow("Fondation")).getByText(/15 décembre 2026/)).toBeInTheDocument();
  });

  test("retour optimiste : le livre disparaît avant la réponse du serveur", async () => {
    server.use(http.patch("*/api/books/:id", () => delay("infinite")));
    const { user } = renderApp("/emprunts", { user: lea });
    await screen.findByRole("link", { name: "Fondation" });

    await user.click(within(loanRow("Fondation")).getByRole("button", { name: "Rendre" }));

    expect(screen.queryByRole("link", { name: "Fondation" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Les Misérables" })).toBeInTheDocument();
  });

  test("échec : le livre revient dans la liste", async () => {
    server.use(http.patch("*/api/books/:id", () => HttpResponse.json({}, { status: 500 })));
    const { user } = renderApp("/emprunts", { user: lea });
    await screen.findByRole("link", { name: "Fondation" });

    await user.click(within(loanRow("Fondation")).getByRole("button", { name: "Rendre" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Le retour a échoué : le livre est revenu dans la liste.",
    );
    expect(screen.getByRole("link", { name: "Fondation" })).toBeInTheDocument();
  });
});
