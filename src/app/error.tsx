"use client";
import { Button, PageHeader } from "@/components/ui";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="shell state-page" role="alert">
      <PageHeader
        title="Un détour imprévu."
        lead="Impossible de charger cette page pour le moment."
        actions={
          <>
            <Button onClick={reset}>Réessayer</Button>
            <Button href="/" variant="ghost">
              Revenir à l’accueil
            </Button>
          </>
        }
      />
    </main>
  );
}
