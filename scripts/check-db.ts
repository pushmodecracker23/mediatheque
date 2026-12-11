// Valide chaque livre d'un fichier json-server avec BookSchema.
//   node scripts/check-db.ts                    -> db.json
//   node scripts/check-db.ts db-corrompu.json   -> un autre fichier
import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

const file = process.argv[2] ?? "db.json";
const db: unknown = JSON.parse(readFileSync(file, "utf8"));
const books = z.object({ books: z.array(z.unknown()) }).parse(db).books;

let valid = 0;
books.forEach((book, index) => {
  const result = BookSchema.safeParse(book);
  if (result.success) {
    valid += 1;
  } else {
    console.log(`\nLivre n°${index + 1} refusé :`);
    console.log(z.prettifyError(result.error));
  }
});

console.log(`\n${file} : ${valid} livres valides, ${books.length - valid} refusés.`);
