import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const cabinet = localFont({
  src: [
    { path: "../../public/fonts/cabinet-grotesk-700.woff2", weight: "700" },
    { path: "../../public/fonts/cabinet-grotesk-800.woff2", weight: "800" },
  ],
  variable: "--font-cabinet",
  display: "swap",
});
const satoshi = localFont({
  src: [
    { path: "../../public/fonts/satoshi-400.woff2", weight: "400" },
    { path: "../../public/fonts/satoshi-500.woff2", weight: "500" },
    { path: "../../public/fonts/satoshi-700.woff2", weight: "700" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "RoadBot — Trouve ta voie, trace la suite",
    template: "%s · RoadBot",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "orientation professionnelle",
    "reconversion",
    "quel métier choisir",
    "parcours de formation",
    "test d’orientation gratuit",
    "roadmap métier",
  ],
  authors: [{ name: SITE_NAME }],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    title: "RoadBot — Trouve ta voie, trace la suite",
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#0c0d0b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

// Opt in to scroll reveals before first paint; SmoothScroll removes it if scripts fail.
const motionGate = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${cabinet.variable} ${satoshi.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionGate }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Aller au contenu
        </a>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
