-- Durcissement signalé par l'analyse de sécurité Supabase.
-- handle_new_user ne sert qu'au déclencheur sur auth.users : personne ne doit pouvoir l'appeler par l'API.
-- (is_member, is_owner, video_quota et record_video restent appelables par les comptes : les règles RLS et le studio s'en servent.)
revoke execute on function public.handle_new_user() from public, anon, authenticated;
