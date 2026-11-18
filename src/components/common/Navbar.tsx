"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "./Brand";
export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Navigation principale">
          <Link href="/#top-careers">Les parcours</Link>
          <Link href="/#about">Comment ça marche</Link>
          <Link href="/#questions">Les réponses à tes questions</Link>
        </nav>
        <div className="nav-actions">
          <Link className="login-link" href="/login">
            Se connecter
          </Link>
          <Link href="/dashboard/roadmap/new" className="button button-small">
            Trouver ma voie <ArrowUpRight size={16} />
          </Link>
          <button
            className="mobile-toggle"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          className="mobile-nav"
          aria-label="Navigation mobile"
        >
          <Link onClick={() => setOpen(false)} href="/#top-careers">
            Les parcours
          </Link>
          <Link onClick={() => setOpen(false)} href="/#about">
            Comment ça marche
          </Link>
          <Link href="/login">Se connecter</Link>
        </nav>
      )}
    </header>
  );
}
