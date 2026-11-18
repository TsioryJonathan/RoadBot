import Brand from "../common/Brand";
import Link from "next/link";
const questions = [
  [
    "Est-ce que je dois savoir quel métier je veux faire ?",
    "Non. Le questionnaire part de tes intérêts et de tes préférences pour te proposer quatre pistes. Tu restes libre d’explorer et de changer d’avis.",
  ],
  [
    "Est-ce que les parcours sont personnalisés ?",
    "Les six parcours en accès libre sont des exemples. Avec un compte, tes réponses servent à créer des suggestions et des étapes adaptées à ton profil.",
  ],
  [
    "Puis-je reprendre mon parcours plus tard ?",
    "Oui. Tes parcours enregistrés et les étapes terminées sont liés à ton compte. Tu les retrouves dans ton espace, sur tous tes appareils.",
  ],
  [
    "L’IA peut-elle décider de mon orientation ?",
    "Elle propose des pistes, elle ne décide pas. Confronte ces suggestions à des échanges avec des professionnels et à un conseiller d’orientation, notamment pour les diplômes réglementés.",
  ],
];
export default function ContactSection() {
  return (
    <>
      <section className="shell faq-section" id="questions">
        <div className="section-heading" data-reveal>
          <h2>
            Et si tu te poses
            <br />
            encore des questions.
          </h2>
        </div>
        <div className="faq-list">
          {questions.map(([q, a]) => (
            <details data-reveal key={q}>
              <summary>
                {q}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className="shell footer">
        <Brand />
        <p>Le chemin se construit en avançant.</p>
        <Link href="/dashboard/my-roadmaps">
          Mon espace <span aria-hidden="true">↗</span>
        </Link>
      </footer>
    </>
  );
}
