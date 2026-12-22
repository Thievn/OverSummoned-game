-- Additive, isolated social features. Existing archive_api, archive_duel and
-- legacy purchases/accounts stay untouched. Public wrappers are invoker-only.
create schema archive_social_v1;
revoke all on schema archive_social_v1 from public, anon, authenticated;
grant usage on schema archive_social_v1 to authenticated;

create table archive_social_v1.breach_seals (
  uid uuid not null references auth.users(id) on delete cascade,
  day date not null,
  week date not null,
  primary key(uid,day)
);
create index breach_seals_week on archive_social_v1.breach_seals(week);
alter table archive_social_v1.breach_seals enable row level security;
revoke all on archive_social_v1.breach_seals from public,anon,authenticated;

create table archive_social_v1.breach_badges (
 uid uuid primary key references auth.users(id) on delete cascade,
 earned_week date not null
);
alter table archive_social_v1.breach_badges enable row level security;
revoke all on archive_social_v1.breach_badges from public,anon,authenticated;

create table archive_social_v1.duel_queue (
 uid uuid primary key references auth.users(id) on delete cascade,
 code uuid not null references public.archive_matches(code) on delete cascade,
 expires timestamptz not null
);
create index duel_queue_expiry on archive_social_v1.duel_queue(expires);
alter table archive_social_v1.duel_queue enable row level security;
revoke all on archive_social_v1.duel_queue from public,anon,authenticated;

create function archive_social_v1.community(op text,p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); d date:=(now() at time zone 'UTC')::date;
 w date:=date_trunc('week',d::timestamp)::date;
 seed bigint:=abs(hashtext(d::text)::bigint);
 pattern integer[]:=array[(seed%3)::int,((seed/3)%3)::int,((seed/9)%3)::int];
 counters text[]:=array['guard','tag','hit']; accepted boolean:=false;
 total int; players int; mine int; done boolean; badge boolean;
begin
 if u is null or not exists(select 1 from public.archive_players where uid=u and not paused) then
  raise exception 'Sign in and save your Archive first';
 end if;
 if op is null or op not in ('status','solve') then raise exception 'Unknown breach action'; end if;
 if op='solve' and p->>'day'=d::text and p->'choices'=jsonb_build_array(counters[pattern[1]+1],counters[pattern[2]+1],counters[pattern[3]+1]) then
  insert into archive_social_v1.breach_seals(uid,day,week) values(u,d,w) on conflict(uid,day) do nothing;
  accepted:=found;
 end if;
 select count(*),count(distinct uid),count(*) filter(where uid=u) into total,players,mine from archive_social_v1.breach_seals where week=w;
 select exists(select 1 from archive_social_v1.breach_seals where uid=u and day=d) into done;
 -- Persist the cosmetic entitlement even if another contributor later deletes
 -- their account. No claim of ink, gold, stats or real-money entitlement.
 if total>=14 then
  insert into archive_social_v1.breach_badges(uid,earned_week)
  select distinct uid,w from archive_social_v1.breach_seals where week=w
  on conflict(uid) do nothing;
 end if;
 insert into archive_social_v1.breach_badges(uid,earned_week)
 select u,min(week) from (
  select week from archive_social_v1.breach_seals group by week
  having count(*)>=14 and count(*) filter(where uid=u)>0
 ) earned having min(week) is not null on conflict(uid) do nothing;
 select exists(select 1 from archive_social_v1.breach_badges where uid=u) into badge;
 return jsonb_build_object('day',d,'week',w,'pattern',pattern,'goal',14,'total',total,'players',players,'mine',mine,'done',done,'badge',badge,'accepted',accepted);
