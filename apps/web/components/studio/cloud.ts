import { encodeImage } from "@/lib/media-client";
import { MEDIA_BUCKET, mediaPath, type LoadedPhoto, type LoadedProject, type StoredPair } from "@/lib/projects";
import { loadImage } from "@/lib/render/sample";
import { getBrowserSupabase } from "@/lib/supabase/client";
import type { EditPair } from "./model";

export type { LoadedProject } from "@/lib/projects";

const loadPhoto = (p: LoadedPhoto | null) => (p ? loadImage(p.url) : Promise.resolve(null));

export async function hydrateProject(project: LoadedProject, newId: () => number): Promise<EditPair[]> {
  return Promise.all(project.pairs.map(async (p) => {
    const [before, after] = await Promise.all([loadPhoto(p.before), loadPhoto(p.after)]);
    return {
      id: newId(), room: p.room, details: p.details,
      before, after, beforePath: before ? p.before!.path : null, afterPath: after ? p.after!.path : null,
    };
  }));
}

async function upload(workspaceId: string, folder: string, img: HTMLImageElement, kind: "photo" | "logo"): Promise<string> {
  const { blob, ext, type } = await encodeImage(img, kind === "logo" ? 600 : 1920, kind);
  const path = mediaPath(workspaceId, folder, crypto.randomUUID(), ext);
  const { error } = await getBrowserSupabase().storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: type, upsert: false });
  if (error) throw error;
  return path;
}

export interface SaveInput {
  workspaceId: string;
  projectId: string | null;
  title: string;
  hook: string;
  pairs: EditPair[];
  /** Fichiers du dernier enregistrement : ceux qui ne servent plus sont supprimés. */
  previousFiles: string[];
}

export interface SaveResult { projectId: string; pairs: EditPair[]; files: string[] }

/** Crée ou met à jour le chantier : envoie les nouvelles photos, enregistre, puis nettoie les anciennes. */
export async function saveProject(input: SaveInput): Promise<SaveResult> {
  const supabase = getBrowserSupabase();
  const title = input.title.trim().slice(0, 120);
  const hook = input.hook.trim().slice(0, 120);

  let projectId = input.projectId;
  if (!projectId) {
    const { data, error } = await supabase.from("projects").insert({ workspace_id: input.workspaceId, title, hook }).select("id").single();
    if (error) throw error;
    projectId = data.id;
  }

  const pairs = await Promise.all(input.pairs.map(async (p) => ({
    ...p,
    beforePath: p.before && !p.beforePath ? await upload(input.workspaceId, projectId!, p.before, "photo") : p.beforePath,
    afterPath: p.after && !p.afterPath ? await upload(input.workspaceId, projectId!, p.after, "photo") : p.afterPath,
  })));

  const stored: StoredPair[] = pairs.map((p) => ({ room: p.room.slice(0, 60), before: p.beforePath, after: p.afterPath, details: p.details }));
  const { error } = await supabase.from("projects").update({ title, hook, pairs: stored }).eq("id", projectId);
  if (error) throw error;

  const files = stored.flatMap((p) => [p.before, p.after]).filter((x): x is string => Boolean(x));
  const orphans = input.previousFiles.filter((f) => !files.includes(f));
  if (orphans.length) await supabase.storage.from(MEDIA_BUCKET).remove(orphans);

  return { projectId, pairs, files };
}

/** Envoie le logo dans le compte et l'enregistre dans le kit de marque. */
export async function saveLogo(workspaceId: string, img: HTMLImageElement, previous: string | null): Promise<string> {
  const path = await upload(workspaceId, "marque", img, "logo");
  const supabase = getBrowserSupabase();
  const { error } = await supabase.from("brand_kits").update({ logo_path: path }).eq("workspace_id", workspaceId);
  if (error) throw error;
  if (previous && previous !== path) await supabase.storage.from(MEDIA_BUCKET).remove([previous]);
  return path;
}
