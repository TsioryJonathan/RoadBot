import type { Metadata } from "next";
import Compass from "@/components/compass/Compass";
import JsonLd from "@/components/common/JsonLd";
import { abs } from "@/lib/site";

export const metadata: Metadata = {
  title: "Boussole d’orientation gratuite en 2 minutes",
  description:
    "Six questions pour savoir vers quel métier te tourner : développeur, designer, cybersécurité, marketing, santé ou cuisine. Gratuit, sans compte, calculé dans ton navigateur.",
  alternates: { canonical: "/boussole" },
};

export default function BoussolePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Boussole d’orientation RoadBot",
          url: abs("/boussole"),
          applicationCategory: "EducationalApplication",
          inLanguage: "fr",
          offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        }}
      />
      <Compass />
    </>
  );
}
