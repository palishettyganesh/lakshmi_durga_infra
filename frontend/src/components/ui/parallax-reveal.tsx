import { useEffect, useRef } from "react";

import { ManagedImage } from "@/components/site/managed-image";

export function ParallaxReveal() {
  const scene = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = scene.current;
    if (!element) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function update() {
      frame = 0;
      if (reduced.matches || !element) return;
      const { top, bottom, height } = element.getBoundingClientRect();
      if (bottom < 0 || top > window.innerHeight) return;
      const position = 1 - (2 * (window.innerHeight - top)) / (window.innerHeight + height);
      element.style.setProperty("--reveal-position", String(position));
    }

    function schedule() {
      if (!frame && !reduced.matches) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <section
      ref={scene}
      className="architectural-reveal"
      aria-labelledby="architectural-reveal-title"
    >
      <ManagedImage
        className="architectural-reveal-back"
        source="/images/company/journey.jpg"
        alt=""
        loading="lazy"
        decoding="async"
      />
      <div className="architectural-reveal-light" aria-hidden="true" />
      <h2 id="architectural-reveal-title">From materials to spaces.</h2>
      <ManagedImage
        className="architectural-reveal-front"
        source="/images/company/materials.jpg"
        alt=""
        loading="lazy"
        decoding="async"
      />
    </section>
  );
}
