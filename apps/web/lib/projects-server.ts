import "server-only";
import type { Account } from "./account";
import { MEDIA_BUCKET, parseStoredPairs, projectFiles, type LoadedProject } from "./projects";
import { getServerSupabase } from "./supabase/server";

const URL_TTL = 60 * 60; // liens valables une heure
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Liens signés temporaires pour des fichiers du bucket privé. */
async function signUrls(paths: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(paths)];
  if (!unique.length) return new Map();
  const supabase = await getServerSupabase();
  const { data } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrls(unique, URL_TTL);
  return new Map((data ?? []).flatMap((d) => (d.signedUrl && d.path ? [[d.path, d.signedUrl] as const] : [])));
}

export async function getLogoUrl(account: Account): Promise<string | null> {
  const path = account.brandKit?.logo_path;
  if (!path) return null;
  return (await signUrls([path])).get(path) ?? null;
}

/** Chantier à ouvrir dans le studio, ou null s'il n'existe pas ou n'appartient pas au compte. */
export async function getStudioProject(account: Account, id: string | undefined): Promise<LoadedProject | null> {
  if (!id || !UUID.test(id)) return null;
  const supabase = await getServerSupabase();
  const { data } = await supabase.from("projects").select("id, workspace_id, title, hook, pairs").eq("id", id).maybeSingle();
  if (!data || data.workspace_id !== account.workspace.id) return null;

  const pairs = parseStoredPairs(data.pairs, account.workspace.id);
  const urls = await signUrls(projectFiles(pairs));
  const photo = (path: string | null) => (path && urls.has(path) ? { path, url: urls.get(path)! } : null);
  return {
    id: data.id, title: data.title, hook: data.hook,
    pairs: pairs.map((p) => ({ room: p.room, details: p.details, before: photo(p.before), after: photo(p.after) })),
  };
}

export interface ProjectSummary {
  id: string;
  title: string;
  updatedAt: string;
  rooms: number;
  thumbUrl: string | null;
}

export async function listProjects(account: Account): Promise<ProjectSummary[]> {
  const supabase = await getServerSupabase();
  const { data } = await supabase
    .from("projects")
    .select("id, title, pairs, updated_at")
    .eq("workspace_id", account.workspace.id)
    .order("updated_at", { ascending: false })
    .limit(60);
  const rows = (data ?? []).map((r) => ({ ...r, parsed: parseStoredPairs(r.pairs, account.workspace.id) }));
  const thumbs = rows.map((r) => r.parsed[0]?.after ?? r.parsed[0]?.before ?? null);
  const urls = await signUrls(thumbs.filter((t): t is string => Boolean(t)));
  return rows.map((r, i) => ({
    id: r.id,
    title: r.title || "Chantier sans titre",
    updatedAt: r.updated_at,
    rooms: r.parsed.length,
    thumbUrl: thumbs[i] ? urls.get(thumbs[i]!) ?? null : null,
  }));
}

/** Supprime le chantier et toutes les photos de son dossier. */
export async function deleteProject(account: Account, id: string): Promise<boolean> {
  if (!UUID.test(id)) return false;
  const supabase = await getServerSupabase();
  const folder = `${account.workspace.id}/${id}`;
  const { data: files } = await supabase.storage.from(MEDIA_BUCKET).list(folder, { limit: 100 });
  if (files?.length) await supabase.storage.from(MEDIA_BUCKET).remove(files.map((f) => `${folder}/${f.name}`));
  const { error, count } = await supabase.from("projects").delete({ count: "exact" }).eq("id", id).eq("workspace_id", account.workspace.id);
  return !error && count === 1;
}
