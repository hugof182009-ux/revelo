-- Seul le serveur (service_role) change l'offre et l'abonnement ; un compte ne peut que les lire.
begin;
create extension if not exists pgtap with schema extensions;
select plan(6);

insert into auth.users (id, email, raw_user_meta_data) values ('11111111-1111-1111-1111-111111111111', 'jean@atelier-dumont.be', '{}');
select set_config('test.ws', (select workspace_id::text from public.workspace_members where user_id = '11111111-1111-1111-1111-111111111111'), true);

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111"}', true);
select is((select subscription_status from public.workspaces), null, 'le compte lit son statut d''abonnement');
select throws_ok($$update public.workspaces set stripe_customer_id = 'cus_pirate'$$, '42501', null, 'le compte ne change pas son client Stripe');
select throws_ok($$update public.workspaces set subscription_status = 'active', plan = 'pro'$$, '42501', null, 'le compte ne s''active pas un abonnement');

reset role;
set local role service_role;
select lives_ok(
  format($$update public.workspaces set plan = 'pro', stripe_customer_id = 'cus_123', stripe_subscription_id = 'sub_123', subscription_status = 'active' where id = %L$$, current_setting('test.ws')),
  'le serveur active l''abonnement');
reset role;
select is((select plan::text from public.workspaces where id = current_setting('test.ws')::uuid), 'pro', 'offre Pro enregistrée');
select throws_ok(
  format($$insert into public.workspaces (name, stripe_customer_id) values ('Autre', 'cus_123')$$),
  '23505', null, 'un client Stripe appartient à un seul espace');

select * from finish();
rollback;
