-- Sécurité des chantiers et des photos : une entreprise n'accède jamais aux chantiers ni aux photos d'une autre.
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'jean@atelier-dumont.be', '{}'),
  ('22222222-2222-2222-2222-222222222222', 'marie@toitures.be', '{}');
select set_config('test.ws_jean', (select workspace_id::text from public.workspace_members where user_id = '11111111-1111-1111-1111-111111111111'), true);
select set_config('test.ws_marie', (select workspace_id::text from public.workspace_members where user_id = '22222222-2222-2222-2222-222222222222'), true);

insert into public.projects (workspace_id, title) values (current_setting('test.ws_marie')::uuid, 'Toiture Marie');
insert into storage.objects (bucket_id, name) values ('medias', current_setting('test.ws_marie') || '/p1/avant.webp');

select is(public.media_workspace(current_setting('test.ws_jean') || '/x/y.webp'), current_setting('test.ws_jean')::uuid, 'espace lu dans le chemin');
select is(public.media_workspace('../etc/passwd'), null, 'chemin invalide : aucun espace');

-- Jean connecté
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111"}', true);

select lives_ok(
  format($$insert into public.projects (workspace_id, title, hook, pairs) values (%L, 'Salle de bain Waterloo', 'Regardez', '[{"room": "SDB"}]')$$, current_setting('test.ws_jean')),
  'Jean crée un chantier dans son espace');
select is((select count(*)::int from public.projects), 1, 'Jean ne voit que ses chantiers');
select is((select created_by from public.projects), '11111111-1111-1111-1111-111111111111'::uuid, 'auteur enregistré automatiquement');
select throws_ok(
  format($$insert into public.projects (workspace_id, title) values (%L, 'intrus')$$, current_setting('test.ws_marie')),
  '42501', null, 'Jean ne crée rien chez Marie');
select throws_ok(
  format($$insert into public.projects (workspace_id, created_by) values (%L, %L)$$, current_setting('test.ws_jean'), '22222222-2222-2222-2222-222222222222'),
  '42501', null, 'auteur impossible à usurper');
select throws_ok($$update public.projects set pairs = '[{},{},{},{}]'$$, '23514', null, 'au plus 3 pièces');
update public.projects set title = 'piraté' where title = 'Toiture Marie';
delete from public.projects where title = 'Toiture Marie';

select lives_ok(
  format($$insert into storage.objects (bucket_id, name) values ('medias', %L)$$, current_setting('test.ws_jean') || '/p2/apres.webp'),
  'Jean envoie une photo dans son dossier');
select throws_ok(
  format($$insert into storage.objects (bucket_id, name) values ('medias', %L)$$, current_setting('test.ws_marie') || '/p2/intrus.webp'),
  '42501', null, 'Jean ne dépose rien dans le dossier de Marie');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('medias', 'sans-espace/photo.webp')$$,
  '42501', null, 'fichier hors dossier d''espace refusé');
select is((select count(*)::int from storage.objects), 1, 'Jean ne voit que ses photos');
delete from storage.objects where name like current_setting('test.ws_marie') || '/%';

reset role;
set local role anon;
select is((select count(*)::int from storage.objects), 0, 'un visiteur anonyme ne voit aucune photo');

reset role;
select is((select title from public.projects where workspace_id = current_setting('test.ws_marie')::uuid), 'Toiture Marie', 'le chantier de Marie est intact');
select is((select count(*)::int from storage.objects where name like current_setting('test.ws_marie') || '/%'), 1, 'la photo de Marie est intacte');
select is((select public from storage.buckets where id = 'medias'), false, 'le bucket des photos est privé');

select * from finish();
rollback;
