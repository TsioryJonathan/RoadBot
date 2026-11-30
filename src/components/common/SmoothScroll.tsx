"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Lenis smooth scroll + GSAP ScrollTrigger, loaded after hydration.
 * - Skipped entirely under prefers-reduced-motion.
 * - Content is visible without JS: <html class="motion"> is only set by the inline head script
 *   and removed here if the libraries fail to load.
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const api = useRef<{ refresh: () => void; scan: () => void } | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.remove("motion");
      return;
    }
    let disposed = false;
    let cleanup = () => {};
    const failsafe = window.setTimeout(
      () => document.documentElement.classList.remove("motion"),
      4000,
    );
    void Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")])
      .then(([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        window.clearTimeout(failsafe);
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({ anchors: true, lerp: 0.1, autoRaf: false });
        (window as unknown as { __lenis?: unknown }).__lenis = lenis;
        const tick = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        lenis.on("scroll", (e: { progress: number; velocity: number }) => {
          ScrollTrigger.update();
          if (bar.current) bar.current.style.transform = `scaleX(${e.progress || 0})`;
          window.dispatchEvent(new CustomEvent("road:velocity", { detail: e.velocity }));
        });

        let reveals: ScrollTrigger[] = [];
        const scan = () => {
          reveals.forEach((t) => t.kill());
          reveals = ScrollTrigger.batch("[data-reveal]", {
            start: "top 90%",
            once: true,
            onEnter: (els) =>
              gsap.to(els, {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out",
                stagger: 0.08,
                overwrite: true,
              }),
          });
        };
        scan();
        api.current = { refresh: () => ScrollTrigger.refresh(), scan };
        cleanup = () => {
          reveals.forEach((t) => t.kill());
          gsap.ticker.remove(tick);
          lenis.destroy();
          delete (window as unknown as { __lenis?: unknown }).__lenis;
          api.current = null;
        };
      })
      .catch(() => document.documentElement.classList.remove("motion"));
    return () => {
      disposed = true;
      window.clearTimeout(failsafe);
      cleanup();
    };
  }, []);

  // New page: rescan reveal targets and recompute trigger positions.
  useEffect(() => {
    const id = window.setTimeout(() => {
      api.current?.scan();
      api.current?.refresh();
    }, 60);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return <div ref={bar} className="scroll-progress" aria-hidden="true" />;
}
