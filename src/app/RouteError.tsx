import { useEffect } from "react";
import { isRouteErrorResponse, Link, useLocation, useRouteError } from "react-router";
import { reportError } from "@/shared/api/report-error";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";

export function RouteError() {
  const error = useRouteError();
  const location = useLocation();
  const notFound = isRouteErrorResponse(error) && error.status === 404;

  // Monitoring : toute erreur inattendue est envoyée au service d'erreurs (une 404 n'est pas un bug).
  useEffect(() => {
    if (!notFound) reportError(error, location.pathname + location.search);
  }, [error, notFound, location.pathname, location.search]);

  if (notFound) {
    return (
      <Panel title="Page introuvable">
        <p>{String(error.data)}</p>
        <Link to="/catalogue" className="w-fit font-medium underline underline-offset-4">
          Retour au catalogue
        </Link>
      </Panel>
    );
  }
  return <ErrorView error={error} />;
}
