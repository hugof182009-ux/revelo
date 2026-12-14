"use client";

import { useEffect, useRef, useState } from "react";

const PLAIN = "Une salle de bain, ce sont des semaines de travail. Une photo sur Facebook, on la fait défiler en un instant. Une vidéo, on la regarde jusqu'au bout.";
const ACCENT = "Et à la fin, il y a votre numéro.";

/** La phrase s'allume mot par mot pendant le défilement (statique si l'animation est réduite). */
export function Statement() {
  const sectionRef = useRef<HTMLElement>(null);
  const words = [...PLAIN.split(" ").map((w) => ({ w, a: false })), ...ACCENT.split(" ").map((w) => ({ w, a: true }))];
  const [lit, setLit] = useState(words.length);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAnimated(true);
    let tick = false;
    const update = () => {
      tick = false;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const progress = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      setLit(Math.round(progress * 1.1 * words.length));
    };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", update); };
  }, [words.length]);

  return (
    <section ref={sectionRef} aria-label="Le constat" className={animated ? "relative h-[230vh]" : "py-28"}>
      <div className={animated ? "sticky top-0 grid h-screen place-items-center px-5" : "grid place-items-center px-5"}>
        <p className="display m-0 max-w-[22ch] text-[clamp(34px,5.4vw,78px)] leading-[1.12]">
          {words.map(({ w, a }, i) => (
            <span key={i} className={`transition-colors duration-300 ${i < lit ? (a ? "text-sig" : "text-ink") : "text-[#3d3d38]"}`}>
              {w}{i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
