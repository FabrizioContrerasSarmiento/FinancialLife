"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import SplitType from "split-type";

export function HomeMotion({ children }: { children: ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        autoRaf: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
      });
      lenis.on("scroll", ScrollTrigger.update);

      const select = gsap.utils.selector(main);
      const heroVisual = main.querySelector<HTMLElement>("[data-hero-visual]");
      const split = !window.location.hash && window.scrollY < 64
        ? new SplitType(select("[data-home-split]"), { types: "words,chars", tagName: "span" })
        : undefined;

      if (split) {
        gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform,opacity" } })
          .from(split.chars ?? [], { yPercent: 115, opacity: 0, stagger: 0.021, duration: 0.8 })
          .from(select("[data-hero-reveal]"), { y: 14, opacity: 0, stagger: 0.1, duration: 0.55 }, 0.17)
          .from(heroVisual, {
            clipPath: "inset(8% 0 0 0 round 16px)",
            opacity: 0.6,
            duration: 0.95,
            clearProps: "clipPath,opacity",
          }, 0);
      }

      select("[data-home-reveal]").forEach((element) => {
        gsap.from(element, {
          y: 22,
          opacity: 0.8,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: element, start: "top bottom", once: true },
        });
      });

      select("[data-home-parallax]").forEach((image) => {
        gsap.fromTo(image, { yPercent: 4 }, {
          yPercent: -4,
          ease: "none",
          scrollTrigger: {
            trigger: image.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      return () => {
        split?.revert();
        lenis.destroy();
      };
    }, main);

    return () => media.revert();
  }, []);

  return <main ref={mainRef}>{children}</main>;
}
