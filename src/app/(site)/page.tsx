import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass } from "lucide-react";
import Hero from "@/components/landing/Hero";
import RoutePlanner from "@/components/landing/RoutePlanner";
import HowItWorks from "@/components/landing/HowItWorks";
import CareerList from "@/components/landing/CareerList";
import Faq from "@/components/landing/Faq";
import JsonLd from "@/components/common/JsonLd";
import { routes } from "@/data/routes";
import { faq } from "@/data/faq";
import { abs, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "RoadBot — Trouve ta voie, trace la suite" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: abs("/"),
            inLanguage: "fr",
            description: SITE_DESCRIPTION,
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            url: abs("/"),
            logo: abs("/icon.svg"),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]}
      />
      <Hero />

      <section className="section planner" id="trace" aria-labelledby="trace-title">
        <div className="shell">
          <div className="sec-head" data-reveal>
            <h2 className="h2" id="trace-title">
              Choisis ta destination.
            </h2>
            <p>
              Chaque parcours est découpé en étapes, avec leur durée réelle. Plus le segment est long,
              plus l’étape demande de temps.
            </p>
          </div>
          <RoutePlanner routes={routes} />
        </div>
      </section>

      <section className="section how" aria-labelledby="how-title" id="comment">
        <div className="shell">
          <h2 className="h2" id="how-title" style={{ marginBottom: "clamp(24px,4vw,64px)", maxWidth: "12ch" }}>
            Du flou à la prochaine étape.
          </h2>
          <HowItWorks />
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} aria-labelledby="careers-title" id="parcours">
        <div className="shell">
          <div className="sec-head" data-reveal>
            <h2 className="h2" id="careers-title">
              Six parcours, ouverts à tous.
            </h2>
            <p>
              Lis-les, coche tes étapes, garde-les sous la main. Sans compte, sans carte bancaire.
            </p>
          </div>
          <CareerList />
        </div>
      </section>

      <section className="section band" aria-labelledby="compass-title">
        <div className="shell band-inner">
          <div data-reveal>
            <h2 id="compass-title">Pas encore d’idée ? Six questions suffisent.</h2>
            <p>
              La boussole classe les six parcours selon tes réponses, instantanément, sans compte et
              sans envoyer tes réponses à personne.
            </p>
            <Link href="/boussole" className="btn btn--dark">
              <Compass size={18} aria-hidden /> Passer la boussole <ArrowUpRight size={18} aria-hidden />
            </Link>
          </div>
          <div className="band-sign" aria-hidden="true" data-reveal>
            <div>
              <b className="num">2</b>
              <span>minutes</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="methode" aria-labelledby="method-title">
        <div className="shell method-grid">
          <h2 className="h2" id="method-title" data-reveal>
            Une IA qui propose. Toi qui décides.
          </h2>
          <div className="facts">
            {[
              [
                "Un seul appel par profil",
                "Les quatre métiers et leurs étapes sortent d’une seule génération. Enregistrer un parcours ne rappelle jamais l’IA : c’est plus rapide, et ça ne coûte rien de plus.",
              ],
              [
                "Tes réponses restent discrètes",
                "Ton genre n’est jamais transmis. Rien n’est gardé dans ton navigateur ; seul le résultat est enregistré dans ton compte.",
              ],
              [
                "Des résultats réutilisés",
                "Un profil identique ressort instantanément du cache, sans nouvelle analyse. Les résultats sont validés avant d’être affichés.",
              ],
              [
                "Des sources officielles",
                "Chaque piste cite des ressources vérifiables. Pour les diplômes réglementés, vérifie toujours auprès des organismes concernés.",
              ],
            ].map(([t, d]) => (
              <div className="fact" key={t} data-reveal>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }} id="questions" aria-labelledby="faq-title">
        <div className="shell faq-grid">
          <h2 className="h2" id="faq-title" data-reveal>
            Encore des questions ?
          </h2>
          <Faq />
        </div>
      </section>
    </>
  );
}
