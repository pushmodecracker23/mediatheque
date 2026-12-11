import { copyFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// server.mjs relit db.json à chaque requête : on repart des données d'origine.
test.beforeAll(() => {
  copyFileSync("db.seed.json", "db.json");
});

test("Tom se connecte, emprunte « Fondation », le retrouve dans ses emprunts et le rend", async ({
  page,
}) => {
  const nav = page.getByRole("navigation", { name: "Navigation principale" });
  const loansLink = nav.getByRole("link", { name: /Mes emprunts/ });

  // Connexion de Tom
  await page.goto("/");
  await page.getByRole("link", { name: "Se connecter" }).click();
  await page.getByLabel("E-mail").fill("tom@mediatheque.fr");
  await page.getByLabel("Mot de passe").fill("tom");
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page.getByRole("heading", { name: "Catalogue" })).toBeVisible();
  await expect(loansLink).toContainText("2");

  // Emprunt de « Fondation »
  await page.getByRole("searchbox", { name: "Titre" }).fill("Fondation");
  await expect(page.getByText("1 livre", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Voir la fiche" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Fondation" })).toBeVisible();
  await page.getByRole("button", { name: "Emprunter" }).click();
  await expect(page.getByText("Vous avez emprunté ce livre : à rendre dans 21 jours.")).toBeVisible();
  await expect(loansLink).toContainText("3");

  // Vérification dans « Mes emprunts »
  await loansLink.click();
  await expect(page.getByRole("heading", { name: "Mes emprunts" })).toBeVisible();
  const row = page.getByRole("main").getByRole("listitem").filter({ hasText: "Fondation" });
  await expect(row).toContainText("À rendre dans 21 jours");

  // Retour
  await row.getByRole("button", { name: "Rendre" }).click();
  await expect(row).toBeHidden();
  await expect(loansLink).toContainText("2");
});
