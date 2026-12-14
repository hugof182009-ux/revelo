export type SegmentKind = "intro" | "before" | "transition" | "after" | "detail" | "split" | "end";

export interface Segment {
  kind: SegmentKind;
  /** index de la pièce concernée (0 pour l'intro, la comparaison et la fin) */
  pair: number;
  /** index du détail, pour les segments « detail » */
  detail?: number;
  start: number;
  duration: number;
}

export interface Timeline {
  segments: Segment[];
  total: number;
}

/** Durées de base en secondes, multipliées par le rythme choisi. */
export const BASE_DURATIONS = {
  intro: 1.8,
  before: 1.5,
  transition: 1.1,
  after: 1.6,
  detail: 2.1,
  split: 2.4,
  end: 3,
} as const satisfies Record<SegmentKind, number>;

export function buildTimeline(pairs: ReadonlyArray<{ details: ReadonlyArray<unknown> }>, pace: number): Timeline {
  if (pairs.length === 0) throw new Error("Il faut au moins une pièce");
  if (!(pace > 0)) throw new Error("Le rythme doit être positif");
  const out: Omit<Segment, "start">[] = [];
  const add = (kind: SegmentKind, pair: number, detail?: number) =>
    out.push({ kind, pair, detail, duration: BASE_DURATIONS[kind] * pace });

  add("intro", 0);
  pairs.forEach((p, i) => {
    add("before", i);
    add("transition", i);
    add("after", i);
    p.details.forEach((_, j) => add("detail", i, j));
  });
  add("split", 0);
  add("end", 0);

  let t = 0;
  const segments = out.map((s) => {
    const seg = { ...s, start: t };
    t += s.duration;
    return seg;
  });
  return { segments, total: t };
}

/** Segment affiché au temps t, et l'avancement (0 à 1) dans ce segment. */
export function segmentAt(tl: Timeline, t: number): { segment: Segment; progress: number } {
  const last = tl.segments[tl.segments.length - 1]!;
  const segment = tl.segments.find((s) => t < s.start + s.duration) ?? last;
  const progress = Math.min(1, Math.max(0, (t - segment.start) / segment.duration));
  return { segment, progress };
}
