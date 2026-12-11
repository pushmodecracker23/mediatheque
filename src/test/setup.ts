import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { useAuthStore } from "@/features/auth";
import { resetBooks } from "./handlers";
import { server } from "./server";

// findBy* attend jusqu'à 5 s (1 s par défaut) : marge pour les postes lents.
configure({ asyncUtilTimeout: 5_000 });

// Toute requête sans handler fait échouer le test.
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetBooks();
  useAuthStore.setState({ user: null });
  localStorage.clear();
});

afterAll(() => server.close());
