import { screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { server } from "@/test/server";
import { renderApp } from "@/test/render-app";

describe("CatalogPage", () => {
  test("affiche le catalogue", async () => {
    renderApp("/catalogue");

    expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Le Petit Prince" })).toBeInTheDocument();
    expect(screen.getByText("4 livres")).toBeInTheDocument();
  });

  test("/ redirige vers le catalogue", async () => {
    const { router } = renderApp("/");

    expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/catalogue");
  });

  test("filtre par genre et écrit le filtre dans l'URL", async () => {
    const { user, router } = renderApp("/catalogue");
    await screen.findByRole("heading", { name: "Dune" });

    await user.selectOptions(screen.getByLabelText("Genre"), "sf");

    expect(await screen.findByText("2 livres")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Le Petit Prince" })).not.toBeInTheDocument();
    expect(router.state.location.search).toBe("?genre=sf");
  });

  test("relit le filtre depuis l'URL", async () => {
    renderApp("/catalogue?genre=sf&sort=-year");

    expect(await screen.findByText("2 livres")).toBeInTheDocument();
    expect(screen.getByLabelText("Genre")).toHaveValue("sf");
    expect(screen.getByLabelText("Tri")).toHaveValue("-year");
    const titles = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(titles).toEqual(["Dune", "Fondation"]);
  });

  test("recherche par titre (écrite dans l'URL après la saisie)", async () => {
    const { user, router } = renderApp("/catalogue");
    await screen.findByRole("heading", { name: "Dune" });

    await user.type(screen.getByLabelText("Titre"), "fond");

    expect(await screen.findByText("1 livre")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Fondation" })).toBeInTheDocument();
    expect(router.state.location.search).toBe("?q=fond");
  });

  test("erreur 500 : message et bouton Réessayer", async () => {
    server.use(http.get("*/api/books", () => HttpResponse.json({}, { status: 500 })));
    const { user } = renderApp("/catalogue");

    expect(await screen.findByRole("alert")).toHaveTextContent("500");

    server.resetHandlers();
    await user.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(await screen.findByRole("heading", { name: "Dune" })).toBeInTheDocument();
  });

  test("fiche inexistante (404)", async () => {
    renderApp("/catalogue/999");

    expect(await screen.findByRole("heading", { name: "Page introuvable" })).toBeInTheDocument();
    expect(screen.getByText("Ce livre n'existe pas.")).toBeInTheDocument();
    // L'erreur s'affiche dans le layout, sous l'en-tête.
    expect(screen.getByRole("link", { name: "Médiathèque" })).toBeInTheDocument();
  });

  test("adresse inconnue (404)", async () => {
    renderApp("/nimportequoi");

    expect(await screen.findByRole("heading", { name: "Page introuvable" })).toBeInTheDocument();
    expect(screen.getByText("Cette adresse ne mène nulle part.")).toBeInTheDocument();
  });

  test("« Voir la fiche » ouvre la fiche du livre", async () => {
    const { user, router } = renderApp("/catalogue");
    await screen.findByRole("heading", { name: "Dune" });

    const [firstLink] = screen.getAllByRole("link", { name: "Voir la fiche" });
    await user.click(firstLink!);

    expect(await screen.findByRole("heading", { level: 1, name: "Dune" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/catalogue/11");
  });
});
