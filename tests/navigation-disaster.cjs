'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),noop=()=>{},elem=()=>({dataset:{},classList:{toggle:noop,contains:()=>false},append:noop,querySelector:noop,close(){this.open=false},showModal(){this.open=true},addEventListener:noop});
let clock=Date.UTC(2026,11,22,12);
class FixedDate extends Date { constructor(...a){super(...(a.length?a:[clock]))} static now(){return clock} }
let main,modal,history,ctx,events,entries,pos,store;
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
async function boot(url='https://oversummoned.com/play',previous=null){
 main=elem();modal=elem();events={};entries=previous?[previous,null]:[null];pos=entries.length-1;store={};
 const move=n=>{if(pos+n<0||pos+n>=entries.length)return;pos+=n;events.popstate?.({state:entries[pos]})};
 history={get state(){return entries[pos]},get length(){return entries.length},pushState(s){entries.splice(++pos,Infinity,structuredClone(s))},replaceState(s){entries[pos]=structuredClone(s)},back(){move(-1)},forward(){move(1)}};
 ctx=vm.createContext({console,Date:FixedDate,URL,structuredClone,history,setTimeout:noop,clearTimeout:noop,setInterval:noop,location:new URL(url),navigator:{onLine:true},document:{body:elem(),querySelector:s=>({main,dialog:modal})[s]||elem(),querySelectorAll:()=>[],addEventListener:noop},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},OSSound:{play:noop,music:noop,config:()=>({})},scrollTo:noop,addEventListener:(k,f)=>events[k]=f});
 run('window=this');for(const f of ['public','cards','game','battle','stories','command','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',f+'.js'),'utf8'),ctx,{filename:f});
 await new Promise(r=>setImmediate(r));assert(run('ready'));
}
const screen=()=>run('screen');
(async()=>{
 await boot('https://oversummoned.com/play',{external:true});
 assert.equal(screen(),'home');assert.equal(pos,2);
 run("nav('heroes');nav('adventure')");assert.equal(screen(),'adventure');
 history.back();assert.equal(screen(),'heroes');history.forward();assert.equal(screen(),'adventure');
 run("pop('<h2>Card</h2>')");history.back();assert.equal(screen(),'adventure');assert(!modal.open);
 history.back();assert.equal(screen(),'heroes');history.back();assert.equal(screen(),'home');history.back();assert(modal.open);assert.match(modal.innerHTML,/Leave OverSummoned/);assert.equal(pos,1);
 run('close()');assert.equal(screen(),'home');assert.equal(pos,2);assert(!modal.open);history.back();run('leaveArchive()');assert.equal(pos,0);assert(!modal.open);
 await boot('https://oversummoned.com/play?disaster=1');assert.equal(screen(),'disaster');history.back();assert.equal(screen(),'home');history.back();assert(modal.open);run('close()');assert.equal(screen(),'home');
 run("nav('adventure');start('showcase')");assert.equal(screen(),'fight');const save=json('S');
 history.back();assert.equal(screen(),'fight');assert.match(modal.innerHTML,/Leave battle/);assert.deepEqual(json('S'),save);
 run('close()');history.back();assert.match(modal.innerHTML,/Leave battle/);run("finish(2);nav('adventure')");assert.equal(screen(),'adventure');assert.equal(run('S.played'),save.played+1);
 history.back();assert.equal(screen(),'adventure'); // stale fight entry must not resurrect
 run("liveRoom=()=>'<h2>Mock duel</h2>';online={finished:false,sides:[{},{}]};nav('live')");history.back();assert.equal(screen(),'live');
 run("online.finished=true;nav('expedition');createRun(0);enterGate()");assert.equal(screen(),'fight');
 const turn=run('fight.turn');history.back();assert.equal(screen(),'expedition');assert.equal(run('getRun().match.turn'),turn);run('enterGate()');assert.equal(run('fight.turn'),turn);
 // Daily feature: all seven calendar cases, valid hero art, distinct outcomes.
 await boot('https://oversummoned.com/play?disaster=1');
 const original=json('S');assert.match(main.innerHTML,/Smudge’s Daily Disaster/);assert.match(main.innerHTML,/Guest|guest/i);
 run('chooseDisaster(-1);chooseDisaster(99)');assert.equal(run('disasterResult()'),null);
 run('chooseDisaster(1)');assert.match(main.innerHTML,/Case closed/);run('chooseDisaster(2)');assert.equal(run('disasterResult().choice'),1);assert.deepEqual(json('S'),original);
 run('accountOffline=true');assert.equal(run('disasterResult()'),null);run('chooseDisaster(0)');assert.equal(run('S.ink'),original.ink+25);assert(run('valid(S)'));
 run('chooseDisaster(2);S=JSON.parse(JSON.stringify(S));chooseDisaster(1)');assert.equal(run('S.ink'),original.ink+25);assert.equal(run('disasterResult().choice'),0);
 const ids=new Set();
 for(let k=0;k<7;k++){
  ids.add(run('disasterFor().id'));
  assert(run('disasterFor().choices.every(([i])=>playable.includes(i))'));
  assert.equal(run('new Set(disasterFor().choices.map(c=>c[2])).size'),3);
  if(k>0){run('chooseDisaster(2)');assert.equal(run('S.ink'),original.ink+25*(k+1))}
  const stale=run('disasterFor().id'),staleDay=run('day()');clock+=86400000;run(`chooseDisaster(0,'${stale}','${staleDay}')`);assert.equal(run('S.ink'),original.ink+25*(k+1))
 }
 assert.equal(ids.size,7);for(const k of ['owned','team','gold','wins','played','xp','chapter'])assert.deepEqual(json('S.'+k),original[k]);
 clock-=86400000*2;run('chooseDisaster(0)');assert.equal(run('S.ink'),original.ink+175);
 console.log('PASS: browser back/forward, internal screens, dialogs, root stay/exit, direct link, battle loss confirmation, duel lock, Rift checkpoint, 7 UTC mysteries, guest preview, one-time rewards, old saves, clock rollback, unchanged combat stats');
})().catch(e=>{console.error(e);process.exitCode=1});
