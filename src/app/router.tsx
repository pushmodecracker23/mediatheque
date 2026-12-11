import type { QueryClient } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { createBrowserRouter, data, Navigate, type RouteObject } from "react-router";
import { LoginPage, RequireAuth } from "@/features/auth";
import {
  BookPage,
  bookLoader,
  CatalogPage,
  loadAdminPage,
  NewReleasesPage,
} from "@/features/books";
import { LoansPage } from "@/features/loans";
import { Spinner } from "@/shared/ui/Spinner";
import { RootLayout } from "./RootLayout";
import { RouteError } from "./RouteError";

// Chargée à la demande : le code de l'administration n'est téléchargé qu'à la première visite.
const AdminPage = lazy(loadAdminPage);

export function createRoutes(queryClient: QueryClient): RouteObject[] {
  return [
    {
      path: "/",
      element: <RootLayout />,
      errorElement: <RouteError />,
      hydrateFallbackElement: <Spinner />,
      children: [
        {
          // Route sans path : ses erreurs s'affichent dans le layout, sous l'en-tête.
          errorElement: <RouteError />,
          children: [
            { index: true, element: <Navigate to="/catalogue" replace /> },
            { path: "catalogue", element: <CatalogPage /> },
            {
              path: "catalogue/:bookId",
              element: <BookPage />,
              loader: bookLoader(queryClient),
            },
            { path: "nouveautes", element: <NewReleasesPage /> },
            { path: "login", element: <LoginPage /> },
            {
              element: <RequireAuth />,
              children: [{ path: "emprunts", element: <LoansPage /> }],
            },
            {
              element: <RequireAuth role="admin" />,
              children: [
                {
                  path: "admin",
                  element: (
                    <Suspense fallback={<Spinner />}>
                      <AdminPage />
                    </Suspense>
                  ),
                },
              ],
            },
            {
              path: "*",
              element: null, // jamais affiché : le loader lève toujours une 404
              loader: () => {
                throw data("Cette adresse ne mène nulle part.", { status: 404 });
              },
            },
          ],
        },
      ],
    },
  ];
}

export function createAppRouter(queryClient: QueryClient) {
  return createBrowserRouter(createRoutes(queryClient));
}
