-- Comptes, espaces de travail et kit de marque.
-- Règle de base : un utilisateur ne voit et ne modifie que les espaces dont il est membre.
-- L'offre (plan) ne change que côté serveur (webhook Stripe, rôle service_role), jamais depuis le navigateur.

create type public.plan_id as enum ('gratuit', 'pro', 'equipe');

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  plan public.plan_id not null default 'gratuit',
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index workspace_members_user_idx on public.workspace_members (user_id);

create table public.brand_kits (
  workspace_id uuid primary key references public.workspaces (id) on delete cascade,
  company_name text not null default '' check (char_length(company_name) <= 80),
  phone text not null default '' check (char_length(phone) <= 40),
  cta text not null default 'Devis gratuit' check (char_length(cta) <= 60),
  site text not null default '' check (char_length(site) <= 80),
  color text not null default '#FFC400' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  style text not null default 'chantier' check (style in ('chantier', 'net', 'elegant')),
  transition text not null default 'volet' check (transition in ('volet', 'glisse', 'fondu', 'flash')),
  format text not null default '916' check (format in ('916', '45')),
  pace numeric(3, 2) not null default 1 check (pace in (0.8, 1, 1.25)),
  watermark boolean not null default true,
  logo_path text,
  updated_at timestamptz not null default now()
);

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger brand_kits_touch before update on public.brand_kits
  for each row execute function public.touch_updated_at();

-- Appartenance, en security definer pour éviter la récursion des règles RLS.
create function public.is_member(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid())
  );
$$;

create function public.is_owner(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid()) and m.role = 'owner'
  );
$$;

revoke all on function public.is_member(uuid), public.is_owner(uuid) from public, anon;
grant execute on function public.is_member(uuid), public.is_owner(uuid) to authenticated;

-- Premier passage : chaque nouvel utilisateur reçoit son espace, dont il est propriétaire, et un kit de marque vide.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  ws_id uuid;
  ws_name text := left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1), 'Mon entreprise'), 80);
begin
  insert into public.workspaces (name) values (ws_name) returning id into ws_id;
  insert into public.workspace_members (workspace_id, user_id, role) values (ws_id, new.id, 'owner');
  insert into public.brand_kits (workspace_id) values (ws_id);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Droits : rien pour les visiteurs anonymes, le strict nécessaire pour les comptes.
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.brand_kits enable row level security;

revoke all on public.workspaces, public.workspace_members, public.brand_kits from anon, authenticated;
grant select on public.workspaces, public.workspace_members, public.brand_kits to authenticated;
grant update (name) on public.workspaces to authenticated;
grant update (company_name, phone, cta, site, color, style, transition, format, pace, watermark, logo_path)
  on public.brand_kits to authenticated;

create policy "membres lisent leur espace" on public.workspaces
  for select to authenticated using (public.is_member(id));
create policy "propriétaire renomme son espace" on public.workspaces
  for update to authenticated using (public.is_owner(id)) with check (public.is_owner(id));

create policy "membres voient les membres" on public.workspace_members
  for select to authenticated using (public.is_member(workspace_id));

create policy "membres lisent le kit" on public.brand_kits
  for select to authenticated using (public.is_member(workspace_id));
create policy "membres modifient le kit" on public.brand_kits
  for update to authenticated using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
