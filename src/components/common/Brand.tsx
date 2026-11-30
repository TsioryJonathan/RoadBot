import Link from "next/link";

export function BrandMark({ className = "brand-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="5" cy="23" r="3.2" fill="currentColor" />
      <path
        d="M5 23c0-9 8-5 11-9s-1-7 7-9"
        stroke="var(--signal)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M18.5 2.5 24 5l-2.6 5.4" stroke="var(--signal)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="RoadBot, accueil">
      <BrandMark />
      <span>
        roadbot<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
