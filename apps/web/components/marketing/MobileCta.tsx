"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Barre d'action fixe sur mobile, visible après le premier écran et masquée en bas de page. */
export function MobileCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.8;
      const nearEnd = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 700;
      setVisible(pastHero && !nearEnd);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div aria-hidden={!visible}
      className={`fixed inset-x-3 bottom-3 z-30 transition-transform duration-300 md:hidden ${visible ? "translate-y-0" : "translate-y-[140%]"}`}>
      <Link href="/studio" tabIndex={visible ? 0 : -1} className="btn btn-primary w-full shadow-[0_10px_30px_rgba(0,0,0,.6)]">Créer ma vidéo, gratuit</Link>
    </div>
  );
}
