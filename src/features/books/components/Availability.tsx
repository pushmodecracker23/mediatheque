import { formatDate } from "@/shared/lib/format";
import type { Book } from "../api/schemas";

type AvailabilityProps = {
  book: Pick<Book, "borrowedBy" | "dueDate">;
};

export function Availability({ book }: AvailabilityProps) {
  if (book.borrowedBy === null) {
    return <p className="text-emerald-700 dark:text-emerald-400">Disponible</p>;
  }
  return (
    <p className="text-muted-foreground">
      Emprunté{book.dueDate && `, retour prévu le ${formatDate(book.dueDate)}`}
    </p>
  );
}
