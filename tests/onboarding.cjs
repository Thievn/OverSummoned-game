'use strict';
// The sign-in form must send the email, not the first checkbox. No real emails
// or accounts are created by these tests; only the Supabase call shape is mocked.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),noop=()=>{},elem=()=>({dataset:{},classList:{toggle:noop,contains:()=>false},append:noop,close:noop,showModal:noop,querySelector:noop});
let ctx,events,calls,form,release,problem;
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
async function boot(){
 let store={},main=elem(),modal=elem(),toast=elem();
 events={};calls=[];problem=null;
 const client={auth:{getSession:async()=>({data:{session:null}}),signInWithOtp:p=>{calls.push(['otp',p]);return new Promise(r=>{release=()=>r({error:problem})})},signInWithOAuth:async p=>{calls.push(['google',p]);return {error:problem}}},rpc:async()=>({data:{announcement:'',enabled:true}})};
 ctx=vm.createContext({console,URL,structuredClone,setTimeout:noop,clearTimeout:noop,setInterval:noop,location:new URL('https://oversummoned.com/play'),navigator:{onLine:true},document:{body:elem(),querySelector:s=>({main,dialog:modal,'#toast':toast})[s]||elem(),querySelectorAll:()=>[],addEventListener:(k,f)=>events[k]=f},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},OSSound:{play:noop,music:noop,config:()=>({})},scrollTo:noop,addEventListener:noop,supabase:{createClient:()=>client}});
 run('window=this');for(const f of ['public','cards','game','battle','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',f+'.js'),'utf8'),ctx,{filename:f});await new Promise(r=>setImmediate(r));assert(run('ready'));
 form={id:'login',terms:{checked:false,value:'on'},email:{value:'  beta@example.invalid  ',validity:{valid:true}},status:{hidden:true},buttons:[{disabled:false},{disabled:false}],querySelector(s){return {'input':this.terms,'input[type=checkbox]':this.terms,'input[type=email]':this.email,'.authStatus':this.status,'button':this.buttons[0]}[s]},querySelectorAll:()=>form.buttons};
}
const submit=()=>events.submit({preventDefault:noop,target:form});
const google=()=>{const b={dataset:{op:'google',arg:''},closest:s=>s==='form'?form:b};return events.click({target:b})};
(async()=>{
 await boot();
 assert.match(run('account()'),/type="email" name="email"/);
 assert.match(run('account()'),/type="submit" class="primary">Send sign-in link/);
 await submit();await google();assert.equal(calls.length,0);assert.match(form.status.textContent,/terms/);
 form.terms.checked=true;form.email.validity.valid=false;await submit();assert.equal(calls.length,0);assert.match(form.status.textContent,/valid email/);
 form.email.validity.valid=true;const waiting=submit();assert.equal(calls.length,1);assert.equal(calls[0][0],'otp');assert.equal(calls[0][1].email,'beta@example.invalid');assert.equal(calls[0][1].options.emailRedirectTo,'https://oversummoned.com/login');assert(form.buttons.every(b=>b.disabled));
 await submit();await google();assert.equal(calls.length,1);release();await waiting;assert(form.buttons.every(b=>!b.disabled));assert.match(form.status.textContent,/Check your inbox/);
 problem={message:'Email rate limit'};let retry=submit();release();await retry;assert.match(form.status.textContent,/Email rate limit/);assert(form.buttons.every(b=>!b.disabled));
 problem=null;await google();assert.equal(calls.at(-1)[0],'google');assert.equal(calls.at(-1)[1].provider,'google');assert.equal(calls.at(-1)[1].options.redirectTo,'https://oversummoned.com/login');assert.match(form.status.textContent,/Opening Google/);
 console.log('PASS signup: checkbox never used as email, email and Google terms gates, request shape, single-flight and errors');
 const empty=json('S');assert.match(run('adventureGuide()'),/Assemble your first crew/);assert.deepEqual(json('S'),empty);
 assert.match(run('home()'),/Open free starter pack/);assert.match(run('home()'),/Meet the starters/);
 run('draw(3)');assert.match(run('modal.innerHTML'),/data-op="start" data-arg="25"/);assert.deepEqual(json('S.team'),[0,2,3]);assert.equal(run('S.ink'),empty.ink);assert.match(run('home()'),/Keep your crew/);assert.match(run('adventureGuide()'),/Enter first battle/);run("start('showcase');finish(1)");assert.match(run('adventureGuide()'),/Challenge Chapter I/);
 run("start('25');finish(1)");assert.match(run('adventureGuide()'),/Explore the Rift/);run('createRun(1);enterGate();finish(1)');assert.match(run('adventureGuide()'),/Make the Archive yours/);assert.match(run('adventureGuide()'),/4 \/ 4/);
 let guest=json('S');run('accountOffline=true');assert.match(run('adventureGuide()'),/Contract ready/);assert.deepEqual(json('S'),guest);
 run("S.contracts.claimed=['wins','gates','activity']");assert.match(run('adventureGuide()'),/Today’s free ink/);run('S.bonus=day()');assert.match(run('adventureGuide()'),/Continue your Rift Run/);run('S.job={i:0,end:now()-1}');assert.match(run('adventureGuide()'),/Smudge has returned/);
 run('delete S.job;delete S.expedition;S.chapter=3');assert.match(run('adventureGuide()'),/Today’s collision/);run('S.daily=day();S.owned=playable.slice();S.milestones=[10,25,37,50]');assert.match(run('adventureGuide()'),/Try a new Rift team/);
 console.log('PASS guide: starter, win, campaign, gate, free account, member rewards, resume and completed collection; no save mutation');
})().catch(e=>{console.error(e);process.exitCode=1})
