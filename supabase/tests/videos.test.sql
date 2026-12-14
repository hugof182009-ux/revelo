-- Limites d'offre : 3 vidéos par mois et filigrane imposé en Gratuit, rien de bloqué en Pro.
begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'jean@atelier-dumont.be', '{}'),
  ('22222222-2222-2222-2222-222222222222', 'marie@toitures.be', '{}');
select set_config('test.ws_jean', (select workspace_id::text from public.workspace_members where user_id = '11111111-1111-1111-1111-111111111111'), true);
select set_config('test.ws_marie', (select workspace_id::text from public.workspace_members where user_id = '22222222-2222-2222-2222-222222222222'), true);
update public.workspaces set plan = 'pro' where id = current_setting('test.ws_marie')::uuid;
-- Une vidéo du mois dernier ne compte pas.
insert into public.videos (workspace_id, format, duration_s, watermark, created_at)
values (current_setting('test.ws_jean')::uuid, '916', 15, true, public.month_start() - interval '1 day');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111"}', true);

select is((public.video_quota(current_setting('test.ws_jean')::uuid) ->> 'remaining')::int, 3, 'Gratuit : 3 vidéos au début du mois');
select is((public.record_video(current_setting('test.ws_jean')::uuid, null, '916', 17.7, false) ->> 'watermark')::boolean, true, 'filigrane imposé en Gratuit');
select is((public.record_video(current_setting('test.ws_jean')::uuid, null, '916', 15, true) ->> 'remaining')::int, 1, 'il en reste une');
select lives_ok(format($$select public.record_video(%L, null, '916', 15, true)$$, current_setting('test.ws_jean')), 'la 3e passe');
select throws_ok(format($$select public.record_video(%L, null, '916', 15, true)$$, current_setting('test.ws_jean')), 'P0001', 'limite_atteinte', 'la 4e est refusée');
select is((public.video_quota(current_setting('test.ws_jean')::uuid) ->> 'remaining')::int, 0, 'quota épuisé');
select throws_ok(format($$select public.record_video(%L, null, '45', 15, true)$$, current_setting('test.ws_jean')), 'P0001', 'format_reserve_pro', 'format 4:5 réservé au Pro');
select throws_ok(format($$select public.record_video(%L, null, '916', 15, true)$$, current_setting('test.ws_marie')), '42501', null, 'Jean ne compte rien chez Marie');
select throws_ok(format($$select public.video_quota(%L)$$, current_setting('test.ws_marie')), '42501', null, 'Jean ne lit pas le quota de Marie');
select throws_ok(format($$insert into public.videos (workspace_id, format, duration_s, watermark) values (%L, '916', 10, false)$$, current_setting('test.ws_jean')),
  '42501', null, 'impossible d''ajouter une vidéo sans passer par la limite');
select throws_ok(format($$delete from public.videos where workspace_id = %L$$, current_setting('test.ws_jean')), '42501', null, 'impossible d''effacer le compteur');
select is((select count(*)::int from public.videos), 4, 'Jean voit ses 4 vidéos (dont celle du mois dernier)');

select set_config('request.jwt.claims', '{"sub": "22222222-2222-2222-2222-222222222222"}', true);
select is(public.video_quota(current_setting('test.ws_marie')::uuid) ->> 'remaining', null, 'Pro : illimité');
select is((public.record_video(current_setting('test.ws_marie')::uuid, null, '45', 20, false) ->> 'watermark')::boolean, false, 'Pro : sans filigrane, format 4:5 permis');

reset role;
set local role anon;
select throws_ok(format($$select public.video_quota(%L)$$, current_setting('test.ws_jean')), '42501', null, 'visiteur anonyme refusé');

select * from finish();
rollback;
