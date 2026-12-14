"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

/** Comparateur avant/après : glisser à la souris ou au doigt, flèches au clavier. */
export function BeforeAfterSlider({ before, after }: { before: string; after: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [nudge, setNudge] = useState(false);
  const touched = useRef(false);

  const fromX = useCallback((clientX: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  // petit aller-retour la première fois que le comparateur est visible
  useEffect(() => {
    const el = boxRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || touched.current) return;
      io.disconnect();
      setNudge(true);
      timers.push(window.setTimeout(() => !touched.current && setPos(22), 300));
      timers.push(window.setTimeout(() => !touched.current && setPos(78), 1100));
      timers.push(window.setTimeout(() => { if (!touched.current) setPos(50); }, 1900));
      timers.push(window.setTimeout(() => setNudge(false), 2600));
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    setNudge(false);
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    fromX(e.clientX);
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step: Record<string, number> = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 };
    touched.current = true;
    if (e.key in step) setPos((p) => Math.min(100, Math.max(0, p + step[e.key]!)));
    else if (e.key === "Home") setPos(0);
    else if (e.key === "End") setPos(100);
    else return;
    e.preventDefault();
  };

  const anim = nudge ? "transition-all duration-700 ease-out" : "";
  return (
    <div
      ref={boxRef}
      className="relative mx-auto aspect-[3/4] w-full max-w-[520px] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded border border-line bg-black"
      onPointerDown={onPointerDown}
      onPointerMove={(e) => dragging && fromX(e.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <Image src={after} alt="Après les travaux" fill sizes="(max-width: 820px) 100vw, 520px" className="pointer-events-none object-cover" />
      <div className={`absolute inset-0 ${anim}`} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt="Avant les travaux" fill sizes="(max-width: 820px) 100vw, 520px" className="pointer-events-none object-cover" />
      </div>
      <div className={`absolute inset-y-0 -ml-[3px] w-1.5 bg-noir shadow-[0_0_0_2px_var(--color-sig)] ${anim}`} style={{ left: `${pos}%` }} />
      <button
        type="button"
        role="slider"
        aria-label="Comparer avant et après"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)} % avant`}
        onKeyDown={onKey}
        className={`absolute top-1/2 -ml-8 -mt-8 grid size-16 place-items-center rounded border-4 border-noir bg-sig ${anim}`}
        style={{ left: `${pos}%` }}
      >
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#141414" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
      </button>
      <span className="display absolute left-3.5 top-3.5 rounded bg-white px-2.5 py-1 text-xl text-noir">Avant</span>
      <span className="display absolute right-3.5 top-3.5 rounded bg-sig px-2.5 py-1 text-xl text-noir">Après</span>
    </div>
  );
}
