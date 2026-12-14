import type { SVGProps } from "react";

const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const IconCheck = (p: SVGProps<SVGSVGElement>) => (<svg {...base} strokeWidth={2.6} {...p}><path d="M4 12l5 5L20 6" /></svg>);
export const IconCross = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconCamera = (p: SVGProps<SVGSVGElement>) => (<svg {...base} strokeWidth={1.8} {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>);
export const IconCard = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M4 4l16 16" /></svg>);
export const IconPhone = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></svg>);
export const IconTimer = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l3 2M9 2h6" /></svg>);
export const IconArrow = (p: SVGProps<SVGSVGElement>) => (<svg {...base} strokeWidth={2.4} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconShield = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>);
export const IconChevron = (p: SVGProps<SVGSVGElement>) => (<svg {...base} viewBox="0 0 16 16" {...p}><path d="M4 6.5L8 10.5L12 6.5" /></svg>);
export const IconMenu = (p: SVGProps<SVGSVGElement>) => (<svg {...base} strokeWidth={2.2} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconPause = (p: SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>);
export const IconPlay = (p: SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M7 5l12 7-12 7z" /></svg>);

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden>
      <rect width="120" height="120" rx="12" fill="#FFC400" />
      <path d="M12 0H60V120H12A12 12 0 0 1 0 108V12A12 12 0 0 1 12 0Z" fill="#2A2A28" />
      <rect x="56" y="0" width="8" height="120" fill="#141414" />
      <g fill="#FFC400">
        <rect x="40" y="14" width="16" height="6" /><rect x="48" y="32" width="8" height="6" /><rect x="40" y="50" width="16" height="6" />
        <rect x="48" y="68" width="8" height="6" /><rect x="40" y="86" width="16" height="6" /><rect x="48" y="104" width="8" height="6" />
      </g>
    </svg>
  );
}
