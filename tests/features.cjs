'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),noop=()=>{},elem=()=>({dataset:{},classList:{toggle:noop,contains:()=>false},append:noop,querySelector:noop,close(){this.open=false},showModal(){this.open=true},addEventListener:noop});
let clock=Date.UTC(2026,11,22,12);class FixedDate extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}}
const main=elem(),modal=elem(),memory={},ctx=vm.createContext({console,Date:FixedDate,URL,structuredClone,setTimeout:noop,clearTimeout:noop,setInterval:noop,location:new URL('https://oversummoned.com/play'),navigator:{onLine:true},document:{body:elem(),querySelector:s=>({main,dialog:modal})[s]||elem(),querySelectorAll:()=>[],addEventListener:noop},localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v,removeItem:k=>delete memory[k]},OSSound:{play:noop,music:noop,config:()=>({})},scrollTo:noop,addEventListener:noop});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
run('window=this');for(const f of ['public','cards','game','battle','stories','features','command','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',f+'.js'),'utf8'),ctx,{filename:f});
(async()=>{
 await new Promise(r=>setImmediate(r));assert(run('ready'));
 const guest=json('S');
 run("nav('community');practiceCounter('hit')");assert.match(main.innerHTML,/Try Guard/);
 run("practiceCounter('guard');practiceCounter('tag');practiceCounter('hit')");assert.match(main.innerHTML,/Practice again/);assert.deepEqual(json('S'),guest);
 run("practiceCounter('again')");assert.match(main.innerHTML,/Static pursuit/);
 run("bossRush('begin');bossRush('hit');bossRush('hit');bossRush('hit')");assert.match(main.innerHTML,/broke through/);
 run("bossRush('begin');for(const m of ['guard','tag','hit','tag','guard','hit','hit','guard','tag'])bossRush(m)");assert.match(main.innerHTML,/Archive holds/);run("bossRush('exit')");assert.deepEqual(json('S'),guest);
 run("draw(3)");assert.match(modal.innerHTML,/Skip reveal/);assert.equal((modal.innerHTML.match(/class="summonedCard"/g)||[]).length,3);
 const pack=json('S');run("reveal([0],'Replay · Already collected');skipSeal()");assert.deepEqual(json('S'),pack);
 run("write('quickReveal',true);reveal([0],'Replay')");assert(!modal.innerHTML.includes('Skip reveal'));assert.deepEqual(json('S'),pack);
 run("write('quickReveal',false);S=fresh();accountOffline=true;draw(3);draw(3)");assert.equal(run('S.ink'),100);run("S.ink+=100;draw(2)");assert.equal(run('S.stamp'),5);run("S.stamp=0;draw(2,true)");assert.equal(run('new Set(S.owned).size'),10);assert.equal(run('S.ink'),0);assert.match(modal.innerHTML,/twin/);
 run("saveConcept('aurora')");assert.equal(run("read('archiveConcept')"),'aurora');assert.match(run('showroom()'),/Archive medals/); 
 run("S=fresh();accountOffline=false");
 run("nav('showroom')");assert.match(main.innerHTML,/example gallery/);run("archiveToggle(40);archiveSetting('theme','neon')");assert.deepEqual(json('S'),guest);
 run("nav('bonds');openBond('delivery');chooseBond(1)");assert.match(main.innerHTML,/thank-you note/);assert.deepEqual(json('S'),guest);
 run("sharedArchive=parseArchiveLink('#archive=1.40.42.48.0.0');nav('sharedArchive')");assert.match(main.innerHTML,/AI-controlled/);assert.deepEqual(json('sharedArchive.ids'),[40,42,48]);assert.equal(run("parseArchiveLink('#archive=1.40.40.48.0.0')"),null);assert.equal(run("parseArchiveLink('#archive=1.25.42.48.0.0')"),null);assert.equal(run("parseArchiveLink('#archive=1.40.42.48.99.0')"),null);
 run('startArchiveEcho();finish(1)');assert.deepEqual(json('S'),guest);assert.match(main.innerHTML,/No progression rewards/);
 run("accountOffline=true;S=fresh();S.owned=[0,2,3,40,42,48];S.team=[0,2,3];nav('showroom')");
 assert.deepEqual(json('archiveProfile().ids'),[0,2,3]);run('archiveToggle(0);archiveToggle(40);archiveToggle(42)');assert.deepEqual(json('archiveProfile().ids'),[2,3,40]);run("archiveSetting('theme','neon')");assert.equal(run('archiveProfile().theme'),'midnight');run('S.skins.push(2);archiveSetting("theme","jade")');assert.equal(run('archiveProfile().theme'),'jade');
 const url=run('archiveLink(archiveProfile())');assert(!url.includes('@'));assert.deepEqual(json('parseArchiveLink(new URL(archiveLink(archiveProfile())).hash)'),json('archiveProfile()'));assert.equal(run("parseArchiveLink('#archive=<img>')"),null);
 run("nav('bonds');openBond('delivery');chooseBond(0);chooseBond(1)");assert.equal(run('bondLog().delivery'),0);
 run("openBond('wings')");assert.equal(run('bondActive'),'delivery');
 assert.equal(run('new Set(bonds.map(b=>b[0])).size'),12);assert(run('bonds.every(b=>b.length===8&&b[1].length===2&&b[1].every(i=>playable.includes(i))&&b[5]!==b[7])'));
 run("S.owned=playable.slice();for(const b of bonds){openBond(b[0]);chooseBond(1)}");assert.equal(run('Object.keys(bondLog()).length'),12);
 run("S.owned=[0,2,3,40,42,48]");
 // All four rotations unlock a distinct collectible gallery theme, only once.
 const p=json('S');const ids=new Set();
 for(let i=0;i<4;i++){const id=run('activeSeason().id');ids.add(id);run("nav('season');start('season');finish(1)");assert(run("seasonClears().includes('"+id+"')"));assert(run("allowedThemes().some(x=>x[0]==='"+id+"')"));assert.match(main.innerHTML,/New seasonal display theme/);run("start('season');finish(1)");assert(!main.innerHTML.includes('New seasonal display theme'));clock+=604800000}
 assert.equal(ids.size,4);assert.equal(run('seasonClears().length'),4);assert.deepEqual(json('S.team'),p.team);assert.deepEqual(json('S.owned'),p.owned);assert(run('valid(S)'));
 run("S=JSON.parse(JSON.stringify(S));nav('showroom')");assert.equal(run('archiveProfile().theme'),'jade');
 run("nav('shop');previewTheme('star')");assert.match(modal.innerHTML,/The Last Star/);run('close()');assert(run('valid(S)'));assert.match(main.innerHTML,/Supporter style concepts/);assert.equal(run("allowedThemes().some(x=>x[0]==='aurora')"),false);run("previewTheme('aurora')");assert.match(modal.innerHTML,/Aurora Observatory/);run('close()');
 run("nav('community')");assert.match(main.innerHTML,/Sign in to contribute/);run("nav('match')");assert.match(main.innerHTML,/Sign in to play live/);
 // Simulate server replies, not fabricated live metrics. Verify UI actions and queue handoff.
 run("session={user:{id:'qa'}};cloud=true;paused=false;S.team=[0,2,3];rpc=async(op,p,fn)=>{if(fn==='archive_community')return {day:day(),week:day(),pattern:[0,1,2],goal:14,total:op==='solve'?1:0,players:op==='solve'?1:0,mine:op==='solve'?1:0,done:op==='solve',accepted:op==='solve'};if(fn==='archive_matchmaking')return op==='find'?{status:'waiting'}:op==='cancel'?{status:'idle'}:{status:'matched',match:{code:'fixture',pos:1,turn:1,finished:0,sides:[side([0,2,3]),side([1,4,5])],left:120}};throw Error('unexpected')};nav('community')");
 await run('refreshCommunity()');assert.match(main.innerHTML,/0 \/ 14/);run("chooseRaid('guard');chooseRaid('tag');chooseRaid('hit')");assert.equal(run('raidChoices.length'),3);await run('refreshCommunity(true)');assert.match(main.innerHTML,/Today’s seal recorded/);assert.equal(run('raidChoices.length'),0);
 run("nav('match')");await run("queueRequest('find')");assert.match(main.innerHTML,/Looking for a rival/);await run("queueRequest('cancel')");assert.match(main.innerHTML,/Ready to duel/);await run("queueRequest('find')");await run("queueRequest('status')");assert.equal(run('screen'),'live');assert.equal(run('online.code'),'fixture');
 console.log('PASS profiles, private snapshot parser, guest isolation, unranked AI challenges, 12 bonds, 4 rotations and cosmetic unlocks, save round trip, raid/queue UI, existing duel handoff');
})().catch(e=>{console.error(e);process.exitCode=1});
