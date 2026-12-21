do $migration$
declare a text:=pg_get_functiondef('public.archive_api(text,jsonb)'::regprocedure);
d text:=pg_get_functiondef('public.archive_duel(text,jsonb)'::regprocedure);
begin
 if position('>25 or jsonb_typeof(data->''team'')' in a)=0 or position('k not between 0 and 24' in d)=0 or position('[3,10,4,4]]' in d)=0 then raise exception 'Unexpected function version';end if;
 execute replace(a,'>25 or jsonb_typeof(data->''team'')','>37 or jsonb_typeof(data->''team'')');
 execute replace(replace(d,'k not between 0 and 24','(k not between 0 and 24 and k not between 28 and 39)'),'[3,10,4,4]]','[3,10,4,4],null,null,null,[3,11,5,2],[5,7,7,0],[5,8,6,0],[4,10,5,2],[4,9,6,1],[3,10,4,4],[2,13,5,3],[4,9,6,1],[4,8,7,0],[5,7,6,1],[3,11,4,3],[2,12,3,5]]');
end $migration$;