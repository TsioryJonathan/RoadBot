"use client";
import { useEffect } from "react";
export default function LandingMotion() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void Promise.all([
      import("lenis"),
      import("gsap"),
      import("gsap/ScrollTrigger"),
    ])
      .then(([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (disposed) return;
        gsap.registerPlugin(ScrollTrigger);
        const lenis = new Lenis({
          anchors: true,
          duration: 0.9,
          smoothWheel: true,
          autoRaf: false,
        });
        const tick = (time: number) => lenis.raf(time * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        const context = gsap.context(() => {
          gsap.utils
            .toArray<HTMLElement>("[data-reveal]")
            .forEach((element) => {
              gsap.from(element, {
                y: 32,
                opacity: 0,
                duration: 0.7,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: element,
                  start: "top 92%",
                  once: true,
                },
              });
            });
          gsap.to(".route-sculpture", {
            rotateY: -12,
            rotateX: 8,
            y: 50,
            ease: "none",
            scrollTrigger: {
              trigger: ".hero",
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        });
        cleanup = () => {
          context.revert();
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      })
      .catch(() => {
        /* The page remains usable with native scrolling. */
      });
    const change = () => {
      if (media.matches) {
        disposed = true;
        cleanup?.();
        cleanup = undefined;
      }
    };
    media.addEventListener("change", change);
    return () => {
      disposed = true;
      cleanup?.();
      media.removeEventListener("change", change);
    };
  }, []);
  return null;
}
