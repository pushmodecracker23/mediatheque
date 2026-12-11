import { useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";

/** Les livres les plus récents, chargés par paquets de 8 (useInfiniteQuery). */
export function NewReleasesPage() {
  const { data, isPending, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery(bookQueries.newReleases());

  return (
    <Panel title="Nouveautés">
      {isPending ? (
        <Spinner />
      ) : isError ? (
        <ErrorView error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <BookGrid books={data.pages.flatMap((page) => page.data)} />
          {hasNextPage && (
            <Button
              variant="outline"
              className="w-fit"
              disabled={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
            >
              {isFetchingNextPage ? "Chargement…" : "Charger plus"}
            </Button>
          )}
        </>
      )}
    </Panel>
  );
}
