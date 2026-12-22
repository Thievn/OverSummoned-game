-- Run only inside a transaction that is rolled back. Synthetic UUIDs, no emails sent.
insert into auth.users(id,email) values
 ('81d96000-0000-4000-8000-000000000001','archive-fixture-one@example.invalid'),
 ('81d96000-0000-4000-8000-000000000002','archive-fixture-two@example.invalid'),
 ('81d96000-0000-4000-8000-000000000003','archive-fixture-paused@example.invalid');
insert into public.archive_players(uid,state,paused) values
 ('81d96000-0000-4000-8000-000000000001','{"team":[0,2,3],"owned":[0,2,3]}',false),
 ('81d96000-0000-4000-8000-000000000002','{"team":[1,4,5],"owned":[1,4,5]}',false),
 ('81d96000-0000-4000-8000-000000000003','{"team":[1,4,5],"owned":[1,4,5]}',true);
-- No test writes ever persist; turn the existing pause switch on only inside this transaction.
update public.archive_news set enabled=true;
do $$
begin
 if has_function_privilege('anon','public.archive_community(text,jsonb)','EXECUTE') or has_function_privilege('anon','public.archive_matchmaking(text,jsonb)','EXECUTE') then raise exception 'Anonymous execute leak';end if;
 if has_table_privilege('authenticated','archive_social_v1.breach_seals','INSERT') or has_table_privilege('authenticated','archive_social_v1.duel_queue','SELECT') then raise exception 'Direct table access leak';end if;
end $$;
set local role authenticated;
do $$
declare r jsonb; s jsonb; c text; choices jsonb; before_total int; m jsonb; rival jsonb; 
 a text:='81d96000-0000-4000-8000-000000000001';
 b text:='81d96000-0000-4000-8000-000000000002';
 p text:='81d96000-0000-4000-8000-000000000003';
 counters text[]:=array['guard','tag','hit'];
begin
 perform set_config('request.jwt.claim.sub',a,true);
 begin perform public.archive_social_report();raise exception 'Nonowner bypass';exception when others then if sqlerrm='Nonowner bypass' then raise;end if;end;
 r:=public.archive_community('status','{}');before_total:=(r->>'total')::int;
 if (r->>'goal')::integer<>5 then raise exception 'Wrong weekly goal';end if;
 if (r->>'done')::boolean then raise exception 'Unexpected fixture seal';end if;
 choices:=jsonb_build_array(counters[(r->'pattern'->>0)::int+1],counters[(r->'pattern'->>1)::int+1],counters[(r->'pattern'->>2)::int+1]);
 s:=public.archive_community('solve',jsonb_build_object('day','2000-01-01','choices',choices));
 if (s->>'accepted')::boolean then raise exception 'Stale date accepted';end if;
 s:=public.archive_community('solve',jsonb_build_object('day',r->>'day','choices',jsonb_build_array('bad','bad','bad')));
 if (s->>'accepted')::boolean then raise exception 'Incorrect answer accepted';end if;
 s:=public.archive_community('solve',jsonb_build_object('day',r->>'day','choices',choices));
 if not (s->>'accepted')::boolean or (s->>'total')::int<>before_total+1 or (s->>'mine')::int<>1 then raise exception 'Valid seal rejected';end if;
 s:=public.archive_community('solve',jsonb_build_object('day',r->>'day','choices',choices));
 if (s->>'accepted')::boolean or (s->>'total')::int<>before_total+1 then raise exception 'Duplicate seal';end if;
 perform set_config('request.jwt.claim.sub',b,true);
 s:=public.archive_community('status','{}');if (s->>'done')::boolean or (s->>'total')::int<>before_total+1 then raise exception 'Per-user seal isolation broken';end if;
 perform set_config('request.jwt.claim.sub',p,true);
 begin perform public.archive_community('status','{}');raise exception 'Paused bypass';exception when others then if sqlerrm='Paused bypass' then raise;end if;end;
 begin perform public.archive_matchmaking('find','{}');raise exception 'Paused bypass';exception when others then if sqlerrm='Paused bypass' then raise;end if;end;
 perform set_config('request.jwt.claim.sub',a,true);
 r:=public.archive_matchmaking('find','{}');if r->>'status'<>'waiting' then raise exception 'Queue did not wait';end if;
 r:=public.archive_matchmaking('cancel','{}');if r->>'status'<>'idle' then raise exception 'Cancel failed';end if;
 r:=public.archive_matchmaking('find','{}');if r->>'status'<>'waiting' then raise exception 'Queue restart failed';end if;
 perform set_config('request.jwt.claim.sub',b,true);
 rival:=public.archive_matchmaking('find','{}');if rival->>'status'<>'matched' or (rival->'match'->>'pos')::int<>2 then raise exception 'Pair failed';end if;
 c:=rival->'match'->>'code';
 perform set_config('request.jwt.claim.sub',a,true);
 m:=public.archive_matchmaking('status','{}');if m->>'status'<>'matched' or m->'match'->>'code'<>c or (m->'match'->>'pos')::int<>1 then raise exception 'First account not paired';end if;
 m:=public.archive_matchmaking('cancel','{}');if m->>'status'<>'matched' then raise exception 'Cancel forfeited an active game';end if;
 m:=public.archive_duel('move',jsonb_build_object('code',c,'action','hit','turn',1));
 perform set_config('request.jwt.claim.sub',b,true);
 m:=public.archive_duel('move',jsonb_build_object('code',c,'action','guard','turn',1));
 if (m->>'turn')::int<>2 or (m->>'finished')::int<>0 then raise exception 'Existing duel engine did not resolve';end if;
end $$;
reset role;
-- Historical five-seal completion grants a durable cosmetic badge.
insert into archive_social_v1.breach_seals(uid,day,week)
select uid::uuid,w::date+n,w::date from
(values ('81d96000-0000-4000-8000-000000000001'),('81d96000-0000-4000-8000-000000000002')) as fixture(uid),
(select date_trunc('week',(now() at time zone 'UTC')::date::timestamp)::date-7 as w) as prev,
generate_series(0,2) as n where n<2 or uid='81d96000-0000-4000-8000-000000000001';
set local role authenticated;
do $$ declare r jsonb;begin
 perform set_config('request.jwt.claim.sub','81d96000-0000-4000-8000-000000000001',true);
 r:=public.archive_community('status','{}');if not (r->>'badge')::boolean then raise exception 'Historical badge not granted';end if;
end $$;
reset role;
delete from archive_social_v1.breach_seals where uid='81d96000-0000-4000-8000-000000000002';
set local role authenticated;
do $$ declare r jsonb;begin
 perform set_config('request.jwt.claim.sub','81d96000-0000-4000-8000-000000000001',true);
 r:=public.archive_community('status','{}');if not (r->>'badge')::boolean then raise exception 'Earned badge lost';end if;
end $$;
reset role;
