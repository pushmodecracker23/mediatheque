import { z } from "zod";
import { http } from "./http";

const reported = new WeakSet<object>();

/** Envoie une erreur au (faux) service de monitoring : POST /errors. */
export function reportError(error: unknown, url: string): void {
  // En développement, StrictMode rejoue les effets : on n'envoie qu'une fois la même erreur.
  if (typeof error === "object" && error !== null) {
    if (reported.has(error)) return;
    reported.add(error);
  }
  const payload = {
    url,
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? (error.stack ?? null) : null,
    date: new Date().toISOString(),
  };
  http("/errors", z.unknown(), { method: "POST", body: JSON.stringify(payload) }).catch(() => {
    // Le monitoring ne doit jamais casser l'application.
  });
}
