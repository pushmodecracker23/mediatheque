// API publique de la feature « books » : le reste de l'application n'importe que d'ici.
export type { Book } from "./api/schemas";
export { bookQueries } from "./api/queries";
export { useReturnBook } from "./api/mutations";
export { GenreBadge } from "./components/GenreBadge";
export { CatalogPage } from "./routes/CatalogPage";
export { BookPage } from "./routes/BookPage";
export { NewReleasesPage } from "./routes/NewReleasesPage";
export { bookLoader } from "./routes/book-loader";

export const loadAdminPage = () => import("./routes/AdminPage");
