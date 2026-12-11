import { infiniteQueryOptions, keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { CatalogSearch } from "../search";
import { fetchBook, fetchBooks, fetchBorrowedBy } from "./books";

export const bookQueries = {
  all: () => ["books"] as const,

  list: (filters: CatalogSearch) =>
    queryOptions({
      queryKey: [...bookQueries.all(), "list", filters] as const,
      queryFn: () => fetchBooks(filters),
      placeholderData: keepPreviousData,
    }),

  detail: (id: string) =>
    queryOptions({
      queryKey: [...bookQueries.all(), "detail", id] as const,
      queryFn: () => fetchBook(id),
    }),

  borrowedBy: (userId: string) =>
    queryOptions({
      queryKey: [...bookQueries.all(), "borrowedBy", userId] as const,
      queryFn: () => fetchBorrowedBy(userId),
    }),

  /** Nouveautés : les livres les plus récents, par paquets (liste infinie). */
  newReleases: () =>
    infiniteQueryOptions({
      queryKey: [...bookQueries.all(), "new-releases"] as const,
      queryFn: ({ pageParam }) =>
        fetchBooks({ q: "", genre: "tous", sort: "-year", page: pageParam }),
      initialPageParam: 1,
      getNextPageParam: (lastPage, _allPages, lastPageParam) =>
        lastPageParam < lastPage.pages ? lastPageParam + 1 : undefined,
    }),
};
