import type { DetailPoint, RenderPair } from "@/lib/render/types";

export const MAX_PAIRS = 3;
export const MAX_DETAILS = 3;

/** Une pièce telle qu'on l'édite dans le studio. */
export interface EditPair {
  id: number;
  before: HTMLImageElement | null;
  after: HTMLImageElement | null;
  room: string;
  details: DetailPoint[];
}

export interface Samples { before: HTMLImageElement; after: HTMLImageElement }

/**
 * Pièces envoyées au rendu : celles qui ont leurs deux photos,
 * sinon la première pièce complétée par les photos d'exemple.
 */
export function pairsForRender(pairs: EditPair[], samples: Samples): RenderPair[] {
  const complete = pairs.filter((p) => p.before && p.after);
  if (complete.length) return complete.map((p) => ({ before: p.before!, after: p.after!, room: p.room, details: p.details }));
  const first = pairs[0];
  return [{
    before: first?.before ?? samples.before,
    after: first?.after ?? samples.after,
    room: first?.room ?? "",
    details: first?.details ?? [],
  }];
}

export function usesSamples(pairs: EditPair[]): boolean {
  return !pairs.some((p) => p.before || p.after);
}
