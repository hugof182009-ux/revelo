import { describe, expect, it } from "vitest";
import { pairsForRender, usesSamples, type EditPair } from "./model";

const img = (name: string) => ({ src: name }) as unknown as HTMLImageElement;
const samples = { before: img("ex-avant"), after: img("ex-apres") };
const pair = (p: Partial<EditPair>): EditPair => ({ id: 1, before: null, after: null, beforePath: null, afterPath: null, room: "", details: [], ...p });

describe("pairsForRender", () => {
  it("utilise les photos d'exemple quand aucune photo n'est ajoutée", () => {
    const out = pairsForRender([pair({ room: "Cuisine" })], samples);
    expect(out).toHaveLength(1);
    expect(out[0]!.before).toBe(samples.before);
    expect(out[0]!.after).toBe(samples.after);
    expect(out[0]!.room).toBe("Cuisine");
  });

  it("complète une pièce à moitié remplie avec l'exemple", () => {
    const mine = img("mon-avant");
    const out = pairsForRender([pair({ before: mine })], samples);
    expect(out[0]!.before).toBe(mine);
    expect(out[0]!.after).toBe(samples.after);
  });

  it("ne garde que les pièces complètes dès qu'il y en a une", () => {
    const full = pair({ id: 2, before: img("a"), after: img("b") });
    const out = pairsForRender([pair({ before: img("x") }), full], samples);
    expect(out).toHaveLength(1);
    expect(out[0]!.after).toBe(full.after);
  });
});

describe("usesSamples", () => {
  it("vrai tant qu'aucune photo n'est ajoutée", () => {
    expect(usesSamples([pair({})])).toBe(true);
    expect(usesSamples([pair({ after: img("a") })])).toBe(false);
  });
});
