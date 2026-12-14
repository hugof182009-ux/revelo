"use server";

import { revalidatePath } from "next/cache";
import { getAccount } from "@/lib/account";
import { deleteProject } from "@/lib/projects-server";
import { getServerSupabase } from "@/lib/supabase/server";

export async function renameWorkspace(form: FormData): Promise<void> {
  const account = await getAccount();
  if (!account || account.role !== "owner") return;
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (!name) return;
  const supabase = await getServerSupabase();
  await supabase.from("workspaces").update({ name }).eq("id", account.workspace.id);
  revalidatePath("/compte");
}

export async function removeProject(form: FormData): Promise<void> {
  const account = await getAccount();
  if (!account) return;
  await deleteProject(account, String(form.get("id") ?? ""));
  revalidatePath("/compte");
}
