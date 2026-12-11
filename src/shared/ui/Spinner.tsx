export function Spinner({ label = "Chargement…" }: { label?: string }) {
  return (
    <p role="status" className="text-muted-foreground animate-pulse py-4">
      {label}
    </p>
  );
}
