import { useEffect, useEffectEvent, useState } from "react";
import { GENRE_LABELS, GENRES } from "../api/schemas";
import type { CatalogSearch, ChangeOptions, SearchChanges } from "../search";

type CatalogFiltersProps = {
  search: CatalogSearch;
  onChange: (changes: SearchChanges, options?: ChangeOptions) => void;
};

const SEARCH_DEBOUNCE_MS = 300;
const fieldClass =
  "h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export function CatalogFilters({ search, onChange }: CatalogFiltersProps) {
  // Recherche fluide : la saisie vit dans un state local, l'URL n'est écrite
  // qu'après 300 ms sans frappe (une requête par recherche, pas par lettre).
  const [text, setText] = useState(search.q);
  const [syncedQ, setSyncedQ] = useState(search.q);

  // L'URL a changé sans passer par ce champ (précédent / suivant) : on recale la saisie.
  if (search.q !== syncedQ) {
    setSyncedQ(search.q);
    if (text.trim() !== search.q) setText(search.q);
  }

  const commitText = useEffectEvent((q: string) => {
    onChange({ q, page: "1" }, { replace: true });
  });

  useEffect(() => {
    if (text.trim() === search.q) return;
    const timer = setTimeout(() => commitText(text), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text, search.q]);

  return (
    <div className="flex flex-wrap items-end gap-4">
      <label className="grid gap-1.5 text-sm font-medium">
        Titre
        <input
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={fieldClass}
        />
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Genre
        <select
          value={search.genre}
          onChange={(event) => onChange({ genre: event.target.value, page: "1" })}
          className={fieldClass}
        >
          <option value="tous">Tous les genres</option>
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium">
        Tri
        <select
          value={search.sort}
          onChange={(event) => onChange({ sort: event.target.value, page: "1" })}
          className={fieldClass}
        >
          <option value="title">Titre (A → Z)</option>
          <option value="-year">Plus récents</option>
        </select>
      </label>
    </div>
  );
}
