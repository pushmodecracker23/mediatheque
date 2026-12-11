import { HttpError } from "@/shared/api/http";
import { Button } from "./button";

type ErrorViewProps = {
  error: unknown;
  onRetry?: () => void;
};

function errorMessage(error: unknown): string {
  if (error instanceof HttpError) return `Le chargement a échoué. ${error.message}`;
  if (error instanceof Error) return error.message;
  return "Une erreur inattendue est survenue.";
}

export function ErrorView({ error, onRetry }: ErrorViewProps) {
  return (
    <div
      role="alert"
      className="grid justify-items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4"
    >
      <p className="text-destructive font-medium">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}
