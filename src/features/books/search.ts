import { z } from "zod";
import { GENRES } from "./api/schemas";

export const SORTS = ["title", "-year"] as const;
export type Sort = (typeof SORTS)[number];

/** L'URL est une donnée externe : toute valeur absente ou invalide est remplacée par la valeur par défaut. */
export const CatalogSearchSchema = z.object({
  q: z.string().trim().catch(""),
  genre: z.enum([...GENRES, "tous"]).catch("tous"),
  sort: z.enum(SORTS).catch("title"),
  page: z.coerce.number().int().positive().catch(1),
});

export type CatalogSearch = z.infer<typeof CatalogSearchSchema>;

export function parseCatalogSearch(params: URLSearchParams): CatalogSearch {
  return CatalogSearchSchema.parse(Object.fromEntries(params));
}

/** Les valeurs par défaut, en chaînes : elles ne sont jamais écrites dans l'URL. */
export const DEFAULT_PARAMS: Record<string, string> = Object.fromEntries(
  Object.entries(CatalogSearchSchema.parse({})).map(([key, value]) => [key, String(value)]),
);

/** Les filtres écrivent des chaînes ; la page les valide en relisant l'URL. */
export type SearchChanges = Partial<Record<keyof CatalogSearch, string>>;
export type ChangeOptions = { replace?: boolean };
