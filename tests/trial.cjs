'use strict';
// Guest restrictions, existing saves and new/existing cloud account adoption.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),nothing=()=>{},key='os_archive_v2',elem=()=>({dataset:{},classList:{toggle:nothing,contains:()=>false},append:nothing,close:nothing,showModal:nothing,querySelector:nothing});
let ctx,store,main,modal,handlers,calls;
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
async function boot({guest,uid,cloudState=null,rev=0,cache,pending,imported,fail=false,offline=false}={}){
 store={};if(guest)store[key]=JSON.stringify(guest);if(imported)store[key+'-imported']=JSON.stringify(imported);
 const id=uid||'offline-fixture';if(cache){store[key+id]=JSON.stringify(cache);store[key+id+'-rev']=JSON.stringify(rev);if(pending!=null)store[key+id+'-pending']=JSON.stringify(pending);store['os-last-user']=JSON.stringify(key+id)}
 calls=[];main=elem();modal=elem();handlers={};
 const sb=uid&&!offline?{createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:uid,email:'fixture@example.invalid'}}}})},rpc:async(fn,{op,p})=>{calls.push({fn,op,p});if(op==='news')return {data:{announcement:'',enabled:true}};if(op==='load')return fail?{error:{message:'Offline'}}:{data:{state:cloudState,revision:rev,admin:false,paused:false,won:0,played:0}};if(op==='save'){assert.equal(p.rev,rev);rev++;return {data:{revision:rev}}}throw Error(op)}})}:undefined;
 ctx=vm.createContext({console,URL,structuredClone,setTimeout:nothing,clearTimeout:nothing,setInterval:nothing,location:new URL('https://oversummoned.com/play'),navigator:{onLine:!offline},document:{body:elem(),querySelector:s=>({main,dialog:modal})[s]||elem(),querySelectorAll:()=>[],addEventListener:(k,f)=>handlers[k]=f},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},OSSound:{play:nothing,music:nothing,config:()=>({})},scrollTo:nothing,addEventListener:nothing,supabase:sb});
 run('window=this');for(const f of ['public','cards','game','battle','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',f+'.js'),'utf8'),ctx,{filename:f});await new Promise(r=>setImmediate(r));assert(run('ready'))
}
const click=async(op,arg='')=>{const b={dataset:{op,arg:String(arg)},closest:()=>b};await handlers.click({target:b});await new Promise(r=>setImmediate(r))};
(async()=>{
 await boot();assert(!run('fullAccess()'));assert.match(run('home()'),/Open beta · Free to play/);assert.match(run('account()'),/No payment or invitation needed/);
 run('draw(3);draw(3)');assert.equal(run('collectionCount()'),5);assert.equal(run('S.ink'),200);let before=json('S');run('draw(3);draw(1,true)');assert.deepEqual(json('S'),before);assert.match(run('modal.innerHTML'),/five-hero guest collection/);
 // Repeated battles remain playable; reward and mastery progress are capped.
 for(let i=0;i<5;i++)run("start('showcase');finish(1)");assert.equal(run('S.wins'),5);assert.equal(run('S.xp[36]'),5);let cap=json('S');for(let i=0;i<12;i++)run("start('daily');finish(1)");assert.deepEqual(json('S'),cap);assert.match(run('main.innerHTML'),/Guest reward limit reached/);
 assert.match(run('dailyTease()'),/Practice today/);assert.match(run('records()'),/Achievement preview/);
 await click('gift');await click('job',0);await click('skin',1);await click('wear',8);await click('contract','wins');await click('milestone',10);assert.deepEqual(json('S'),cap);
 run("start('25');finish(1)");assert.equal(run('S.chapter'),1);const firstChapter=json('S');run("start('26')");assert.deepEqual(json('S'),firstChapter);assert.match(run('modal.innerHTML'),/first campaign chapter/);
 run('nav("expedition");createRun(-2)');assert(!run('S.expedition'));run('createRun(1);enterGate();finish(1)');assert.equal(run('S.runBest'),1);assert.equal(run('S.expedition.phase'),'choose');const trial=json('S');run('takeRelic(optionsFor(getRun())[0]);enterGate()');assert.deepEqual(json('S'),trial);assert.match(run('expedition()'),/Beyond the first gate/);
 await boot({guest:trial});assert.deepEqual(json('S'),trial);assert(!run('fullAccess()'));assert.equal(run('collectionCount()'),5);console.log('PASS guest collection, currency, mastery cap, first chapter, first gate, weekly, cosmetics/jobs/rewards, reload and free practice');
 // Legacy guests are preserved verbatim, but cannot earn more or advance past the trial limits.
 const legacy={...trial,owned:json('playable'),team:[0,2,3],wins:123,chapter:3,ink:4321,gold:1234,runBest:5,runWins:3,xp:{0:25},skins:[0,4],skin:4};await boot({guest:legacy});assert.deepEqual(json('S'),legacy);run('draw(3);start("showcase");finish(1)');assert.deepEqual(json('S'),legacy);assert.match(run('runLink()'),/progress and relics are kept/);
 // New account adopts full old guest progress once; keeping the original local trial as a recovery copy.
 await boot({guest:legacy,uid:'new-user'});assert(run('fullAccess()'));assert.deepEqual(json('S'),legacy);const save=calls.find(c=>c.op==='save');assert.deepEqual(save.p.state,legacy);assert.equal(JSON.parse(store[key+'-imported']),'new-user');assert.deepEqual(JSON.parse(store[key]),legacy);
 run("start('showcase');finish(1)");await new Promise(r=>setImmediate(r));assert.equal(run('S.wins'),124);
 // Existing cloud account is never silently overwritten by a trial or a stale local cache.
 const existing={...trial,ink:9999,owned:[0,2,3,8,11,12],team:[0,2,3],wins:50};await boot({guest:legacy,uid:'existing',cloudState:existing,rev:7});assert.deepEqual(json('S'),existing);assert(!calls.some(c=>c.op==='save'));assert.deepEqual(JSON.parse(store[key]),legacy);
 await boot({guest:trial,uid:'second',imported:'new-user'});assert.equal(run('collectionCount()'),0);assert.deepEqual(JSON.parse(store[key]),trial);assert.equal(run('fullAccess()'),true);
 // Preserve trial checkpoint while handing off to the full account.
 await boot({guest:trial,uid:'owner-of-trial'});assert.equal(run('getRun().phase'),'choose');run('takeRelic(optionsFor(getRun())[0]);enterGate()');assert.equal(run('getRun().step'),1);assert.equal(run('getRun().phase'),'fight');
 // Account's existing cached game stays playable offline; authenticated but unverified cloud load does not lift the guest cap.
 await boot({guest:trial,uid:'existing',cloudState:existing,cache:existing,rev:7,offline:true});assert(run('fullAccess()'));assert.deepEqual(json('S'),existing);await boot({guest:trial,uid:'existing',fail:true});assert(!run('fullAccess()'));assert.deepEqual(json('S'),trial);assert.equal(run('localKey'),key);
 console.log('PASS legacy saves, new account import + one-time ownership marker, existing cloud isolation, Rift checkpoint transfer, offline account and failed connection recovery');
})().catch(e=>{console.error(e);process.exitCode=1})
