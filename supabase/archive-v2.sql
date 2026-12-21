create table public.archive_players(
 uid uuid primary key references auth.users on delete cascade,
 state jsonb, revision integer default 0 not null, updated timestamptz default now(), paused boolean default false,
 played int default 0, won int default 0);
create table public.archive_news(id int primary key check(id=1), announcement text default '', enabled boolean default true, updated timestamptz default now());
insert into public.archive_news(id) values(1);
create table public.archive_matches(
 code uuid primary key default gen_random_uuid(), a uuid references auth.users on delete cascade,b uuid references auth.users on delete cascade,
 sides jsonb, moves text[] default array[null::text,null::text],turn integer default 1, finished int default 0, touched timestamptz default now(), report text default '');
create index archive_matches_recent on public.archive_matches(touched);
create table public.archive_actions (at timestamptz default now(), actor uuid, action text, subject uuid);
alter table public.archive_players enable row level security;
alter table public.archive_news enable row level security;
alter table public.archive_matches enable row level security;
alter table public.archive_actions enable row level security;
revoke all on public.archive_players,public.archive_matches,public.archive_news,public.archive_actions from public, anon,authenticated;
create or replace function public.archive_api(op text, p jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); x public.archive_players; t uuid; data jsonb;
begin
 if op='news' then return (select to_jsonb(n) from public.archive_news n); end if;
 if u is null then raise exception 'Sign in first'; end if;
 if op in ('load','save') then
 insert into public.archive_players(uid) values(u) on conflict do nothing;
 select * into x from public.archive_players where uid=u for update;
 if op='save' then
 if x.paused then raise exception 'Cloud saves paused'; end if;
 if (p->>'rev')::integer is distinct from x.revision then raise exception 'Newer cloud save. Reload before saving.'; end if;
 data:=p->'state';
 if jsonb_typeof(data) is distinct from 'object' or octet_length(data::text)>16000 or jsonb_typeof(data->'owned') is distinct from 'array' or jsonb_array_length(data->'owned')>25 or jsonb_typeof(data->'team') is distinct from 'array' then raise exception 'Invalid save'; end if;
 update public.archive_players set state=data,revision=revision+1,updated=now() where uid=u returning * into x;
 end if;
 return to_jsonb(x)||jsonb_build_object('admin',coalesce(public.os2_is_admin(),false));
 end if;
 if public.os2_is_admin() is not true then raise exception 'Owner only'; end if;
 if op='players' then
 return jsonb_build_object('users',(select count(*) from auth.users),'accounts',coalesce((select jsonb_agg(to_jsonb(q)) from (select a.id,a.email,a.created_at,a.last_sign_in_at,a.email_confirmed_at,z.username,z.founder,g.heroes legacy_heroes,g.summons legacy_summons,v.updated,v.paused,v.played,v.won,v.revision,v.state from auth.users a left join public.archive_players v on v.uid=a.id left join public.os2_profile z on z.id=a.id left join public.os2_save g on g.user_id=a.id where coalesce(a.email,'') ilike '%'||left(coalesce(p->>'q',''),100)||'%' or z.username ilike '%'||left(coalesce(p->>'q',''),100)||'%' or a.id::text=p->>'q' order by v.updated desc nulls last,a.created_at desc limit 100 offset greatest(0,coalesce((p->>'offset')::int,0)))q),'[]'::jsonb),
 'active',(select count(*) from public.archive_players where updated>now()-interval '24 hours'),'saves',(select count(*) from public.archive_players where revision>0),'duels',(select count(*) from public.archive_matches where finished<>0),
 'recent',(select jsonb_agg(q) from(select * from public.archive_actions order by at desc limit 20)q));
 elsif op='publish' then
 update public.archive_news set announcement=left(coalesce(p->>'announcement',''),180),enabled=coalesce((p->>'enabled')::boolean,true),updated=now();
 elsif op in ('pause','resume') then
 t:=(p->>'id')::uuid;
 if t=u then raise exception 'Cannot pause owner'; end if;
 insert into public.archive_players(uid,paused) values(t,op='pause') on conflict(uid) do update set paused=excluded.paused;
 else raise exception 'Unknown action'; end if;
 insert into public.archive_actions values(now(),u,op,t);
 return '{"ok":true}'::jsonb;
