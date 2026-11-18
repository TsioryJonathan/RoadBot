import Link from "next/link";
import { Route } from "lucide-react";
export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="RoadBot, accueil">
      <span className="brand-mark">
        <Route size={22} strokeWidth={2.5} />
      </span>
      roadbot<span className="brand-period">.</span>
    </Link>
  );
}
