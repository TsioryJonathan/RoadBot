import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CareerList from "@/components/landing/CareerList";
import JsonLd from "@/components/common/JsonLd";
import { routes } from "@/data/routes";
import { abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Parcours métiers : développeur, designer, médecin, chef…",
  description:
    "Six parcours métiers détaillés, étape par étape, avec durées et ressources gratuites : développement web, design UX/UI, cybersécurité, marketing, médecine générale, cuisine.",
  alternates: { canonical: "/parcours" },
};

export default function ParcoursIndex() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Parcours métiers RoadBot",
          itemListElement: routes.map((r, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: r.title,
            url: abs(`/parcours/${r.slug}`),
          })),
        }}
      />
      <section className="page-head shell">
        <h1 className="display-sm">Tous les parcours.</h1>
        <p className="lead">
          Six métiers décortiqués étape par étape : durée réelle, prérequis, ressources gratuites.
          Choisis-en un, coche ta progression, garde la route.
        </p>
      </section>
      <section className="shell" style={{ paddingBottom: "var(--section)" }}>
        <CareerList />
        <div className="page-cta" data-reveal>
          <p className="h3">Ton métier n’est pas dans la liste ?</p>
          <Link href="/dashboard/roadmap/new" className="btn">
            Générer des pistes sur-mesure <ArrowUpRight size={18} aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
