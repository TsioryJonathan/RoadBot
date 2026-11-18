import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
const cabinet = localFont({
  src: [
    { path: "../../public/fonts/cabinet-grotesk-500.woff2", weight: "500" },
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
  title: {
    default: "RoadBot — Trouve ta voie. Trace la suite.",
    template: "%s · RoadBot",
  },
  description:
    "Explore les métiers qui te ressemblent et construis un parcours concret pour y arriver. Orientation et reconversion professionnelle.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={`${cabinet.variable} ${satoshi.variable} antialiased`}>
        <a className="skip-link" href="#main-content">
          Aller au contenu
        </a>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
