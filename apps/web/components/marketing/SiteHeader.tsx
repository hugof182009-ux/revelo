"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IconMenu, Logo } from "@/components/ui/icons";
import { authEnabled } from "@/lib/supabase/config";

const LINKS = [
  { href: "/#comment", label: "Comment ça marche" },
  { href: "/#exemple", label: "Exemple" },
  { href: "/#tarifs", label: "Tarifs" },
  { href: "/#faq", label: "Questions" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, []);

  return (
    <>
      <div className="hazard" />
      <header className={`sticky top-0 z-30 transition-[background-color,box-shadow] ${scrolled ? "bg-[#0b0b0a]/80 shadow-[0_8px_24px_rgba(0,0,0,.45)] backdrop-blur-md" : "bg-[#0b0b0a]/95"}`}>
        <div className={`mx-auto flex max-w-[1240px] items-center gap-4 px-5 transition-[padding] ${scrolled ? "py-2" : "py-3.5"}`}>
          <Link href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Révélo, accueil">
            <Logo />
            <span className="display text-[28px] leading-none">Révélo</span>
          </Link>
          <button
            type="button"
            className="ml-auto grid size-12 place-items-center rounded border border-line md:hidden"
            aria-expanded={open}
            aria-controls="nav"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <IconMenu width={24} height={24} />
          </button>
          <nav
            id="nav"
            aria-label="Navigation principale"
            className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col items-stretch border-b border-line bg-[#0b0b0a] px-5 pb-5 pt-2 md:static md:ml-auto md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0`}
          >
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded px-3 text-lg font-semibold text-mute hover:text-ink md:text-base">
                {l.label}
              </a>
            ))}
            {authEnabled && (
              <Link href="/compte" onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded px-3 text-lg font-semibold text-mute hover:text-ink md:text-base">
                Mon compte
              </Link>
            )}
            <Link href="/studio" onClick={() => setOpen(false)} className="btn btn-primary btn-sm mt-2 md:ml-2 md:mt-0">
              Créer ma vidéo
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
