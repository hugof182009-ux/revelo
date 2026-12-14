-- Vidéos créées et limites d'offre. La vidéo est fabriquée dans le navigateur ;
-- la base décide si elle est permise et la compte. Limites alignées sur apps/web/lib/plans.ts.

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  format text not null check (format in ('916', '45')),
  duration_s numeric(5, 1) not null check (duration_s > 0 and duration_s < 300),
  watermark boolean not null,
  created_at timestamptz not null default now()
);
create index videos_workspace_month_idx on public.videos (workspace_id, created_at desc);

alter table public.videos enable row level security;
revoke all on public.videos from anon, authenticated;
grant select on public.videos to authenticated;
create policy "membres voient les vidéos" on public.videos
  for select to authenticated using (public.is_member(workspace_id));

-- Vidéos par mois selon l'offre ; null = illimité.
create function public.plan_video_limit(p public.plan_id) returns integer
language sql immutable set search_path = '' as $$
  select case p when 'gratuit' then 3 else null end;
$$;

-- Début du mois en cours, heure de Bruxelles.
create function public.month_start() returns timestamptz
language sql stable set search_path = '' as $$
  select date_trunc('month', now() at time zone 'Europe/Brussels') at time zone 'Europe/Brussels';
$$;

-- Quota du mois, sans rien enregistrer.
create function public.video_quota(ws uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  ws_plan public.plan_id;
  used integer;
  lim integer;
begin
  if not public.is_member(ws) then
    raise exception 'acces_refuse' using errcode = '42501';
  end if;
  select plan into ws_plan from public.workspaces where id = ws;
  select count(*) into used from public.videos where workspace_id = ws and created_at >= public.month_start();
  lim := public.plan_video_limit(ws_plan);
  return jsonb_build_object('plan', ws_plan, 'used', used, 'limit', lim,
    'remaining', case when lim is null then null else greatest(lim - used, 0) end);
end $$;

-- Réserve une vidéo : vérifie la limite puis l'enregistre, en une seule opération.
-- Le filigrane est imposé par l'offre, quoi que demande le navigateur.
create function public.record_video(ws uuid, project uuid, video_format text, duration numeric, wants_watermark boolean)
returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare
  ws_plan public.plan_id;
  used integer;
  lim integer;
  forced_watermark boolean;
begin
  if not public.is_member(ws) then
    raise exception 'acces_refuse' using errcode = '42501';
  end if;
  -- Verrou sur l'espace : deux vidéos lancées en même temps ne dépassent pas la limite.
  select plan into ws_plan from public.workspaces where id = ws for update;
  if video_format not in ('916', '45') then
    raise exception 'format_invalide' using errcode = '22023';
  end if;
  if ws_plan = 'gratuit' and video_format <> '916' then
    raise exception 'format_reserve_pro' using errcode = 'P0001';
  end if;
  if project is not null and not exists (select 1 from public.projects where id = project and workspace_id = ws) then
    raise exception 'chantier_inconnu' using errcode = '22023';
  end if;

  select count(*) into used from public.videos where workspace_id = ws and created_at >= public.month_start();
  lim := public.plan_video_limit(ws_plan);
  if lim is not null and used >= lim then
    raise exception 'limite_atteinte' using errcode = 'P0001';
  end if;

  forced_watermark := ws_plan = 'gratuit' or wants_watermark;
  insert into public.videos (workspace_id, project_id, created_by, format, duration_s, watermark)
  values (ws, project, auth.uid(), video_format, round(duration, 1), forced_watermark);

  return jsonb_build_object('plan', ws_plan, 'watermark', forced_watermark,
    'remaining', case when lim is null then null else lim - used - 1 end);
end $$;

revoke all on function public.video_quota(uuid), public.record_video(uuid, uuid, text, numeric, boolean) from public, anon;
grant execute on function public.video_quota(uuid), public.record_video(uuid, uuid, text, numeric, boolean) to authenticated;
