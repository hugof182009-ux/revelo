import { describe, expect, it } from "vitest";
import { BASE_DURATIONS, buildTimeline, segmentAt } from "./timeline";

describe("buildTimeline", () => {
  it("enchaîne intro, pièce, détails, comparaison et fin", () => {
    const tl = buildTimeline([{ details: [1, 2] }], 1);
    expect(tl.segments.map((s) => s.kind)).toEqual([
      "intro", "before", "transition", "after", "detail", "detail", "split", "end",
    ]);
    expect(tl.segments.filter((s) => s.kind === "detail").map((s) => s.detail)).toEqual([0, 1]);
  });

  it("la durée totale est la somme des segments", () => {
    const tl = buildTimeline([{ details: [1, 2, 3] }], 1);
    const expected =
      BASE_DURATIONS.intro + BASE_DURATIONS.before + BASE_DURATIONS.transition + BASE_DURATIONS.after +
      3 * BASE_DURATIONS.detail + BASE_DURATIONS.split + BASE_DURATIONS.end;
    expect(tl.total).toBeCloseTo(expected, 6);
    expect(tl.total).toBeCloseTo(17.7, 6);
  });

  it("le rythme multiplie toutes les durées", () => {
    const normal = buildTimeline([{ details: [] }], 1).total;
    expect(buildTimeline([{ details: [] }], 0.8).total).toBeCloseTo(normal * 0.8, 6);
    expect(buildTimeline([{ details: [] }], 1.25).total).toBeCloseTo(normal * 1.25, 6);
  });

  it("plusieurs pièces : chaque pièce a son avant, sa transition et son après", () => {
    const tl = buildTimeline([{ details: [] }, { details: [1] }, { details: [] }], 1);
    expect(tl.segments.filter((s) => s.kind === "before").map((s) => s.pair)).toEqual([0, 1, 2]);
  });

  it("refuse une vidéo sans pièce ou un rythme nul", () => {
    expect(() => buildTimeline([], 1)).toThrow();
    expect(() => buildTimeline([{ details: [] }], 0)).toThrow();
  });
});

describe("segmentAt", () => {
  const tl = buildTimeline([{ details: [1] }], 1);
  it("début, milieu et fin", () => {
    expect(segmentAt(tl, 0)).toEqual({ segment: tl.segments[0], progress: 0 });
    expect(segmentAt(tl, BASE_DURATIONS.intro / 2).progress).toBeCloseTo(0.5, 6);
    expect(segmentAt(tl, tl.total + 5).segment.kind).toBe("end");
    expect(segmentAt(tl, tl.total + 5).progress).toBe(1);
  });
});
