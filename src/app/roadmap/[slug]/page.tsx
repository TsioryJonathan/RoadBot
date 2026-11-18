import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen, Clock } from "lucide-react";
import Navbar from "@/components/common/Navbar";
import { roadmaps } from "@/data/roadmaps";
type Props = { params: Promise<{ slug: string }> };
function find(slug: string) {
  return Object.hasOwn(roadmaps, slug)
    ? roadmaps[slug as keyof typeof roadmaps]
    : null;
}
export function generateStaticParams() {
  return Object.keys(roadmaps).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const roadmap = find((await params).slug);
  return { title: roadmap?.about.title || "Parcours introuvable" };
}
export default async function RoadmapPage({ params }: Props) {
  const roadmap = find((await params).slug);
  if (!roadmap) notFound();
  return (
    <>
      <Navbar />
      <main id="main-content" className="workspace">
        <Link className="text-link mb-8" href="/#top-careers">
          <ArrowLeft size={16} />
          Tous les parcours
        </Link>
        <p className="eyebrow">UN PARCOURS À EXPLORER</p>
        <div className="plan-title-row">
          <div>
            <h1>{roadmap.about.title}</h1>
            <p className="page-intro">{roadmap.about.description}</p>
          </div>
          <Link href="/dashboard/roadmap/new" className="button button-small">
            Adapter à mon profil
            <ArrowUpRight size={17} />
          </Link>
        </div>
        <p className="help-text">
          Ce parcours est un exemple. Les durées dépendent de ton niveau et des
          formations choisies.
        </p>
        <div className="skill-list">
          {roadmap.about.prerequisites.map((p) => (
            <span key={p}>{p}</span>
          ))}
        </div>
        <div className="step-list">
          {roadmap.nodes.map((node, index) => {
            const d = node.data as {
              title: string;
              description: string;
              duration?: string;
              resources?: { name: string; link: string }[];
            };
            return (
              <article className="plan-step" key={node.id}>
                <span className="text-primary text-xs mt-2">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2>{d.title}</h2>
                  <p>{d.description}</p>
                  {d.duration && (
                    <small className="inline-flex items-center gap-2 mt-3">
                      <Clock size={13} />
                      {d.duration}, à titre indicatif
                    </small>
                  )}
                  <div className="flex gap-4 flex-wrap mt-4">
                    {d.resources?.map((res) => (
                      <a
                        className="resource-link text-xs"
                        href={res.link}
                        key={res.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {res.name} ↗
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <h2 className="flex items-center gap-3 text-2xl font-bold mb-4">
          <BookOpen size={23} />
          Les ressources pour commencer
        </h2>
        <div className="flex gap-5 flex-wrap">
          {roadmap.about.resources.map((res) => (
            <a
              className="resource-link"
              href={res.link}
              key={res.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {res.name} ↗
            </a>
          ))}
        </div>
        <p className="help-text mt-8">
          Pour les professions réglementées, renseigne-toi sur les diplômes et
          les conditions d’exercice dans ton pays.
        </p>
      </main>
    </>
  );
}
