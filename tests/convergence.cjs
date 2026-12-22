'use strict';
// Run with node tests/convergence.cjs from the repository root.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),noop=()=>{},elem=()=>({classList:{toggle:noop},dataset:{},append:noop,close:noop,showModal:noop,querySelector:noop});
const storage={},main=elem(),modal=elem(),listeners={};
let moment=Date.UTC(2026,11,21,12);
class Clock extends Date{constructor(...a){super(...(a.length?a:[moment]))}static now(){return moment}}
const ctx=vm.createContext({console,Date:Clock,URL,structuredClone,setInterval:noop,setTimeout:noop,clearTimeout:noop,location:new URL('https://oversummoned.com/play'),navigator:{onLine:true},document:{body:elem(),querySelector:s=>({main,dialog:modal})[s]||elem(),querySelectorAll:()=>[],addEventListener:(k,f)=>listeners[k]=f},localStorage:{setItem:(k,v)=>storage[k]=v,getItem:k=>storage[k]??null,removeItem:k=>delete storage[k]},OSSound:{play:noop,music:noop,config:()=>({})},scrollTo:noop,addEventListener:noop});
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'));
run('window=this');
for(const file of ['public','cards','game','battle','keeper'])vm.runInContext(fs.readFileSync(path.join(root,'v2',file+'.js'),'utf8'),ctx,{filename:file});
(async()=>{
 // Full-game regression fixture: limits are covered in tests/trial.cjs.
 run('accountOffline=true');
 assert.equal(run('playable.length'),50);assert.equal(run('H.length'),53);assert.equal(run('signatures.length'),53);assert.equal(run('traitKeys.length'),53);
 assert.equal(run('new Set(H.map(h=>h.id)).size'),53);assert.equal(run('new Set(convergenceCrews.flat()).size'),13);
 assert.equal(run("view='Convergence';heroes().match(/class=\"mastery\"/g).length"),13);
 assert.equal(run("view='Rift';heroes().match(/class=\"mastery\"/g).length"),12);
 const newIds=json('H.slice(40).map(h=>h.id)');
 for(let i=40;i<53;i++){
  assert.equal(run('portraitId('+i+')'),i+4);assert(fs.existsSync(path.join(root,'v2','h'+(i+4)+'.webp')));
  assert(fs.existsSync(path.join(root,'v2','actors'+Math.floor((i+4)/4)+'.webp')));
  assert(fs.existsSync(path.join(root,'heroes',newIds[i-40]+'.html')));
  assert(run('traitText('+i+').length>0'));
  for(const a of ['hit','guard','special','tag1']){
    const result=json(`(()=>{const sides=[side([${i},0]),side([36,2])];sides.forEach(s=>s.energy=2);return soloResolve(sides,['${a}','special'],1)})()`);
    assert([0,1,2,3].includes(result.end))
  }
 }
 const old=json('fresh()');Object.assign(old,{owned:[0,2,3,8],team:[0,2,3],ink:888,gold:254,wins:43,played:55,chapter:1,xp:{0:2}});
 run('S='+JSON.stringify(old));
 assert(run('valid(S)'));assert.deepEqual(json('S'),old);assert.equal(run("claimContract('wins')"),false);
 const originalPool=Array.from({length:40},(_,i)=>i).filter(i=>i<25||i>=28);
 for(const seed of [0,4,532,95222,999999]){
  const group=(off,n)=>Array.from({length:n},(_,j)=>originalPool[(seed+off+j*11)%37]);
  assert.deepEqual(json('routeFor('+seed+')'),[group(0,2),[25,...group(3,1)],group(4,3),[26,...group(9,1)],[27,...group(6,1)]])
 }
 run("createRun(1);enterGate();finish(1)");assert.equal(run('S.contracts.gates'),1);assert.equal(run('S.contracts.wins'),1);
 run("start('convergence4');finish(1)");assert.equal(run('S.contracts.wins'),2);const ink=run('S.ink');
 assert(run("claimContract('wins')"));assert(!run("claimContract('wins')"));assert.equal(run('S.ink'),ink+100);
 assert(run("claimContract('gates')"));assert(!run("claimContract('gates')"));
 run("start('convergence0');finish(3)");assert(run("claimContract('activity')"));assert(!run("claimContract('activity')"));
 run('S=JSON.parse(JSON.stringify(S))');assert(!run("claimContract('wins')"));
 moment+=86400000;assert.equal(run('dailyLedger().wins'),0);assert(!run("claimContract('wins')"));
 run('S.owned=playable.slice()');assert(run('valid(S)'));assert.equal(run('collectionCount()'),50);
 for(const m of [10,25,37,50]){assert(run('claimMilestone('+m+')'));assert(!run('claimMilestone('+m+')'))}
 assert.equal(run('milestones.every(([m])=>S.milestones.includes(m))'),true);
 for(let j=0;j<5;j++){run("start('convergence"+j+"')");assert.equal(run('fight.sides[0].team.length'),3);assert.equal(run('fight.sides[1].team.length'),3)}
 const sql=fs.readFileSync(path.join(root,'supabase/migrations/20261221210000_convergence_roster.sql'),'utf8');
 const db=JSON.parse(sql.match(/stats jsonb:='([^']+)'/)[1]);assert.deepEqual(db,json("H.map(h=>h.rarity==='boss'?null:h.stats)"));assert(sql.includes("jsonb_array_length(data->'owned')>50"));
 const map=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');for(const id of newIds)assert(map.includes('https://oversummoned.com/heroes/'+id+'</loc>'));
 console.log('PASS: 50 cards, artwork and public links; all Convergence teams, new traits and specials; legacy save and checkpoint routes; daily reset/claims and one-time collection rewards; matching database stats.')
})().catch(e=>{console.error(e);process.exitCode=1});