end $$;
revoke all on function archive_social_v1.community(text,jsonb) from public,anon,authenticated;
grant execute on function archive_social_v1.community(text,jsonb) to authenticated;
create function public.archive_community(op text,p jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select archive_social_v1.community(op,p) $$;
revoke all on function public.archive_community(text,jsonb) from public,anon,authenticated;
grant execute on function public.archive_community(text,jsonb) to authenticated;

create function archive_social_v1.matchmaking(op text,p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); saved jsonb; own archive_social_v1.duel_queue; other archive_social_v1.duel_queue;
 m public.archive_matches; enabled boolean; d jsonb; team jsonb; k int; picks int[]:='{}'; i int;
begin
 if u is null or not exists(select 1 from public.archive_players where uid=u and not paused) then
   raise exception 'Account unavailable';
 end if;
 if op is null or op not in ('status','find','cancel') then raise exception 'Unknown queue action';end if;
 -- Serializes only this opt-in queue. Never changes the private duel RPC.
 perform pg_advisory_xact_lock(hashtext('archive_social_queue_v1'));
 select coalesce((select n.enabled from public.archive_news n limit 1),false) into enabled;
 select * into own from archive_social_v1.duel_queue q where q.uid=u;
 if found then
  select * into m from public.archive_matches where code=own.code;
  if m.b is not null and m.finished=0 and (m.a=u or m.b=u) then
   d:=public.archive_duel('read',jsonb_build_object('code',own.code));
   if (d->>'finished')::int=0 then return jsonb_build_object('status','matched','match',d); end if;
  elsif m.a=u and m.b is null and m.finished=0 and own.expires>now() and enabled and op<>'cancel' then
   return jsonb_build_object('status','waiting','expires',own.expires);
  elsif m.a=u and m.b is null and m.finished=0 then
   perform public.archive_duel('leave',jsonb_build_object('code',own.code));
  end if;
  delete from archive_social_v1.duel_queue where uid=u;
 end if;
 if op<>'find' then return jsonb_build_object('status','idle');end if;
 if not enabled then return jsonb_build_object('status','unavailable');end if;
 -- A new queue entry must use a real saved roster, not arbitrary client cards.
 select state into saved from public.archive_players where uid=u and not paused;
 team:=saved->'team';
 if jsonb_typeof(team) is distinct from 'array' or jsonb_array_length(team)<>3 then raise exception 'Recruit and save your three starters';end if;
 for i in 0..2 loop
  if jsonb_typeof(team->i) is distinct from 'number' or (team->>i)!~'^[0-9]{1,2}$' then raise exception 'Invalid roster';end if;
  k:=(team->>i)::int;
  if (k not between 0 and 24 and k not between 28 and 52) or k=any(picks) or not coalesce(saved->'owned' @> jsonb_build_array(k),false) then raise exception 'Invalid roster';end if;
  picks:=array_append(picks,k);
 end loop;
 if exists(select 1 from public.archive_matches where (a=u or b=u) and b is not null and finished=0 and touched>now()-interval '120 seconds') then raise exception 'Finish or reopen your existing duel first'; end if;
 -- Drop stale queue references only; never delete any match, account or save.
 delete from archive_social_v1.duel_queue q using public.archive_matches x where q.code=x.code and (x.finished<>0 or (x.b is null and q.expires<=now()));
 select q.* into other from archive_social_v1.duel_queue q
 join public.archive_matches x on x.code=q.code
 join public.archive_players a on a.uid=q.uid and not a.paused
 where q.uid<>u and q.expires>now() and x.a=q.uid and x.b is null and x.finished=0
 order by q.expires limit 1;
 if found then
  d:=public.archive_duel('join',jsonb_build_object('code',other.code,'team',team));
  if (d->>'pos')::int<>2 or jsonb_array_length(d->'sides')<>2 then raise exception 'Rival unavailable';end if;
  insert into archive_social_v1.duel_queue(uid,code,expires) values(u,other.code,now()+interval '60 seconds');
  return jsonb_build_object('status','matched','match',d);
 end if;
 d:=public.archive_duel('create',jsonb_build_object('team',team));
 insert into archive_social_v1.duel_queue(uid,code,expires) values(u,(d->>'code')::uuid,now()+interval '60 seconds');
 return jsonb_build_object('status','waiting','expires',now()+interval '60 seconds');
end $$;
revoke all on function archive_social_v1.matchmaking(text,jsonb) from public,anon,authenticated;
grant execute on function archive_social_v1.matchmaking(text,jsonb) to authenticated;
create function public.archive_matchmaking(op text,p jsonb default '{}'::jsonb) returns jsonb
language sql security invoker set search_path='' as $$ select archive_social_v1.matchmaking(op,p) $$;
revoke all on function public.archive_matchmaking(text,jsonb) from public,anon,authenticated;
grant execute on function public.archive_matchmaking(text,jsonb) to authenticated;

-- Owner aggregates only: no user IDs or private table codes.
create function archive_social_v1.admin_report() returns jsonb
language plpgsql security definer set search_path='' as $$
declare w date:=date_trunc('week',(now() at time zone 'UTC')::date::timestamp)::date;
begin
 if auth.uid() is null or public.os2_is_admin() is distinct from true then raise exception 'Owner only';end if;
 return jsonb_build_object(
 'seals',(select count(*) from archive_social_v1.breach_seals where week=w),
 'contributors',(select count(distinct uid) from archive_social_v1.breach_seals where week=w),
 'badges',(select count(*) from archive_social_v1.breach_badges),
 'waiting',(select count(*) from archive_social_v1.duel_queue q join public.archive_matches m on m.code=q.code where q.expires>now() and m.b is null and m.finished=0),
 'matched',(select count(distinct m.code) from archive_social_v1.duel_queue q join public.archive_matches m on m.code=q.code where m.b is not null and m.finished=0 and m.touched>now()-interval '120 seconds')
 );
end $$;
revoke all on function archive_social_v1.admin_report() from public,anon,authenticated;
grant execute on function archive_social_v1.admin_report() to authenticated;
create function public.archive_social_report() returns jsonb
language sql security invoker set search_path='' as $$ select archive_social_v1.admin_report() $$;
revoke all on function public.archive_social_report() from public,anon,authenticated;
grant execute on function public.archive_social_report() to authenticated;
