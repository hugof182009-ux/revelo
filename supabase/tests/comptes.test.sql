-- Sécurité des comptes : chaque entreprise ne voit et ne modifie que ses propres données.
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'jean@atelier-dumont.be', '{"full_name": "Atelier Dumont"}'),
  ('22222222-2222-2222-2222-222222222222', 'marie@toitures.be', '{}');

select set_config('test.ws_jean', (select workspace_id::text from public.workspace_members where user_id = '11111111-1111-1111-1111-111111111111'), true);
select set_config('test.ws_marie', (select workspace_id::text from public.workspace_members where user_id = '22222222-2222-2222-2222-222222222222'), true);

-- Création automatique à l'inscription
select is((select count(*)::int from public.workspaces), 2, 'un espace par nouvel utilisateur');
select is((select name from public.workspaces where id = current_setting('test.ws_jean')::uuid), 'Atelier Dumont', 'nom repris du profil');
select is((select name from public.workspaces where id = current_setting('test.ws_marie')::uuid), 'marie', 'sinon nom tiré de l''e-mail');
select is((select plan::text from public.workspaces where id = current_setting('test.ws_jean')::uuid), 'gratuit', 'offre gratuite au départ');
select is((select role from public.workspace_members where user_id = '11111111-1111-1111-1111-111111111111'), 'owner', 'le créateur est propriétaire');
select is((select count(*)::int from public.brand_kits), 2, 'un kit de marque par espace');

-- Jean connecté
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

select is((select count(*)::int from public.workspaces), 1, 'Jean ne voit que son espace');
select is((select count(*)::int from public.brand_kits), 1, 'Jean ne voit que son kit');
select is((select count(*)::int from public.workspace_members), 1, 'Jean ne voit que ses membres');

update public.brand_kits set phone = '0470 11 22 33', color = '#1D4ED8';
update public.brand_kits set phone = 'piraté' where workspace_id = current_setting('test.ws_marie')::uuid;
select throws_ok($$update public.workspaces set plan = 'pro'$$, '42501', null, 'Jean ne peut pas se passer en Pro');
select throws_ok(
  format('insert into public.workspace_members (workspace_id, user_id, role) values (%L, %L, %L)',
    current_setting('test.ws_marie'), '11111111-1111-1111-1111-111111111111', 'owner'),
  '42501', null, 'Jean ne peut pas s''ajouter à l''espace de Marie');
select throws_ok($$update public.brand_kits set color = 'rouge'$$, '23514', null, 'couleur invalide refusée');
select throws_ok($$delete from public.workspaces$$, '42501', null, 'Jean ne peut pas supprimer d''espace');

select throws_ok($$select public.handle_new_user()$$, '42501', null, 'la fonction d''inscription n''est pas appelable par l''API');

-- Visiteur anonyme
reset role;
set local role anon;
select throws_ok($$select * from public.brand_kits$$, '42501', null, 'un visiteur anonyme ne lit rien');

-- Vérifications finales, avec les droits complets
reset role;
select is((select phone from public.brand_kits where workspace_id = current_setting('test.ws_jean')::uuid), '0470 11 22 33', 'Jean a modifié son kit');
select is((select phone from public.brand_kits where workspace_id = current_setting('test.ws_marie')::uuid), '', 'le kit de Marie est intact');
select is((select plan::text from public.workspaces where id = current_setting('test.ws_jean')::uuid), 'gratuit', 'l''offre de Jean n''a pas changé');

select * from finish();
rollback;
