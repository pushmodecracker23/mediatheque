import { screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { admin, lea } from "@/test/handlers";
import { renderApp } from "@/test/render-app";

async function openForm(url = "/admin") {
  const rendered = renderApp(url, { user: admin });
  await rendered.user.click(await screen.findByRole("button", { name: "Nouveau livre" }));
  const dialog = await screen.findByRole("dialog", { name: "Nouveau livre" });
  return { ...rendered, dialog };
}

describe("AdminPage", () => {
  test("un lecteur est redirigé vers le catalogue", async () => {
    const { router } = renderApp("/admin", { user: lea });

    expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/catalogue");
  });

  test("un visiteur est envoyé vers la connexion", async () => {
    const { router } = renderApp("/admin");

    expect(await screen.findByRole("heading", { name: "Connexion" })).toBeInTheDocument();
    expect(router.state.location.search).toBe("?redirect=%2Fadmin");
  });

  test("champs invalides : un message par champ", async () => {
    const { user, dialog } = await openForm();

    await user.click(within(dialog).getByRole("button", { name: "Ajouter au catalogue" }));

    expect(await within(dialog).findByText("Titre obligatoire")).toBeInTheDocument();
    expect(within(dialog).getByText("Auteur obligatoire")).toBeInTheDocument();
    expect(within(dialog).getByText("L'ISBN compte 13 chiffres")).toBeInTheDocument();
    expect(within(dialog).getByText("Année obligatoire")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Titre")).toHaveAttribute("aria-invalid", "true");
    expect(within(dialog).getByLabelText("Titre")).toHaveAccessibleDescription("Titre obligatoire");
  });

  test("ISBN déjà présent : l'erreur du serveur s'affiche sur le champ", async () => {
    const { user, dialog } = await openForm();

    await user.type(within(dialog).getByLabelText("Titre"), "Dune (réédition)");
    await user.type(within(dialog).getByLabelText("Auteur"), "Frank Herbert");
    await user.type(within(dialog).getByLabelText("ISBN"), "9782625276015");
    await user.type(within(dialog).getByLabelText("Année"), "2021");
    await user.click(within(dialog).getByRole("button", { name: "Ajouter au catalogue" }));

    expect(await within(dialog).findByText("Cet ISBN est déjà au catalogue")).toBeInTheDocument();
  });

  test("création réussie : la modale se ferme et la fiche s'ouvre", async () => {
    const { user, dialog, router } = await openForm();

    await user.type(within(dialog).getByLabelText("Titre"), "Les Fourmis");
    await user.type(within(dialog).getByLabelText("Auteur"), "Bernard Werber");
    await user.type(within(dialog).getByLabelText("ISBN"), "9782253063339");
    await user.type(within(dialog).getByLabelText("Année"), "1991");
    await user.selectOptions(within(dialog).getByLabelText("Genre"), "sf");
    await user.click(within(dialog).getByRole("button", { name: "Ajouter au catalogue" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Les Fourmis" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/catalogue/100");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
