import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/shared/ui/button";
import { bookQueries } from "../api/queries";
import type { Book } from "../api/schemas";
import { Availability } from "./Availability";
import { GenreBadge } from "./GenreBadge";

export function BookCard({ book }: { book: Book }) {
  const [showDetails, setShowDetails] = useState(false);
  const queryClient = useQueryClient();

  // Préchargement dès l'intention (survol ou focus du lien).
  function prefetch() {
    void queryClient.prefetchQuery(bookQueries.detail(book.id));
  }

  return (
    <article className="grid content-start gap-2 rounded-xl border p-4">
      <h2 className="font-semibold">{book.title}</h2>
      <GenreBadge genre={book.genre} />
      <p className="text-sm">{book.author}</p>
      <Availability book={book} />
      {showDetails && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-2 text-sm">
          <dt className="text-muted-foreground">Année</dt>
          <dd>{book.year}</dd>
          <dt className="text-muted-foreground">ISBN</dt>
          <dd>{book.isbn}</dd>
        </dl>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((shown) => !shown)}
        >
          {showDetails ? "Moins d'infos" : "Plus d'infos"}
        </Button>
        <Link
          to={`/catalogue/${book.id}`}
          onMouseEnter={prefetch}
          onFocus={prefetch}
          className="text-sm font-medium underline-offset-4 hover:underline"
        >
          Voir la fiche
        </Link>
      </div>
    </article>
  );
}
