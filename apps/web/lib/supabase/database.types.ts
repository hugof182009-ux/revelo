/**
 * Types de la base, alignés sur supabase/migrations.
 * À régénérer avec `supabase gen types typescript` une fois le projet relié.
 */
export type PlanId = "gratuit" | "pro" | "equipe";
export type MemberRole = "owner" | "member";

export type BrandKitRow = {
  workspace_id: string;
  company_name: string;
  phone: string;
  cta: string;
  site: string;
  color: string;
  style: "chantier" | "net" | "elegant";
  transition: "volet" | "glisse" | "fondu" | "flash";
  format: "916" | "45";
  pace: number;
  watermark: boolean;
  logo_path: string | null;
  updated_at: string;
};

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProjectRow = {
  id: string;
  workspace_id: string;
  title: string;
  hook: string;
  pairs: Json;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string; name: string; plan: PlanId; created_at: string;
          stripe_customer_id: string | null; stripe_subscription_id: string | null; subscription_status: string | null;
          current_period_end: string | null; cancel_at_period_end: boolean;
        };
        Insert: { [_ in never]: never };
        /** Les comptes ne changent que « name » ; le reste est écrit par le webhook Stripe (clé secrète). */
        Update: {
          name?: string; plan?: PlanId; stripe_customer_id?: string | null; stripe_subscription_id?: string | null;
          subscription_status?: string | null; current_period_end?: string | null; cancel_at_period_end?: boolean;
        };
        Relationships: [];
      };
      workspace_members: {
        Row: { workspace_id: string; user_id: string; role: MemberRole; created_at: string };
        Insert: { [_ in never]: never };
        Update: { [_ in never]: never };
        Relationships: [];
      };
      projects: {
        Row: ProjectRow;
        Insert: { workspace_id: string; title?: string; hook?: string; pairs?: Json };
        Update: { title?: string; hook?: string; pairs?: Json };
        Relationships: [];
      };
      videos: {
        Row: {
          id: string; workspace_id: string; project_id: string | null; created_by: string | null;
          format: "916" | "45"; duration_s: number; watermark: boolean; created_at: string;
        };
        Insert: { [_ in never]: never };
        Update: { [_ in never]: never };
        Relationships: [];
      };
      brand_kits: {
        Row: BrandKitRow;
        Insert: { [_ in never]: never };
        Update: Partial<Omit<BrandKitRow, "workspace_id" | "updated_at">>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      video_quota: { Args: { ws: string }; Returns: Json };
      record_video: {
        Args: { ws: string; project: string | null; video_format: string; duration: number; wants_watermark: boolean };
        Returns: Json;
      };
    };
    Enums: { plan_id: PlanId };
    CompositeTypes: { [_ in never]: never };
  };
};