end $$;
revoke all on function public.archive_api(text,jsonb) from public;
grant execute on function public.archive_api(text,jsonb) to anon,authenticated;
create function public.archive_duel(op text,p jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); m public.archive_matches; stats jsonb:='[[2,12,2,6],[4,8,5,2],[5,7,6,0],[3,10,3,5],[5,7,6,0],[4,9,5,2],[3,11,4,4],[5,7,7,0],[4,9,6,1],[3,10,4,4],[5,8,6,0],[3,11,5,2],[4,9,6,1],[3,10,3,5],[3,12,4,3],[4,9,4,4],[4,10,5,2],[3,11,4,3],[4,9,5,3],[5,7,6,1],[3,11,4,4],[5,8,6,0],[4,9,5,2],[2,13,3,6],[3,10,4,4]]'; squad jsonb:='[]'; k int; i int; j int; pos int; picks integer[]:='{}'; dmg int[]:=array[0,0]; heal int[]:=array[0,0]; life int[]:=array[0,0]; unit jsonb; sides jsonb; action text; focus int; hp int; active int; elapsed int;
begin
 if u is null or exists(select 1 from public.archive_players where uid=u and paused) then raise exception 'Account unavailable'; end if;
 if op in ('create','join') then
 if not (select enabled from public.archive_news) then raise exception 'Duels paused'; end if;
 if jsonb_array_length(p->'team') is distinct from 3 then raise exception 'Pick three cards'; end if;
 for i in 0..2 loop
 k:=(p->'team'->>i)::int;
 if k is null or k not between 0 and 24 or k=any(picks) then raise exception 'Invalid team'; end if;
 picks:=array_append(picks,k);squad:=squad||jsonb_build_array(jsonb_build_object('i',k,'hp',(stats->k->>1)::int));
 end loop;
 unit:=jsonb_build_object('team',squad,'front',0,'energy',0);
 end if;
 if op='create' then
 perform pg_advisory_xact_lock(hashtext(u::text));
 if (select count(*) from public.archive_matches where a=u and touched>now()-interval '15 minutes')>=12 then raise exception 'Please wait before opening more tables'; end if;
 insert into public.archive_matches(a,sides) values(u,jsonb_build_array(unit)) returning * into m;
 else
 select * into m from public.archive_matches where code=(p->>'code')::uuid for update;
 if m.a is null then raise exception 'Table missing'; end if;
 if op='join' and u<>m.a and m.b is null and m.touched>now()-interval '1 day' and m.finished=0 then
 m.b:=u; m.sides:=m.sides||jsonb_build_array(unit);m.touched:=now();
 end if;
 end if;
 pos:=case when u=m.a then 1 when u=m.b then 2 else 0 end;
 if pos=0 then raise exception 'Table full or expired'; end if;
 elapsed:=extract(epoch from now()-m.touched)::int;
 if op='leave' and m.finished=0 then m.finished:=case when m.b is null then 3 else 3-pos end;
 elsif m.b is not null and m.finished=0 and elapsed>=120 then
 m.finished:=case when m.moves[1] is not null then 1 when m.moves[2] is not null then 2 else 3 end;
 elsif op='move' and m.b is not null and m.finished=0 and m.turn=(p->>'turn')::int and m.moves[pos] is null then
 action:=p->>'action'; unit:=m.sides->(pos-1);
 if action is null or action not in ('hit','guard','special','tag0','tag1','tag2') then raise exception 'Unknown move';end if;
 if action='special' and (unit->>'energy')::int<2 then raise exception 'Charge first'; end if;
 if left(action,3)='tag' then
 k:=right(action,1)::int;
 if k=(unit->>'front')::int or (unit->'team'->k->>'hp')::int<=0 then raise exception 'Invalid tag'; end if;
 end if;
 m.moves[pos]:=action;
 if m.moves[1] is not null and m.moves[2] is not null then
 sides:=m.sides;
 for i in 1..2 loop
 unit:=sides->(i-1);action:=m.moves[i];active:=(unit->>'front')::int;focus:=(unit->>'energy')::int;k:=(unit->'team'->active->>'i')::int;
 if action='special' then dmg[i]:=(stats->k->>2)::int;heal[i]:=(stats->k->>3)::int;focus:=0;
 else
 focus:=least(2,focus+1);
 if action='hit' then dmg[i]:=(stats->k->>0)::int;elsif action like 'tag%' then active:=right(action,1)::int;dmg[i]:=2;end if;
 end if;
 sides:=jsonb_set(sides,array[(i-1)::text],unit||jsonb_build_object('front',active,'energy',focus));
 end loop;
 for i in 1..2 loop
 unit:=sides->(i-1);active:=(unit->>'front')::int;k:=(unit->'team'->active->>'i')::int;
 hp:=least((stats->k->>1)::int,(unit->'team'->active->>'hp')::int+heal[i])-greatest(0,dmg[3-i]-case when m.moves[i]='guard' then 4 when m.moves[i] like 'tag%' then 1 else 0 end);
 unit:=jsonb_set(unit,array['team',active::text,'hp'],to_jsonb(greatest(0,hp)));
 for j in 0..2 loop
 life[i]:=life[i]+(unit->'team'->j->>'hp')::int;
 if hp<=0 and (unit->'team'->j->>'hp')::int>0 then unit:=jsonb_set(unit,'{front}',to_jsonb(j));hp:=1;end if;
 end loop;
 sides:=jsonb_set(sides,array[(i-1)::text],unit);
 end loop;
 m.report:=m.moves[1]||' · '||m.moves[2];m.sides:=sides;m.moves:=array[null::text,null::text];m.turn:=m.turn+1;m.touched:=now();
 if least(life[1],life[2])=0 or m.turn>18 then m.finished:=case when life[1]=life[2] then 3 when life[1]>life[2] then 1 else 2 end;end if;
 end if;
 end if;
 if op in ('join','move','leave') or m.finished<>0 then
 update public.archive_matches set b=m.b,moves=m.moves,sides=m.sides,turn=m.turn,report=m.report,touched=m.touched,finished=m.finished where code=m.code and finished=0;
 if found and m.finished<>0 and m.b is not null then
 insert into public.archive_players(uid,played,won) values(m.a,1,(m.finished=1)::int),(m.b,1,(m.finished=2)::int)
 on conflict(uid) do update set played=archive_players.played+1,won=archive_players.won+excluded.won;
 end if;
 end if;
 return jsonb_build_object('code',m.code,'turn',m.turn,'finished',m.finished,'pos',pos,'sides',m.sides,'locked',m.moves[pos] is not null,'report',m.report,'left',greatest(0,120-extract(epoch from now()-m.touched)::int));
