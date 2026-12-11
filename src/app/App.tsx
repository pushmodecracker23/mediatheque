import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { DataRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

type AppProps = {
  queryClient: QueryClient;
  router: DataRouter;
};

/** Monté par main.tsx avec le client et le routeur du navigateur, et par les tests avec des neufs. */
export function App({ queryClient, router }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </QueryClientProvider>
  );
}
