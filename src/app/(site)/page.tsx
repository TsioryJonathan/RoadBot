import type { Metadata } from "next";
import { ArrowRight, Compass } from "lucide-react";
import Hero from "@/components/landing/Hero";
import RoutePlanner from "@/components/landing/RoutePlanner";
import HowItWorks from "@/components/landing/HowItWorks";
import CareerList from "@/components/landing/CareerList";
import Faq from "@/components/landing/Faq";
import JsonLd from "@/components/common/JsonLd";
import { Button, Section } from "@/components/ui";
import { routes } from "@/data/routes";
import { faq } from "@/data/faq";
import { abs, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "RoadBot — Trouve ta voie, trace la suite" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

const facts = [
  [
    "Un seul appel par profil",
    "Les quatre métiers et leurs étapes sortent d’une seule génération compacte. Enregistrer un parcours ne rappelle jamais l’IA.",
  ],
  [
    "Des liens vérifiés",
    "L’IA ne fabrique aucune adresse : chaque piste renvoie vers des sources officielles (Onisep, France Travail, CPF) choisies à l’avance.",
  ],
  [
    "Tes réponses restent discrètes",
    "Ton genre n’est jamais transmis et rien n’est gardé dans ton navigateur. Seul le résultat est enregistré dans ton compte.",
  ],
  [
    "Tu gardes la main",
    "Tu relis tes réponses avant l’analyse, tu compares les pistes, et pour les métiers réglementés on te le signale clairement.",
  ],
];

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

      <Section
        id="comment"
        title="Du flou à la prochaine étape."
        lead="Trois temps, aucun choix définitif. Tu avances quand tu veux, à ton rythme."
      >
        <HowItWorks />
      </Section>

      <Section
        id="trace"
        tone="raised"
        title="Choisis une destination."
        lead="Chaque parcours est découpé en étapes, avec leur durée. Plus le segment est long, plus l’étape demande de temps."
      >
        <RoutePlanner routes={routes} />
      </Section>

      <Section
        id="parcours"
        title="Six parcours, ouverts à tous."
        lead="Lis-les, coche tes étapes, exporte ton calendrier. Sans compte."
      >
        <CareerList />
      </Section>

      <Section tone="signal" className="band">
        <div className="band-inner">
          <div className="band-copy" data-reveal>
            <h2 className="h2">Pas encore d’idée ? Six questions suffisent.</h2>
            <p>
              La boussole classe les six parcours selon tes réponses,
              instantanément, sans compte et sans rien envoyer.
            </p>
            <Button
              href="/boussole"
              variant="dark"
              icon={<Compass size={18} aria-hidden />}
              iconEnd={<ArrowRight size={18} aria-hidden />}
            >
              Passer la boussole
            </Button>
          </div>
          <div className="band-sign" aria-hidden="true">
            <div>
              <b className="num">2</b>
              <span>minutes</span>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="methode"
        title="Une IA qui propose. Toi qui décides."
        lead="Des choix techniques pensés pour la confiance, la vitesse et la sobriété."
      >
        <ul className="facts">
          {facts.map(([t, d]) => (
            <li className="fact" key={t} data-reveal>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ul>
      </Section>

      <section
        className="section section--flush"
        id="questions"
        aria-labelledby="questions-title"
      >
        <div className="shell faq-grid">
          <header className="sec-head">
            <h2 className="h2" id="questions-title">
              Encore des questions ?
            </h2>
            <p className="sec-lead">
              Tout ce qu’il faut savoir avant de te lancer.
            </p>
          </header>
          <Faq />
        </div>
      </section>
    </>
  );
}
