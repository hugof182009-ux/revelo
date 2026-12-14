import "server-only";
import type { BrandKitRow, MemberRole, PlanId } from "./supabase/database.types";
import { authEnabled } from "./supabase/config";
import { getServerSupabase } from "./supabase/server";

export interface Account {
  userId: string;
  email: string;
  role: MemberRole;
  workspace: {
    id: string; name: string; plan: PlanId;
    subscription_status: string | null; current_period_end: string | null; cancel_at_period_end: boolean;
  };
  brandKit: BrandKitRow | null;
}

/** Compte connecté et son espace de travail, ou null si personne n'est connecté. */
export async function getAccount(): Promise<Account | null> {
  if (!authEnabled) return null;
  try {
    return await loadAccount();
  } catch {
    // Supabase injoignable : on continue sans compte plutôt que de casser la page.
    return null;
  }
}

async function loadAccount(): Promise<Account | null> {
  const supabase = await getServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) return null;

  const { data: member } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", userId)
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (!member) return null;

  const [{ data: workspace }, { data: brandKit }] = await Promise.all([
    supabase.from("workspaces")
      .select("id, name, plan, subscription_status, current_period_end, cancel_at_period_end")
      .eq("id", member.workspace_id).single(),
    supabase.from("brand_kits").select("*").eq("workspace_id", member.workspace_id).maybeSingle(),
  ]);
  if (!workspace) return null;

  return { userId, email: String(claims.claims.email ?? ""), role: member.role, workspace, brandKit };
}
