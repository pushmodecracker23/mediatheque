import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { toast } from "sonner";
import { useAuthStore } from "@/features/auth";
import { HttpError } from "@/shared/api/http";
import { formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { useBorrowBook } from "../api/mutations";
import { bookQueries } from "../api/queries";
import { Availability } from "../components/Availability";
import { GenreBadge } from "../components/GenreBadge";

function borrowErrorMessage(error: unknown): string {
  if (error instanceof HttpError && error.code === "already_borrowed") {
    return "Quelqu'un vient d'emprunter ce livre.";
  }
  if (error instanceof HttpError && error.code === "loan_limit") {
    return "Vous avez déjà 3 emprunts : rendez un livre d'abord.";
  }
  return "L'emprunt a échoué, réessayez.";
}

export function BookPage() {
  const { bookId = "" } = useParams();
  // Le loader a déjà rempli le cache : pas d'état « chargement » ni « erreur » ici.
  const { data: book } = useSuspenseQuery(bookQueries.detail(bookId));
  const user = useAuthStore((state) => state.user);
  const borrow = useBorrowBook();
  const location = useLocation();

  const borrowedByMe = user !== null && book.borrowedBy === user.id;

  return (
    <article className="grid max-w-2xl gap-4">
      <Link
        to="/catalogue"
        className="text-muted-foreground w-fit text-sm underline-offset-4 hover:underline"
      >
        ← Retour au catalogue
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p>
        {book.author}, {book.year}
      </p>
      <Availability book={book} />

      {book.borrowedBy === null &&
        (user ? (
          <Button
            className="w-fit"
            disabled={borrow.isPending}
            onClick={() =>
              borrow.mutate(
                { id: book.id, userId: user.id },
                { onSuccess: () => toast.success(`Vous avez emprunté « ${book.title} ».`) },
              )
            }
          >
            {borrow.isPending ? "Emprunt…" : "Emprunter"}
          </Button>
        ) : (
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="w-fit font-medium underline underline-offset-4"
          >
            Se connecter pour emprunter
          </Link>
        ))}

      {borrowedByMe && book.dueDate && (
        <p className="font-medium">
          Vous avez emprunté ce livre : à rendre {formatDueIn(book.dueDate)}.
        </p>
      )}

      {borrow.isError && (
        <p role="alert" className="text-destructive font-medium">
          {borrowErrorMessage(borrow.error)}
        </p>
      )}
    </article>
  );
}
