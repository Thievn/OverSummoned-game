-- Open the Archive's free beta, without changing the legacy game's allowlist,
-- any account, admin role, payment data, save RPC, or authoritative duel rules.
DO $guard$
BEGIN
 IF md5(pg_get_functiondef('public.den_block_signup()'::regprocedure)) <> '4b1f9aeaa9132bfc7f88cf7dd2e2fdb3'
 OR md5(pg_get_functiondef('public.os2_is_admin()'::regprocedure)) <> '9396a9ccb78974e9387f3a055d2c6bf0'
 OR md5(pg_get_functiondef('public.archive_api(text,jsonb)'::regprocedure)) <> 'dd30f1b1c0e02961882a036dc0492bc0'
 OR md5(pg_get_functiondef('public.archive_duel(text,jsonb)'::regprocedure)) <> 'd106b2bdf80ad91e07c17ca501d90c6e'
 OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='auth.users'::regclass AND tgname='den_block_signup' AND tgfoid='public.den_block_signup()'::regprocedure AND tgenabled='O') THEN
  RAISE EXCEPTION 'Auth or Archive definitions changed; review before opening beta';
 END IF;
END $guard$;

-- Auth remains responsible for verifying email ownership and enforcing OAuth and
-- email rate limits. Keep the trigger installed so beta can be closed again.
CREATE OR REPLACE FUNCTION public.den_block_signup()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY INVOKER
 SET search_path TO ''
AS $function$
begin
  if new.email is null or pg_catalog.btrim(new.email) = '' then
    raise exception 'An email account is required to join the Archive.';
  end if;
  return new;
end $function$;

DO $verify$
BEGIN
 IF has_function_privilege('anon','public.den_block_signup()','EXECUTE') OR has_function_privilege('authenticated','public.den_block_signup()','EXECUTE')
 OR md5(pg_get_functiondef('public.os2_is_admin()'::regprocedure)) <> '9396a9ccb78974e9387f3a055d2c6bf0'
 OR md5(pg_get_functiondef('public.archive_api(text,jsonb)'::regprocedure)) <> 'dd30f1b1c0e02961882a036dc0492bc0'
 OR md5(pg_get_functiondef('public.archive_duel(text,jsonb)'::regprocedure)) <> 'd106b2bdf80ad91e07c17ca501d90c6e'
 THEN RAISE EXCEPTION 'Unexpected access change; rollback'; END IF;
END $verify$;