end $$;
revoke all on function public.archive_duel(text,jsonb) from public;
grant execute on function public.archive_duel(text,jsonb) to authenticated;
create table public.archive_feedback(id bigint generated always as identity primary key, uid uuid references auth.users on delete cascade, created timestamptz default now(), category text, note text, closed boolean default false);
alter table public.archive_feedback enable row level security;
revoke all on public.archive_feedback from public,anon,authenticated;
create index archive_feedback_uid_at on public.archive_feedback(uid,created);
create function public.archive_support(op text,p jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); msg text:=trim(p->>'note'); k text:=p->>'category';
begin
 if u is null then raise exception 'Please sign in';end if;
 if op='submit' then
 if not exists(select 1 from public.archive_players where uid=u and not paused) then raise exception 'Account unavailable';end if;
 if coalesce(length(msg),0) not between 5 and 600 or k is null or k not in ('Bug','Idea','Balance','Help') then raise exception 'Check category and length';end if;
 perform pg_advisory_xact_lock(hashtext(u::text));
 if (select count(*) from public.archive_feedback where uid=u and created>now()-interval '24 hours')>=5 then raise exception 'Daily limit reached';end if;
 insert into public.archive_feedback(uid,category,note) values(u,k,msg);
 return 'true';
 end if;
 if public.os2_is_admin() is not true then raise exception 'Owner only';end if;
 if op='resolve' then
 update public.archive_feedback set closed=not closed where id=(p->>'id')::bigint;
 insert into public.archive_actions(actor,action) values(u,'Toggle support ticket '||(p->>'id')::bigint);
 elsif op<>'report' then raise exception 'Unknown operation';end if;
 return jsonb_build_object('tickets',coalesce((select jsonb_agg(q) from(select * from public.archive_feedback order by closed,created desc limit 100)q),'[]'::jsonb),
 'chapters',(select jsonb_agg(jsonb_build_object('n',i,'players',(select count(*) from public.archive_players where state->>'chapter'=i::text))) from generate_series(0,3) i),
 'leaders',(select jsonb_agg(q) from(select uid,won,played from public.archive_players where played>0 order by won desc,played asc limit 10)q),
 'dueling',(select count(*) from public.archive_matches where finished=0 and b is not null and touched>now()-interval '120 seconds'),
 'active7',(select count(*) from public.archive_players where updated>now()-interval '7 days' and state is not null));
end $$;
revoke all on function public.archive_support(text,jsonb) from public;
grant execute on function public.archive_support(text,jsonb) to authenticated;