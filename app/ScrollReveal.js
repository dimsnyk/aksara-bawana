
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
      // JUDUL MUNCUL PER KATA
      const headings = gsap.utils.toArray(
        ".reveal h1, .reveal h2, .reveal h3, .reveal h4"
      );

      headings.forEach((heading) => {
        if (heading.children.length > 0) return;

        const words = heading.textContent.trim().split(/\s+/);
        if (!words.length) return;

        const originalText = heading.textContent.trim();
        heading.setAttribute("aria-label", originalText);
        heading.textContent = "";

        words.forEach((word) => {
          const span = document.createElement("span");
          span.className = "gsap-word";
          span.textContent = word;
          span.setAttribute("aria-hidden", "true");
          heading.appendChild(span);
          heading.appendChild(document.createTextNode(" "));
        });

        gsap.fromTo(
          heading.querySelectorAll(".gsap-word"),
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

      // ELEMEN MUNCUL BERURUTAN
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

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
