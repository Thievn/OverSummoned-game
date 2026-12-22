do $guard$ begin
 if (select md5(prosrc) from pg_proc where oid='archive_social_v1.community(text,jsonb)'::regprocedure) is distinct from '72620121adc412f32e7ad0225b7db65d' then raise exception 'Unexpected community revision'; end if;
end $guard$;
create index duel_queue_match_code on archive_social_v1.duel_queue(code);
create or replace function archive_social_v1.community(op text,p jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); d date:=(now() at time zone 'UTC')::date;
 w date:=date_trunc('week',d::timestamp)::date;
 seed bigint:=abs(hashtext(d::text)::bigint);
 pattern integer[]:=array[(seed%3)::int,((seed/3)%3)::int,((seed/9)%3)::int];
 counters text[]:=array['guard','tag','hit']; accepted boolean:=false;
 weekly_goal constant integer:=5; total int; players int; mine int; done boolean; badge boolean;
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
 if total>=weekly_goal then
  insert into archive_social_v1.breach_badges(uid,earned_week)
  select distinct uid,w from archive_social_v1.breach_seals where week=w
  on conflict(uid) do nothing;
 end if;
 insert into archive_social_v1.breach_badges(uid,earned_week)
 select u,min(week) from (
  select week from archive_social_v1.breach_seals group by week
  having count(*)>=weekly_goal and count(*) filter(where uid=u)>0
 ) earned having min(week) is not null on conflict(uid) do nothing;
 select exists(select 1 from archive_social_v1.breach_badges where uid=u) into badge;
 return jsonb_build_object('day',d,'week',w,'pattern',pattern,'goal',weekly_goal,'total',total,'players',players,'mine',mine,'done',done,'badge',badge,'accepted',accepted);
end $$;
