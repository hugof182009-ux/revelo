-- Chantiers (projets vidéo) et photos stockées dans un bucket privé.
-- Les photos sont rangées par espace : medias/<workspace_id>/<...>. Seuls les membres de l'espace y accèdent.

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  title text not null default '' check (char_length(title) <= 120),
  hook text not null default '' check (char_length(hook) <= 120),
  -- [{ room, before, after, details: [{ u, v, label }] }], au plus 3 pièces ; la forme fine est validée par l'application.
  pairs jsonb not null default '[]' check (jsonb_typeof(pairs) = 'array' and jsonb_array_length(pairs) <= 3),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_workspace_idx on public.projects (workspace_id, updated_at desc);

create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

alter table public.projects enable row level security;
revoke all on public.projects from anon, authenticated;
grant select, delete on public.projects to authenticated;
grant insert (workspace_id, title, hook, pairs) on public.projects to authenticated;
grant update (title, hook, pairs) on public.projects to authenticated;

create policy "membres lisent les chantiers" on public.projects
  for select to authenticated using (public.is_member(workspace_id));
create policy "membres créent des chantiers" on public.projects
  for insert to authenticated with check (public.is_member(workspace_id));
create policy "membres modifient les chantiers" on public.projects
  for update to authenticated using (public.is_member(workspace_id)) with check (public.is_member(workspace_id));
create policy "membres suppriment les chantiers" on public.projects
  for delete to authenticated using (public.is_member(workspace_id));

-- Espace propriétaire d'un fichier : premier dossier du chemin, s'il s'agit d'un identifiant valide.
create function public.media_workspace(object_name text) returns uuid
language sql immutable set search_path = '' as $$
  select case
    when split_part(object_name, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(object_name, '/', 1)::uuid
  end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medias', 'medias', false, 10485760, array['image/jpeg', 'image/png', 'image/webp']);

create policy "membres lisent les médias" on storage.objects
  for select to authenticated using (bucket_id = 'medias' and public.is_member(public.media_workspace(name)));
create policy "membres envoient des médias" on storage.objects
  for insert to authenticated with check (bucket_id = 'medias' and public.is_member(public.media_workspace(name)));
create policy "membres remplacent les médias" on storage.objects
  for update to authenticated using (bucket_id = 'medias' and public.is_member(public.media_workspace(name)))
  with check (bucket_id = 'medias' and public.is_member(public.media_workspace(name)));
create policy "membres suppriment les médias" on storage.objects
  for delete to authenticated using (bucket_id = 'medias' and public.is_member(public.media_workspace(name)));
