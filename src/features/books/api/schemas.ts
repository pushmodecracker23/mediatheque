import { z } from "zod";

export const GENRES = [
  "roman",
  "policier",
  "sf",
  "fantasy",
  "bd",
  "jeunesse",
  "essai",
] as const;

export type Genre = (typeof GENRES)[number];

export const GENRE_LABELS = {
  roman: "Roman",
  policier: "Policier",
  sf: "Science-fiction",
  fantasy: "Fantasy",
  bd: "Bande dessinée",
  jeunesse: "Jeunesse",
  essai: "Essai",
} satisfies Record<Genre, string>;

/** ISBN-13 : 13 chiffres, poids 1 et 3 alternés, clé = (10 - somme % 10) % 10. */
export function isValidIsbn13(isbn: string): boolean {
  if (!/^\d{13}$/.test(isbn)) return false;
  const digits = [...isbn].map(Number);
  const sum = digits
    .slice(0, 12)
    .reduce((total, digit, index) => total + digit * (index % 2 === 0 ? 1 : 3), 0);
  return digits[12] === (10 - (sum % 10)) % 10;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Ce que saisit le formulaire d'ajout. */
export const BookInputSchema = z.object({
  isbn: z
    .string("L'ISBN compte 13 chiffres")
    .trim()
    .regex(/^\d{13}$/, "L'ISBN compte 13 chiffres")
    .refine(isValidIsbn13, "Clé de contrôle invalide"),
  title: z.string("Titre obligatoire").trim().min(1, "Titre obligatoire"),
  author: z.string("Auteur obligatoire").trim().min(1, "Auteur obligatoire"),
  genre: z.enum(GENRES, "Genre inconnu"),
  year: z
    .number("Année obligatoire")
    .int("L'année est un nombre entier")
    .min(1450, "L'année doit être postérieure à 1450")
    .max(CURRENT_YEAR, `L'année ne peut pas dépasser ${CURRENT_YEAR}`),
});

/** Ce que renvoie l'API. */
export const BookSchema = BookInputSchema.extend({
  id: z.string(),
  borrowedBy: z.string().nullable(),
  dueDate: z.iso.date().nullable(),
});

/** Réponse paginée de json-server (?_page=…&_per_page=…). */
export const BookPageSchema = z.object({
  data: z.array(BookSchema),
  items: z.number(),
  pages: z.number(),
});

export type BookInput = z.infer<typeof BookInputSchema>;
export type Book = z.infer<typeof BookSchema>;
export type BookPage = z.infer<typeof BookPageSchema>;
