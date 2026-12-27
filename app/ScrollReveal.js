
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function ScrollReveal({ children, className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      // ANIMASI JUDUL PER KATA
      const headings = gsap.utils.toArray(
        ".reveal h1, .reveal h2, .reveal h3, .reveal h4"
      );

      headings.forEach((heading) => {
        // Hindari merusak heading yang memiliki elemen HTML di dalamnya
        if (heading.children.length > 0) return;

        const originalText = heading.textContent.trim();
        if (!originalText) return;

        const words = originalText.split(/\s+/);

        heading.setAttribute("aria-label", originalText);
        heading.textContent = "";

        words.forEach((word, index) => {
          const span = document.createElement("span");
          span.textContent = word;
          span.setAttribute("aria-hidden", "true");

          span.style.display = "inline-block";
          span.style.marginRight = "0.25em";

          heading.appendChild(span);
        });

        const wordElements = heading.querySelectorAll("span");

        gsap.fromTo(
          wordElements,
          {
            autoAlpha: 0,
            y: 35,
            rotateX: -35,
          },
          {
            autoAlpha: 1,
            y: 0,
            rotateX: 0,
            duration: 0.65,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      // ANIMASI ELEMEN MASUK SATU PER SATU
      const elements = gsap.utils.toArray(".reveal");

      elements.forEach((element) => {
        gsap.fromTo(
          element,
          {
            autoAlpha: 0,
            y: 45,
          },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: element,
              start: "top 90%",
              toggleActions: "play none none none",
            },
          }
        );
      });
    }, container);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
