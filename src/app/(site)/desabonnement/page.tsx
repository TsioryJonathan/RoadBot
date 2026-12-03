import type { Metadata } from "next";
import { Notice, PageHeader } from "@/components/ui";
import DigestToggle from "@/components/common/DigestToggle";

export const metadata: Metadata = {
  title: "Récap hebdomadaire",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ u?: string; t?: string }> };

export default async function DigestUnsubscribePage({ searchParams }: Props) {
  const { u, t } = await searchParams;

  return (
    <div className="shell page-narrow">
      {u && t ? (
        <DigestToggle u={u} t={t} />
      ) : (
        <>
          <PageHeader title="Lien incomplet." />
          <Notice tone="error">
            Ce lien de désabonnement est incomplet. Utilise le lien reçu dans
            l’e-mail.
          </Notice>
        </>
      )}
    </div>
  );
}
