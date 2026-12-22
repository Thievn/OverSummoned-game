'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),noop=()=>{},element=()=>({classList:{toggle:noop},dataset:{},append:noop,close:noop,showModal:noop,querySelector:noop});
let moment=Date.UTC(2026,11,21,23,59),storage={},context,events,main,modal;
class Clock extends Date{constructor(...args){super(...(args.length?args:[moment]))}static now(){return moment}}
const run=s=>vm.runInContext(s,context),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
async function boot(save){
 storage=save?{os_archive_v2:JSON.stringify(save)}:{};main=element();modal=element();events={};
 context=vm.createContext({console,Date:Clock,URL,structuredClone,setInterval:noop,setTimeout:noop,clearTimeout:noop,location:new URL('https://oversummoned.com/play'),navigator:{onLine:true},document:{body:element(),querySelector:s=>({main,dialog:modal})[s]||element(),querySelectorAll:()=>[],addEventListener:(k,f)=>events[k]=f},localStorage:{setItem:(k,v)=>storage[k]=v,getItem:k=>storage[k]??null,removeItem:k=>delete storage[k]},OSSound:{play:noop,music:noop,config:()=>({})},scrollTo:noop,addEventListener:noop});
 run('window=this');for(const f of ['public','cards','game','battle','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',f+'.js'),'utf8'),context,{filename:f});await new Promise(r=>setImmediate(r));assert(run('ready'))
}
(async()=>{
 await boot();const empty=json('S');
 assert.match(run('home()'),/Today’s collision/);assert.match(run('adventure()'),/Build a loaner team/);assert.match(run('adventure()'),/Fight today/);
 const today=json('dailyTeams()');assert.equal(today.flat().length,6);assert.equal(new Set(today.flat()).size,6);
 const pool=json('playable'),daySeed=Math.floor(moment/86400000);assert.deepEqual(today.flat(),Array.from({length:6},(_,i)=>pool[(daySeed+7*i)%50]));
 run("start('daily')");assert.deepEqual(json('fight.sides.map(s=>s.team.map(x=>x.i))'),today);run('finish(1)');assert.equal(run('S.ink'),empty.ink+155);assert.equal(run('S.daily'),run('day()'));
 run("start('daily');finish(1)");assert.equal(run('S.ink'),empty.ink+210);assert.match(run('dailyTease()'),/bonus claimed/);
 moment+=120000;assert.notDeepEqual(json('dailyTeams()'),today);assert.match(run('dailyTease()'),/First win today/);run("start('daily');finish(1)");assert.equal(run('S.ink'),empty.ink+365);
 console.log('PASS guest daily draft, unchanged deterministic teams, first-win reward & UTC rollover');
 await boot();const initial=json('S');run("nav('draft');draftToggle(40);draftToggle(39);draftToggle(52)");assert.deepEqual(json('draftIds'),[40,39,52]);assert(!run('draftToggle(25)'));assert(!run('draftToggle(0)'));assert.deepEqual(json('S'),initial);assert.equal(Object.keys(storage).length,0);
 run('draftToggle(39);draftToggle(42)');assert.deepEqual(json('draftIds'),[40,52,42]);assert(run('validDraft(draftIds)'));assert(!run('validDraft([0,0,2])'));assert(!run('validDraft([0,2,25])'));
 const roster=json('H');run("start('draft')");assert.deepEqual(json('fight.sides[0].team.map(x=>x.i)'),[40,52,42]);assert.equal(run('new Set(fight.sides.flatMap(s=>s.team.map(x=>x.i))).size'),6);assert(run('fight.sides.flatMap(s=>s.team).every(x=>playable.includes(x.i))'));
 for(let i=0;i<18&&!run('fight.end');i++)await run("move(fight.sides[0].energy===2?'special':'hit')");assert(run('fight.end'));assert.deepEqual(json('S.team'),[]);assert.deepEqual(json('S.owned'),[]);assert.equal(run('S.played'),1);assert.deepEqual(json('H'),roster);assert.match(run('main.innerHTML'),/Another rival/);assert.match(run('main.innerHTML'),/Change loaners/);
 const after=json('S');run("start('draft');finish(1);finish(1)");assert.equal(run('S.ink'),after.ink+55);assert.equal(run('S.gold'),after.gold+25);assert.equal(run('S.played'),after.played+1);assert.equal(run('S.xp[40]'),(after.xp[40]||0)+1);
 for(let j=0;j<200;j++){run('draftRandom()');assert(run('validDraft(draftIds)'))}
 console.log('PASS custom loaners: 50 playable options, duplicate & boss rejection, separate owned party, full real battle, ordinary rewards and mastery');
 const legacy={...initial,owned:[0,2,3],team:[0,2,3],ink:888,wins:25,chapter:2,runWins:5,xp:{0:25,2:3,3:10}};await boot(legacy);assert.deepEqual(json('S'),legacy);const saved=JSON.stringify(legacy);
 run("view='All';binderQuery='crabbington'");assert.deepEqual(json('binderIds()'),[42]);run("binderQuery='Raven Requiem'");assert.deepEqual(json('binderIds()'),[40]);run("binderQuery='<img onerror=x>';view='All'");assert.equal(run('binderIds().length'),0);assert(!run('heroes().includes(\'value="<img\')'));
 run("binderQuery='';view='Founders'");assert.equal(run('binderIds().length'),25);run("view='All';binderSort='attack'");assert(run('binderIds().every((i,n,a)=>!n||H[a[n-1]].stats[0]>=H[i].stats[0])'));run("binderSort='health'");assert(run('binderIds().every((i,n,a)=>!n||H[a[n-1]].stats[1]>=H[i].stats[1])'));run("binderSort='name'");assert(run('binderIds().every((i,n,a)=>!n||H[a[n-1]].name.localeCompare(H[i].name)<=0)'));
 assert.equal(run('career().earned'),8);assert.equal(run('career().title'),'Archive Warden');assert.match(run('records()'),/8 \/ 18 medals/);assert.deepEqual(json('S'),legacy);assert.equal(storage.os_archive_v2,saved);
 run('S.owned=playable.slice();S.wins=100;S.chapter=3;S.runWins=15;for(const i of playable)S.xp[i]=25');assert.equal(run('career().earned'),18);assert.equal(run('career().title'),'Living Legend');
 console.log('PASS search & sort, escaped query, all career ranks and retroactive legacy progress; no state mutations');
})().catch(e=>{console.error(e);process.exitCode=1})
