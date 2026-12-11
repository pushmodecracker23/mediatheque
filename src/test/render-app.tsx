import { QueryClient } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter } from "react-router";
import { App } from "@/app/App";
import { createRoutes } from "@/app/router";
import { type User, useAuthStore } from "@/features/auth";

type RenderAppOptions = {
  /** L'utilisateur connecté au démarrage (aucun par défaut). */
  user?: User | null;
};

/** Monte toute l'application sur `url`, avec un QueryClient et un routeur neufs. */
export function renderApp(url: string, { user = null }: RenderAppOptions = {}) {
  useAuthStore.setState({ user });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter(createRoutes(queryClient), { initialEntries: [url] });
  render(<App queryClient={queryClient} router={router} />);
  return { router, queryClient, user: userEvent.setup() };
}
