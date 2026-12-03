import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui";
import { getJobMarket } from "@/lib/job-market";

const REL = "noopener noreferrer nofollow";

export default async function JobMarket({
  title,
  country,
}: {
  title: string;
  country?: string;
}) {
  const { searchUrl, countryName, live } = await getJobMarket(title, country ?? "");
  return (
    <>
      <h2 className="h3">Le marché de l’emploi</h2>
      {live ? (
        <>
          {live.count != null && (
            <p>
              {`≈ ${live.count.toLocaleString("fr-FR")} offres en ce moment`}
              {countryName ? ` (${countryName})` : ""}
            </p>
          )}
          {live.meanSalary ? (
            <>
              <p>
                {`Salaire moyen annoncé : ${new Intl.NumberFormat("fr-FR", {
                  style: "currency",
                  currency: live.currency,
                  maximumFractionDigits: 0,
                }).format(live.meanSalary)} par an`}
              </p>
              <p className="muted">Moyenne des offres publiées, à titre indicatif.</p>
            </>
          ) : null}
          {live.offers.length > 0 && (
            <ul className="job-offers">
              {live.offers.slice(0, 3).map((o) => (
                <li key={o.url}>
                  <a href={o.url} target="_blank" rel={REL}>
                    {o.title}
                  </a>
                  {(o.company || o.location) && (
                    <span className="muted">
                      {[o.company, o.location].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="muted">Consulte les offres actuelles pour ce métier.</p>
      )}
      <div>
        <Button
          variant="ghost"
          size="sm"
          external
          href={searchUrl}
          iconEnd={<ExternalLink size={14} aria-hidden />}
        >
          {countryName ? `Voir les offres : ${countryName}` : "Voir les offres d’emploi"}
        </Button>
      </div>
      {live && (
        <a
          className="job-attribution"
          href={live.attributionUrl}
          target="_blank"
          rel={REL}
        >
          Offres fournies par Adzuna
        </a>
      )}
    </>
  );
}

export function JobMarketSkeleton() {
  return (
    <div aria-busy="true">
      <h2 className="h3">Le marché de l’emploi</h2>
      <p className="muted">Chargement des offres…</p>
    </div>
  );
}
