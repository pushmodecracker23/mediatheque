import { describe, expect, test } from "vitest";
import { z } from "zod";
import { BookInputSchema, BookSchema, isValidIsbn13 } from "./schemas";

describe("isValidIsbn13", () => {
  test("accepte un ISBN dont la clé est juste", () => {
    expect(isValidIsbn13("9782253063339")).toBe(true);
    expect(isValidIsbn13("9782625276015")).toBe(true);
  });

  test("refuse une clé fausse, une longueur fausse ou des lettres", () => {
    expect(isValidIsbn13("9782253063338")).toBe(false);
    expect(isValidIsbn13("978225306333")).toBe(false);
    expect(isValidIsbn13("978225306333X")).toBe(false);
  });
});

describe("BookInputSchema", () => {
  test("accepte un livre valide et retire les espaces", () => {
    const result = BookInputSchema.parse({
      isbn: " 9782253063339 ",
      title: "  Les Fourmis ",
      author: "Bernard Werber",
      genre: "sf",
      year: 1991,
    });
    expect(result.isbn).toBe("9782253063339");
    expect(result.title).toBe("Les Fourmis");
  });

  test("donne ses messages en français", () => {
    const result = BookInputSchema.safeParse({
      isbn: "123",
      title: "   ",
      author: "",
      genre: "poesie",
      year: Number.NaN,
    });
    expect(result.success).toBe(false);
    const { fieldErrors } = z.flattenError(result.error!);
    expect(fieldErrors.isbn).toContain("L'ISBN compte 13 chiffres");
    expect(fieldErrors.title).toEqual(["Titre obligatoire"]);
    expect(fieldErrors.author).toEqual(["Auteur obligatoire"]);
    expect(fieldErrors.genre).toEqual(["Genre inconnu"]);
    expect(fieldErrors.year).toEqual(["Année obligatoire"]);
  });

  test("vérifie la clé de contrôle et les bornes de l'année", () => {
    const result = BookInputSchema.safeParse({
      isbn: "9782253063338",
      title: "Les Fourmis",
      author: "Bernard Werber",
      genre: "sf",
      year: 1200,
    });
    const { fieldErrors } = z.flattenError(result.error!);
    expect(fieldErrors.isbn).toEqual(["Clé de contrôle invalide"]);
    expect(fieldErrors.year).toHaveLength(1);
  });
});

describe("BookSchema", () => {
  test("refuse une année écrite en chaîne (comme dans db-corrompu.json)", () => {
    const result = BookSchema.safeParse({
      id: "2",
      isbn: "9782908301663",
      title: "Madame Bovary",
      author: "Gustave Flaubert",
      genre: "roman",
      year: "1857",
      borrowedBy: null,
      dueDate: null,
    });
    expect(result.success).toBe(false);
    expect(z.flattenError(result.error!).fieldErrors.year).toEqual(["Année obligatoire"]);
  });
});
