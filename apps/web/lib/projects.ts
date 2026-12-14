import type { DetailPoint } from "./render/types";

export const MEDIA_BUCKET = "medias";
export const MAX_PAIRS = 3;
export const MAX_DETAILS = 3;

/** Pièce telle qu'enregistrée dans projects.pairs. Les photos sont des chemins du bucket privé. */
export type StoredPair = {
  room: string;
  before: string | null;
  after: string | null;
  details: DetailPoint[];
};

export interface LoadedPhoto { path: string; url: string }

/** Chantier lu côté serveur, avec des liens signés temporaires vers ses photos. */
export interface LoadedProject {
  id: string;
  title: string;
  hook: string;
  pairs: { room: string; details: DetailPoint[]; before: LoadedPhoto | null; after: LoadedPhoto | null }[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** Un chemin n'est accepté que s'il est rangé dans le dossier de l'espace. */
export function isWorkspacePath(path: unknown, workspaceId: string): path is string {
  return typeof path === "string" && path.startsWith(`${workspaceId}/`) && !path.includes("..") && path.length <= 300;
}

/** Chemin d'une nouvelle photo : <espace>/<chantier>/<aléatoire>.<ext>. */
export function mediaPath(workspaceId: string, folder: string, id: string, ext: "webp" | "jpg" | "png"): string {
  if (!UUID.test(workspaceId)) throw new Error("Espace invalide");
  if (!/^[a-z0-9-]{1,60}$/.test(folder) || !/^[a-z0-9-]{1,60}$/.test(id)) throw new Error("Nom de fichier invalide");
  return `${workspaceId}/${folder}/${id}.${ext}`;
}

/**
 * Lecture tolérante de projects.pairs : tout ce qui n'a pas la bonne forme est écarté,
 * et un chemin qui sort du dossier de l'espace est ignoré.
 */
export function parseStoredPairs(raw: unknown, workspaceId: string): StoredPair[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_PAIRS).flatMap((p): StoredPair[] => {
    if (!p || typeof p !== "object") return [];
    const o = p as Record<string, unknown>;
    const details = Array.isArray(o.details) ? o.details : [];
    return [{
      room: text(o.room, 60),
      before: isWorkspacePath(o.before, workspaceId) ? o.before : null,
      after: isWorkspacePath(o.after, workspaceId) ? o.after : null,
      details: details.slice(0, MAX_DETAILS).flatMap((d): DetailPoint[] => {
        if (!d || typeof d !== "object") return [];
        const { u, v, label } = d as Record<string, unknown>;
        if (typeof u !== "number" || typeof v !== "number" || !Number.isFinite(u) || !Number.isFinite(v)) return [];
        return [{ u: clamp01(u), v: clamp01(v), label: text(label, 60) }];
      }),
    }];
  });
}

/** Tous les fichiers référencés par un chantier (pour les supprimer avec lui). */
export function projectFiles(pairs: StoredPair[]): string[] {
  return pairs.flatMap((p) => [p.before, p.after]).filter((x): x is string => Boolean(x));
}
