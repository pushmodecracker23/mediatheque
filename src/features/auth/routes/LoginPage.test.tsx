import { screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { renderApp } from "@/test/render-app";
import { useAuthStore } from "../store";

describe("LoginPage", () => {
  test("page privée -> connexion -> retour sur la page demandée", async () => {
    const { user, router } = renderApp("/emprunts");

    expect(await screen.findByRole("heading", { name: "Connexion" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/login");
    expect(router.state.location.search).toBe("?redirect=%2Femprunts");

    await user.type(screen.getByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "lea");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByRole("heading", { name: "Mes emprunts" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/emprunts");
    expect(useAuthStore.getState().user?.name).toBe("Léa Martin");
    expect(screen.getByRole("button", { name: "Se déconnecter" })).toBeInTheDocument();
  });

  test("mauvais mot de passe : erreur et e-mail conservé", async () => {
    const { user } = renderApp("/login");

    await user.type(await screen.findByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "faux");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou mot de passe incorrect.");
    expect(screen.getByLabelText("E-mail")).toHaveValue("lea@mediatheque.fr");
    expect(useAuthStore.getState().user).toBeNull();
  });

  test("un redirect externe est ignoré", async () => {
    const { user, router } = renderApp("/login?redirect=https://example.com");

    await user.type(await screen.findByLabelText("E-mail"), "lea@mediatheque.fr");
    await user.type(screen.getByLabelText("Mot de passe"), "lea");
    await user.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByRole("heading", { name: "Catalogue" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/catalogue");
  });
});
