import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./app/App";
import { queryClient } from "./app/query-client";
import { createAppRouter } from "./app/router";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Élément #root introuvable dans index.html");
}

// Développer sans backend : VITE_MOCK=true (npm run dev:mock) démarre MSW dans le navigateur.
if (import.meta.env.DEV && import.meta.env.VITE_MOCK === "true") {
  const { worker } = await import("./test/browser");
  await worker.start({ onUnhandledFrame: "bypass" });
}

const router = createAppRouter(queryClient);

createRoot(root).render(
  <StrictMode>
    <App queryClient={queryClient} router={router} />
  </StrictMode>,
);
