import Hero from "@/components/landing/Hero";
import TopCareers from "@/components/landing/TopCareers";
import AboutSection from "@/components/landing/AboutSection";
import ContactSection from "@/components/landing/ContactSection";
import LandingMotion from "@/components/landing/LandingMotion";
export default function Home() {
  return (
    <main id="main-content">
      <Hero />
      <TopCareers />
      <AboutSection />
      <ContactSection />
      <LandingMotion />
    </main>
  );
}
