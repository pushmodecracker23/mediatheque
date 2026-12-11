import { HttpResponse, http } from "msw";
import { z } from "zod";
import type { User } from "@/features/auth";
import type { Book } from "@/features/books";

// Un mini json-server en mémoire, partagé par les tests (MSW en Node) et le mode
// « sans backend » du navigateur (npm run dev:mock).

export const lea: User = { id: "u2", email: "lea@mediatheque.fr", name: "Léa Martin", role: "member" };
export const admin: User = { id: "u1", email: "admin@mediatheque.fr", name: "Camille Admin", role: "admin" };

const ACCOUNTS = [
  { ...admin, password: "admin" },
  { ...lea, password: "lea" },
];

const INITIAL_BOOKS: readonly Book[] = [
  { id: "3", isbn: "9782131860913", title: "Les Misérables", author: "Victor Hugo", genre: "roman", year: 1862, borrowedBy: "u2", dueDate: "2026-11-20" },
  { id: "11", isbn: "9782625276015", title: "Dune", author: "Frank Herbert", genre: "sf", year: 1965, borrowedBy: null, dueDate: null },
  { id: "12", isbn: "9782895559795", title: "Fondation", author: "Isaac Asimov", genre: "sf", year: 1951, borrowedBy: "u2", dueDate: "2026-12-15" },
  { id: "25", isbn: "9782962459577", title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", genre: "jeunesse", year: 1943, borrowedBy: null, dueDate: null },
];

let books: Book[] = structuredClone([...INITIAL_BOOKS]);
let nextId = 100;

export function resetBooks() {
  books = structuredClone([...INITIAL_BOOKS]);
  nextId = 100;
}

const LOAN_LIMIT = 3;
const LoginBodySchema = z.object({ email: z.string(), password: z.string() });
const PatchBodySchema = z.object({
  borrowedBy: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
});
const NewBookSchema = z.object({
  isbn: z.string(),
  title: z.string(),
  author: z.string(),
  genre: z.enum(["roman", "policier", "sf", "fantasy", "bd", "jeunesse", "essai"]),
  year: z.number(),
});

function compareBy(sort: string) {
  const descending = sort.startsWith("-");
  const field = (descending ? sort.slice(1) : sort) as keyof Book;
  return (a: Book, b: Book) => {
    const left = a[field] ?? "";
    const right = b[field] ?? "";
    const order = left < right ? -1 : left > right ? 1 : 0;
    return descending ? -order : order;
  };
}

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const params = new URL(request.url).searchParams;
    let result = books;

    const title = params.get("title:contains");
    if (title) result = result.filter((b) => b.title.toLowerCase().includes(title.toLowerCase()));
    const genre = params.get("genre");
    if (genre) result = result.filter((b) => b.genre === genre);
    const borrowedBy = params.get("borrowedBy");
    if (borrowedBy) result = result.filter((b) => b.borrowedBy === borrowedBy);
    const sort = params.get("_sort");
    if (sort) result = result.toSorted(compareBy(sort));

    const page = params.get("_page");
    if (page === null) return HttpResponse.json(result);
    const perPage = Number(params.get("_per_page") ?? 10);
    const start = (Number(page) - 1) * perPage;
    return HttpResponse.json({
      data: result.slice(start, start + perPage),
      items: result.length,
      pages: Math.ceil(result.length / perPage),
    });
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((b) => b.id === params.id);
    return book ? HttpResponse.json(book) : HttpResponse.json({}, { status: 404 });
  }),

  http.post("*/api/books", async ({ request }) => {
    const input = NewBookSchema.parse(await request.json());
    if (books.some((b) => b.isbn === input.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: Book = { ...input, id: String(nextId++), borrowedBy: null, dueDate: null };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    const changes = PatchBodySchema.parse(await request.json());
    const book = books.find((b) => b.id === params.id);
    if (!book) return HttpResponse.json({ error: "not_found" }, { status: 404 });
    if (changes.borrowedBy) {
      if (book.borrowedBy) return HttpResponse.json({ error: "already_borrowed" }, { status: 409 });
      const loans = books.filter((b) => b.borrowedBy === changes.borrowedBy).length;
      if (loans >= LOAN_LIMIT) return HttpResponse.json({ error: "loan_limit" }, { status: 409 });
    }
    Object.assign(book, changes);
    return HttpResponse.json(book);
  }),

  http.post("*/api/login", async ({ request }) => {
    const { email, password } = LoginBodySchema.parse(await request.json());
    const account = ACCOUNTS.find((a) => a.email === email && a.password === password);
    if (!account) return HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
    const { password: _password, ...user } = account;
    return HttpResponse.json(user);
  }),

  http.post("*/api/errors", () => new HttpResponse(null, { status: 204 })),
];
