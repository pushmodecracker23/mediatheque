import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

/** Le nombre d'emprunts : une donnée serveur, lue dans le cache de TanStack Query. */
export function LoanCount({ userId }: { userId: string }) {
  const { data } = useQuery(bookQueries.borrowedBy(userId));
  if (!data) return null;
  return (
    <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-xs">
      {data.length}
    </span>
  );
}
