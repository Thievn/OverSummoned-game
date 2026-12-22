'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),noop=()=>{},elem=()=>({dataset:{},classList:{toggle:noop,contains:()=>false},append:noop,close:noop,showModal:noop,querySelector:noop});
const memory={},main=elem(),modal=elem(),ctx=vm.createContext({console,URL,structuredClone,setTimeout:noop,clearTimeout:noop,setInterval:noop,location:new URL('https://oversummoned.com/play?stories=1'),navigator:{onLine:true},document:{body:elem(),querySelector:s=>({main,dialog:modal})[s]||elem(),querySelectorAll:()=>[],addEventListener:noop},localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v,removeItem:k=>delete memory[k]},OSSound:{play:noop,music:noop,config:()=>({})},scrollTo:noop,addEventListener:noop});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
run('window=this');for(const f of ['public','cards','game','battle','stories','command','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',f+'.js'),'utf8'),ctx,{filename:f});
(async()=>{
 await new Promise(r=>setImmediate(r));assert(run('ready'));assert.equal(run('screen'),'stories');
 assert.match(run('main.innerHTML'),/The Moon Is Missing/);const guest=json('S');
 run("beginJourney('mask')");assert.equal(run('getJourney()'),null);run("beginJourney('moon')");
 assert.match(run('main.innerHTML'),/The door has an alibi/);assert.equal(run('journeyOptions(journeys[0],0,getJourney().crew).length'),4);
 run('chooseJourney(99)');assert.equal(run('getJourney().choices.length'),0);
 run('chooseJourney(0);chooseJourney(1);chooseJourney(2)');assert.equal(run('endingFor(getJourney())'),'bold');assert.match(run('main.innerHTML'),/The Eclipse Stared Back/);
 assert.deepEqual(json('S'),guest);run('chooseJourney(0)');assert.deepEqual(json('S'),guest);
 run("guestJourney=null;accountOffline=true;S=fresh();S.team=[0,2,3];S.owned=[0,2,3]");
 const before=json('S');
 for(const id of ['moon','mask','station','post']){
  run(`beginJourney('${id}')`);assert.equal(run('journeyOptions(storyOf(getJourney().id),0,getJourney().crew).length'),3);
  run("chooseJourney(0);chooseJourney(0);chooseJourney(0)");assert.equal(run('endingFor(getJourney())'),'mercy');assert.equal(run("storyRecords()['"+id+"'].length"),1);assert(run('valid(S)'));
  run('setJourney(null)');run(`beginJourney('${id}');chooseJourney(1);chooseJourney(1);chooseJourney(1)`);assert.equal(run('endingFor(getJourney())'),'cunning');assert.equal(run("storyRecords()['"+id+"'].length"),2);run('setJourney(null)');
  run(`beginJourney('${id}');chooseJourney(2);chooseJourney(2);chooseJourney(2)`);assert.equal(run("storyRecords()['"+id+"'].length"),3);run('setJourney(null)');
 }
 assert.equal(run('S.ink'),before.ink+200);for(const k of ['owned','team','gold','wins','played','xp','chapter'])assert.deepEqual(json('S.'+k),before[k]);
 run("beginJourney('moon');chooseJourney(1);S=JSON.parse(JSON.stringify(S))");assert.equal(run('getJourney().choices.length'),1);
 run("S.storyJourney={id:'moon',crew:[0,2,3],choices:[3]}");assert.equal(run('getJourney()'),null);assert(run('valid(S)'));run('setJourney(null)');
 run("owner=false;session={user:{id:'qa'}}");assert.match(run('commandCenter()'),/Sign in as owner/);
 run("owner=true;commandStamp=Date.now();roster={users:0,saves:0,active:0,duels:0,accounts:[],recent:[]};report={active7:0,dueling:0,chapters:[{n:0,players:0}],leaders:[],tickets:[]};commandStats={totals:{visitors_today:0,views_today:0,visitors_7d:0,views_7d:0},days:[{d:'2026-12-22',visitors:0,views:0,signups:0}],refs:[],paths:[]};commandGeo={located:0,unknown:0,countries:[],places:[],recent:[]}");
 for(const tab of ['overview','traffic','players','progress','ideas','operations','catalog']){run(`commandTab='${tab}'`);const html=run('commandCenter()');assert.match(html,/Archive Command Center/);assert(!html.includes('NaN'),tab);assert(html.includes('aria-pressed="true"'))}
 run("commandTab='ideas'");assert.match(run('commandCenter()'),/Rift Expeditions/);assert.match(run('commandCenter()'),/Community boss raids/);assert.match(run('commandCenter()'),/Owner notes/);
 run("write(roadKey(),{moon:{note:'<script>bad</script>'},ideas:[{title:'<script>idea</script>',text:'&<> hi'}]})");assert(!run('roadView()').includes('<script>idea'));
 run("commandTab='traffic';commandGA={status:'not_configured'}");assert.match(run('commandCenter()'),/service account/);assert.match(run('commandCenter()'),/World signal/);
 run("commandStats=null;commandGeo=null;commandErrors={traffic:true,geo:true};commandTab='traffic'");assert.match(run('commandCenter()'),/unavailable/);
 console.log('PASS: guest trial, all 12 expedition endings, hero options, one-time ink, old-save validity, checkpoints, no combat mutation; owner access, seven admin tabs, zero/error data, escaped local roadmap');
 // API handler: check unauthorized and regular-user denial BEFORE Google or credentials, then synthetic round trip.
 const handler=require('../api/archive-ga.js'),oldFetch=global.fetch;
 const all=['GA_PROPERTY_ID','GA_SERVICE_ACCOUNT_JSON','GA4_SERVICE_ACCOUNT_JSON','GA4_PROPERTY_ID','GA4_CLIENT_EMAIL','GA4_PRIVATE_KEY'],env=Object.fromEntries(all.map(k=>[k,process.env[k]]));
 for(const k of all)delete process.env[k];
 const token='Bearer test.header.signature.1234567890';let calls=[];
 const response=async(auth,method='GET')=>{let code,body,headers={};await handler({method,headers:{authorization:auth}},{setHeader(k,v){headers[k]=v},status(n){code=n;return this},json(j){body=j;return this}});assert.equal(headers['Cache-Control'],'private, no-store');return {code,body}};
 try{
  global.fetch=async(url)=>{calls.push(url);return {ok:true,json:async()=>false}};
  assert.equal((await response()).code,401);assert.equal((await response(token,'POST')).code,405);assert.equal(calls.length,0);
  assert.equal((await response(token)).code,403);assert.equal(calls.length,1);
  global.fetch=async(url)=>{calls.push(url);return {ok:true,json:async()=>true}};
  assert.equal((await response(token)).body.status,'not_configured');
  const keys=crypto.generateKeyPairSync('rsa',{modulusLength:2048});Object.assign(process.env,{GA4_PROPERTY_ID:'12345',GA4_CLIENT_EMAIL:'unit@test.invalid',GA4_PRIVATE_KEY:keys.privateKey.export({type:'pkcs8',format:'pem'})});
  const rr=(dims,metrics)=>({rows:[{dimensionValues:dims.map(value=>({value})),metricValues:metrics.map(value=>({value:String(value)}))}]});
  global.fetch=async(url,req)=>{calls.push(url);if(url.endsWith('os2_is_admin'))return{ok:true,json:async()=>true};if(url.includes('oauth2.googleapis.com')){assert.match(String(req.body),/assertion=/);return{ok:true,json:async()=>({access_token:'synthetic'})}};assert(url.includes('properties/12345:batchRunReports'));const query=JSON.parse(req.body);assert.equal(query.requests.length,5);for(const request of query.requests){assert.equal(request.dimensionFilter.filter.fieldName,'hostName');assert.deepEqual(request.dimensionFilter.filter.inListFilter.values,['oversummoned.com','www.oversummoned.com'])}return {ok:true,json:async()=>({reports:[rr([], [7,9,15,6]),rr(['20261222'],[9,15]),rr(['USA'],[7]),rr(['Organic Search'],[5]),rr(['mobile'],[6])]})}};
  const res=await response(token);assert.equal(res.code,200);assert.equal(res.body.totals.activeUsers,7);assert.equal(res.body.daily[0].d,'2026-12-22');assert.equal(res.body.channels[0].n,5);assert(!JSON.stringify(res.body).includes('synthetic'));
  global.fetch=async()=>({ok:true,json:async()=>false});assert.equal((await response(token)).code,403);
  const json=JSON.stringify({type:'service_account',client_email:process.env.GA4_CLIENT_EMAIL,private_key:process.env.GA4_PRIVATE_KEY});
  delete process.env.GA4_CLIENT_EMAIL;delete process.env.GA4_PRIVATE_KEY;
  process.env.GA4_PROPERTY_ID='properties/12345';
  for(const value of [json,Buffer.from(json).toString('base64'),'bad-config']){
   process.env.GA4_SERVICE_ACCOUNT_JSON=value;
   delete require.cache[require.resolve('../api/archive-ga.js')];
   const fresh=require('../api/archive-ga.js');
   global.fetch=async(url,req)=>{if(url.endsWith('os2_is_admin'))return {ok:true,json:async()=>true};if(url.includes('oauth2.googleapis.com'))return {ok:true,json:async()=>({access_token:'fixture'})};assert(url.includes('properties/12345:batchRunReports'));return {ok:true,json:async()=>({reports:[{},{},{},{},{}]})}};
   let status;await fresh({method:'GET',headers:{authorization:token}},{setHeader(){},status(){return this},json(j){status=j.status}});
   assert.equal(status,value==='bad-config'?'not_configured':'ready')
  }
  console.log('PASS: Google API method/owner checks before config or cached response, unconfigured state, signed server-side mock request & normalized reports');
 }finally{global.fetch=oldFetch;for(const k of all){if(env[k]===undefined)delete process.env[k];else process.env[k]=env[k]}}
})().catch(e=>{console.error(e);process.exitCode=1});
