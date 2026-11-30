import type { Metadata } from "next";
import { Button, PageHeader } from "@/components/ui";
import Brand from "@/components/common/Brand";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main id="main-content" className="shell state-page">
      <Brand />
      <PageHeader
        title="404. Fausse route."
        lead="Cette page n’existe pas, ou plus. On reprend le bon chemin ?"
        actions={
          <>
            <Button href="/">Revenir à l’accueil</Button>
            <Button href="/parcours" variant="ghost">
              Voir les parcours
            </Button>
          </>
        }
      />
    </main>
  );
}
