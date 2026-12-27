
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
      const headings = gsap.utils.toArray(
        ".reveal h1, .reveal h2, .reveal h3, .reveal h4"
      );

      headings.forEach((heading) => {
        let wordElements = [];

        // JUDUL YANG SUDAH MEMILIKI SPAN, TERMASUK JUDUL HERO
        const existingSpans = heading.querySelectorAll(
          ".hero-title-normal, .hero-title-highlight"
        );

        if (existingSpans.length) {
          existingSpans.forEach((span) => {
            const originalText = span.textContent.trim();
            span.textContent = "";

            originalText.split(/\s+/).forEach((word, index) => {
              if (index > 0) span.appendChild(document.createTextNode(" "));

              const wordSpan = document.createElement("span");
              wordSpan.className = "gsap-word";
              wordSpan.textContent = word;
              wordSpan.setAttribute("aria-hidden", "true");
              span.appendChild(wordSpan);
              wordElements.push(wordSpan);
            });
          });
        } else if (!heading.querySelector(".gsap-word")) {
          // JUDUL BIASA: PECAH TEKS MENJADI KATA
          const originalText = heading.textContent.trim();
          if (!originalText) return;

          heading.setAttribute("aria-label", originalText);
          heading.textContent = "";

          originalText.split(/\s+/).forEach((word, index) => {
            if (index > 0) {
              heading.appendChild(document.createTextNode(" "));
            }

            const span = document.createElement("span");
            span.className = "gsap-word";
            span.textContent = word;
            span.setAttribute("aria-hidden", "true");
            heading.appendChild(span);
            wordElements.push(span);
          });
        } else {
          wordElements = Array.from(
            heading.querySelectorAll(".gsap-word")
          );
        }

        if (!wordElements.length) return;

        gsap.fromTo(
          wordElements,
          {
            autoAlpha: 0,
            y: 30,
            rotateX: -25,
          },
          {
            autoAlpha: 1,
            y: 0,
            rotateX: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      });

      // ELEMEN MUNCUL SATU PER SATU
      const elements = gsap.utils.toArray(".reveal");

      elements.forEach((element) => {
        gsap.fromTo(
          element,
          {
            autoAlpha: 0,
            y: 40,
          },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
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
