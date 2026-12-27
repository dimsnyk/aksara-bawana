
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
      // ANIMASI JUDUL HERO PER KATA
      const heroHeading = container.querySelector(".hero-content h1");

      if (heroHeading) {
        const originalText = heroHeading.textContent.trim();
        const words = originalText.split(/\s+/);

        heroHeading.setAttribute("aria-label", originalText);
        heroHeading.textContent = "";

        // Bayangan hitam pada keseluruhan judul
        heroHeading.style.textShadow =
          "2px 3px 8px rgba(0, 0, 0, 0.85)";

        words.forEach((word, index) => {
          const span = document.createElement("span");
          span.className = "gsap-word";
          span.textContent = word;
          span.setAttribute("aria-hidden", "true");

          const isHighlight =
            /^aksara[.,!?;:]?$/i.test(word) ||
            /^cakrawala[.,!?;:]?$/i.test(word);

          // Warna putih untuk kata biasa, kuning untuk kata khusus
          span.style.color = isHighlight ? "#F2C45E" : "#FFFFFF";
          span.style.textShadow =
            "2px 3px 8px rgba(0, 0, 0, 0.85)";

          heroHeading.appendChild(span);

          if (index !== words.length - 1) {
            heroHeading.appendChild(document.createTextNode(" "));
          }
        });

        gsap.fromTo(
          heroHeading.querySelectorAll(".gsap-word"),
          {
            autoAlpha: 0,
            y: 35,
            rotateX: -25,
          },
          {
            autoAlpha: 1,
            y: 0,
            rotateX: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heroHeading,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          }
        );
      }

      // ANIMASI ELEMEN SATU PER SATU
      const elements = gsap.utils.toArray(
        ".intro-video, .intro-copy, .content-values article, .services-heading, .business-unit-card, .hot-news-heading, .hot-news-featured, .hot-news-secondary, .partnership-document > *, .statement > *, .contact-highlight-inner > *, .footer > *"
      );

      elements.forEach((element, index) => {
        if (element.closest(".hero")) return;

        gsap.fromTo(
          element,
          {
            autoAlpha: 0,
            y: 35,
          },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            delay: 0.04 * (index % 4),
            ease: "power3.out",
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
