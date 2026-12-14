import { Fragment } from "react";

/** Titre animé lettre par lettre ; le texte complet reste lisible par les lecteurs d'écran. */
export function SplitTitle({ id, lines, className }: { id?: string; lines: { text: string; accent?: boolean }[]; className?: string }) {
  let i = 0;
  const label = lines.map((l) => l.text).join(" ");
  return (
    <h1 id={id} className={className} aria-label={label}>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className={`block ${line.accent ? "text-sig" : ""}`}>
          {line.text.split(" ").map((word, wi) => (
            <Fragment key={wi}>
              {wi > 0 && " "}
              <span className="inline-block whitespace-nowrap">
                {[...word].map((ch, ci) => (
                  <span key={ci} className="split-letter" style={{ ["--i" as string]: i++ }}>{ch}</span>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      ))}
    </h1>
  );
}
