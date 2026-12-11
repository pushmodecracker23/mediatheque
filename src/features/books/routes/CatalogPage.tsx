import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { formatCount } from "@/shared/lib/format";
import { cn } from "cn";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";
import { CatalogFilters } from "../components/CatalogFilters";
import { Pagination } from "../components/Pagination";
import {
  type ChangeOptions,
  DEFAULT_PARAMS,
  parseCatalogSearch,
  type SearchChanges,
} from "../search";

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useQuery(
    bookQueries.list(search),
  );

  function changeSearch(changes: SearchChanges, { replace = false }: ChangeOptions = {}) {
    setParams(
      (prev) => {
        for (const [key, value] of Object.entries(changes)) {
          // Vide ou égal à la valeur par défaut : absent de l'URL.
          if (value === undefined || value.trim() === "" || value === DEFAULT_PARAMS[key]) {
            prev.delete(key);
          } else {
            prev.set(key, value);
          }
        }
        return prev;
      },
      { replace },
    );
  }

  return (
    <Panel title="Catalogue">
      <CatalogFilters search={search} onChange={changeSearch} />
      {isPending ? (
        <Spinner />
      ) : isError ? (
        <ErrorView error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <p className="text-muted-foreground text-sm">
            {formatCount(data.items, "livre", "livres")}
          </p>
          <div
            aria-busy={isPlaceholderData}
            className={cn("transition-opacity", isPlaceholderData && "opacity-50")}
          >
            <BookGrid books={data.data} />
          </div>
          <Pagination
            page={search.page}
            pages={data.pages}
            onChange={(page) => changeSearch({ page: String(page) })}
          />
        </>
      )}
    </Panel>
  );
}
