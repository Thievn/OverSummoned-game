'use strict';
// Optional training AI: commits a readable legal move before the player's action.
// Actual resolution uses the existing solo engine. No campaign/Rift/duel changes.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),noop=()=>{},elem=()=>({dataset:{},classList:{toggle:noop,contains:()=>false},append:noop,close:noop,showModal:noop,querySelector:noop});
const memory={},main=elem(),modal=elem(),ctx=vm.createContext({console,URL,structuredClone,setTimeout:noop,clearTimeout:noop,setInterval:noop,location:new URL('https://oversummoned.com/play'),navigator:{onLine:true},document:{body:elem(),querySelector:s=>({main,dialog:modal})[s]||elem(),querySelectorAll:()=>[],addEventListener:noop},localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v,removeItem:k=>delete memory[k]},OSSound:{play:noop,music:noop,config:()=>({})},scrollTo:noop,addEventListener:noop});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
run('window=this');for(const f of ['public','cards','game','battle','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',f+'.js'),'utf8'),ctx,{filename:f});
(async()=>{
 await new Promise(r=>setImmediate(r));assert(run('ready'));
 run("draftIds=[0,2,3]");assert.match(run('draftSelection()'),/Tactical rival/);assert.match(run('draftSelection()'),/Practice/);
 const base=json('S');run("start('tactical')");assert.equal(run('mode'),'tactical');assert.equal(run('new Set(fight.sides.flatMap(s=>s.team.map(x=>x.i))).size'),6);assert.deepEqual(json('fight.sides[0].team.map(x=>x.i)'),[0,2,3]);assert.match(run('arena()'),/Tactical · Round 1/);
 assert.deepEqual(json('S'),base);
 const retreat=json(`(()=>{let sides=[side([36,39,28]),side([0,2,3])];sides[0].energy=2;sides[1].team[0].hp=2;let a=tacticalIntent(sides,2);return {a,desc:incomingIntent(sides[1],{ai:a,turn:2}),same:tacticalIntent(sides,2)}})()`);
 assert.match(retreat.a,/tag[12]/);assert.match(retreat.desc,/Tag .*damage · Block 1/);assert.equal(retreat.same,retreat.a);
 assert.equal(run(`(()=>{let sides=[side([36]),side([0])];sides[0].energy=2;sides[1].team[0].hp=6;return tacticalIntent(sides,2)})()`),'guard');
 assert.equal(run(`(()=>{let sides=[side([36]),side([0])];sides[1].energy=2;return tacticalIntent(sides,1)})()`),'special');
 const simulation=json(`(()=>{let stats={hit:0,guard:0,special:0,tag:0,ends:[0,0,0,0]};for(let n=0;n<700;n++){const teams=shuffled(playable),sides=[side(teams.slice(0,3)),side(teams.slice(3,6))];for(let t=1;t<=18;t++){const b=tacticalIntent(sides,t);if(!['hit','guard','special','tag0','tag1','tag2'].includes(b))throw Error('bad move');if(b==='special'&&sides[1].energy!==2)throw Error('bad energy');if(tag(b)&&(!sides[1].team[+b[3]]?.hp||+b[3]===sides[1].front))throw Error('bad tag');stats[tag(b)?'tag':b]++;const a=sides[0].energy===2?'special':'hit';const z=soloResolve(sides,[a,b],t);if(sides.some(s=>s.energy<0||s.energy>2||s.team.some(x=>x.hp<0||x.hp>H[x.i].stats[1])))throw Error('bad state');if(z.end){stats.ends[z.end]++;break}if(t===18)throw Error('unresolved')} }return stats})()`);
 for(const k of ['hit','guard','special','tag'])assert(simulation[k]>0,k);
 assert.equal(simulation.ends.slice(1).reduce((a,b)=>a+b),700);
 // Run the public move flow to completion, including the preview and normal payout.
 for(let n=0;n<18&&!run('fight.end');n++)await run("move(fight.sides[0].energy===2?'special':'hit')");
 assert(run('fight.end'));assert.equal(run('S.played'),base.played+1);assert.deepEqual(json('S.owned'),base.owned);assert.deepEqual(json('S.team'),base.team);assert.match(run('main.innerHTML'),/Change loaners/);
 run("S.wins=5;start('tactical');finish(1)");assert.equal(run('S.wins'),5);assert.match(run('main.innerHTML'),/Guest reward limit reached/);
 // No tactical intent in other game modes, including all persisted gauntlets.
 for(const m of ['draft','daily','showcase','gauntlet','practice','25']){run(`mode='${m}';fight={sides:[side([36]),side([0,2,3])],turn:4,end:0};plan()`);assert.equal(run('fight.ai'),'guard',m);run('fight.sides[1].energy=2;plan()');assert.equal(run('fight.ai'),'special',m)}
 console.log('PASS 700 tactical simulations, valid and visible AI moves, guest cap, ordinary practice/campaign/Rift AI unchanged',simulation)
})().catch(e=>{console.error(e);process.exitCode=1})
