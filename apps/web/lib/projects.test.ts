import { describe, expect, it } from "vitest";
import { isWorkspacePath, mediaPath, parseStoredPairs, projectFiles } from "./projects";

const WS = "0f9a4b1c-2d3e-4f50-8a6b-7c8d9e0f1a2b";
const OTHER = "11111111-1111-1111-1111-111111111111";

describe("mediaPath", () => {
  it("range la photo dans le dossier de l'espace", () => {
    expect(mediaPath(WS, "chantier-1", "abc-123", "webp")).toBe(`${WS}/chantier-1/abc-123.webp`);
  });
  it("refuse un espace ou un nom piégé", () => {
    expect(() => mediaPath("pas-un-id", "x", "y", "webp")).toThrow();
    expect(() => mediaPath(WS, "../autre", "y", "webp")).toThrow();
    expect(() => mediaPath(WS, "x", "a/b", "webp")).toThrow();
  });
});

describe("isWorkspacePath", () => {
  it("accepte seulement le dossier de l'espace", () => {
    expect(isWorkspacePath(`${WS}/p/a.webp`, WS)).toBe(true);
    expect(isWorkspacePath(`${OTHER}/p/a.webp`, WS)).toBe(false);
    expect(isWorkspacePath(`${WS}/../${OTHER}/a.webp`, WS)).toBe(false);
    expect(isWorkspacePath(42, WS)).toBe(false);
  });
});

describe("parseStoredPairs", () => {
  it("relit un chantier enregistré", () => {
    const pairs = parseStoredPairs([{ room: "Salle de bain", before: `${WS}/p/a.webp`, after: `${WS}/p/b.webp`, details: [{ u: 0.4, v: 0.3, label: "Douche" }] }], WS);
    expect(pairs).toEqual([{ room: "Salle de bain", before: `${WS}/p/a.webp`, after: `${WS}/p/b.webp`, details: [{ u: 0.4, v: 0.3, label: "Douche" }] }]);
  });

  it("écarte les photos d'un autre espace et les données abîmées", () => {
    const pairs = parseStoredPairs([
      { room: 12, before: `${OTHER}/p/a.webp`, after: null, details: [{ u: 2, v: -1, label: "Bord" }, { u: "x" }, null] },
      "n'importe quoi",
    ], WS);
    expect(pairs).toEqual([{ room: "", before: null, after: null, details: [{ u: 1, v: 0, label: "Bord" }] }]);
  });

  it("garde au plus 3 pièces et 3 détails", () => {
    const d = { u: 0.5, v: 0.5, label: "d" };
    const many = Array.from({ length: 5 }, () => ({ room: "r", details: [d, d, d, d, d] }));
    const pairs = parseStoredPairs(many, WS);
    expect(pairs).toHaveLength(3);
    expect(pairs[0]!.details).toHaveLength(3);
  });

  it("renvoie une liste vide pour une valeur inattendue", () => {
    expect(parseStoredPairs(null, WS)).toEqual([]);
    expect(parseStoredPairs({}, WS)).toEqual([]);
  });
});

describe("projectFiles", () => {
  it("liste les photos à supprimer avec le chantier", () => {
    expect(projectFiles([{ room: "", before: "a", after: null, details: [] }, { room: "", before: "b", after: "c", details: [] }])).toEqual(["a", "b", "c"]);
  });
});
