const vm=require('vm'), fs=require('fs'), assert=require('assert');
let mem={},elements={},events={};
function el(){return {showModal(){this.open=true},open:false,close(){this.open=false},classList:{toggle(){},add(){},contains(){}},dataset:{},append(){},remove(){},style:{},querySelector:()=>el()}}
let ctx=vm.createContext({assert,console,window:{scrollTo(){},addEventListener(){},OSSound:{music(){},play(){},config(){return {sfx:true}}}},URL,document:{body:el(),querySelector:s=>elements[s]??=el(),querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,createElement:el},localStorage:{getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v,removeItem:k=>delete mem[k]},setInterval(){},setTimeout:f=>f(),clearTimeout(){},navigator:{},location:new URL('https://oversummoned.com/'),confirm:()=>true,structuredClone});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['cards','game','battle','keeper'])run(fs.readFileSync('v2/'+f+'.js','utf8'));
async function click(op,arg=''){await events.click({target:{closest:()=>({dataset:{op,arg:String(arg)}})}});if(elements['#toast']?.textContent?.includes('not '))console.log('toast',elements['#toast'].textContent)}
run(`const w=2972;
for(let k=0;k<60;k++){
 let {seed,ids}=challengeFor(w+k);
 let paths=0,wins=0;
 function visit(step,perks,chain){
  let s=side(ids),foe=side(routeFor(seed)[step]);s.perks=perks;if(perks.includes('spark'))s.energy=1;
  let result=0;
  for(let t=1;t<=18&&!result;t++)result=soloResolve([s,foe],[s.energy===2?'special':'hit',foe.energy===2?'special':t%4===0?'guard':'hit'],t).end;
  if(step===4){paths++;if(chain&&result===1)wins++;return}
  let choices=optionsFor({week:w+k,step,seed,perks});assert.equal(new Set(choices).size,3);
  for(let p of choices)visit(step+1,[...perks,p],chain&&result===1)
 }
 visit(0,[],true);assert.equal(paths,81);assert(wins>=12)
}
`);
run(`
assert.equal(weekNumber(Date.parse('2026-12-21T00:00:00Z')),weekNumber(Date.parse('2026-12-20T23:59:59Z'))+1);
{
 const week=weekNumber(),r={week,turns:38};
 fight={};weeklyResult(r);assert.equal(S.ink,550);
 weeklyResult({...r,turns:41});assert.equal(S.ink,550);assert.equal(S.weekRecord.turns,38);
 weeklyResult({...r,turns:36});assert.equal(S.weekRecord.turns,36);
 weeklyResult({...r,week:week-1,turns:30});assert.equal(S.weekRecord.turns,36);assert.equal(S.ink,550);
 fight=null;S=fresh()
}
`);
run(`
assert.equal(traitKeys.length,H.length);
for(const i of range(40))assert(traitText(i).length>8);
{
 const pair=[side([36,39]),side([31])];
 pair[0].energy=2;pair[0].team[0].hp=1;
 soloResolve(pair,['special','hit'],1);
 assert.equal(pair[1].team[0].hp,1);assert.equal(pair[0].team[0].hp,1);assert(pair[0].team[1].used);
 soloResolve(pair,['hit','hit'],2);assert.equal(pair[0].front,1)
}
{
 const pair=[side([31]),side([0])];
 pair[0].energy=2;soloResolve(pair,['special','guard'],1);
 assert.equal(pair[0].energy,1);assert.equal(pair[1].energy,0)
}
{
 const pair=[side([0]),side([27])];
 for(let t=1;t<=3;t++){
 pair[0].energy=2;soloResolve(pair,['special','guard'],t);
 assert.equal(strikeValue(pair[0],t),Math.min(6,2+2*t))
 }
 assert.equal(pair[1].team[0].hp,30)
}
{
 const pair=[side([25]),side([23])];
 pair[0].energy=2;soloResolve(pair,['special','guard'],1);
 assert.equal(pair[0].tide,2);let start=current(pair[1]).hp;
 for(let t=2;t<=4;t++)soloResolve(pair,['guard','guard'],t);
 assert.equal(start-current(pair[1]).hp,2)
}
{
 const pair=[side([28]),side([3,2])];
 pair[0].energy=2;soloResolve(pair,['special','guard'],1);
 assert(pair[1].frozen);soloResolve(pair,['guard','tag1'],2);
 assert.equal(pair[1].energy,1);assert(!pair[1].frozen);assert.equal(current(pair[0]).hp,11)
}
{
 const pair=[side([20]),side([33])];pair[0].team[0].hp=1;soloResolve(pair,['hit','hit'],1);assert.equal(current(pair[0]).hp,0)
}
for(let i=0;i<H.length;i++)for(let j=0;j<H.length;j++){
 let pair=[side([i]),side([j])];pair.forEach(s=>s.energy=2);
 const outcome=soloResolve(pair,['special','special'],1);
 for(let s of pair){assert([0,1,2].includes(s.energy));assert(current(s).hp>=0&&current(s).hp<=H[current(s).i].stats[1])}
 assert([0,1,2,3].includes(outcome.end))
}
`);
(async()=>{
 await click('go','expedition');
 await click('crew',1);
 run('S.expedition.seed=1000');await click('gate');
 await click('move','hit');await click('pauseRun');
 assert.equal(run('screen'),'expedition');
 const saved=run('JSON.stringify(S.expedition.match.sides)');
 run('S=read(localKey)');await click('gate');assert.equal(run('fight.turn'),2);assert.equal(run('JSON.stringify(fight.sides)'),saved);
 run('finish(2)');assert(!run('S.expedition.retry'));await click('go','expedition');await click('gate');run('finish(2)');assert(!run('getRun()'));
 for(let attempt=0;attempt<25&&!run('S.runWins');attempt++){
  await click('go','expedition');await click('crew',1);run('S.expedition.seed='+(1000+attempt));
  for(let i=0;i<6&&run('getRun()');i++){
   await click('gate');assert.equal(run('screen'),'fight');
   for(let t=0;t<18&&!run('fight.end');t++)await click('move',run('fight.sides[0].energy===2')?'special':'hit');
   assert(run('fight.end'));
   if(!run('getRun()'))break;
   await click('go','expedition');
   if(run("getRun().phase==='choose'")){
    let opts=run('optionsFor(getRun())');assert.equal(new Set(opts).size,3);
    await click('relic','bogus');assert(run("getRun().phase==='choose'"));
    await click('relic',['blade','flare','spark','ember','veil','spring','thorn','bastion','relay'].find(x=>opts.includes(x)));
    assert.equal(run('getRun().step'),run('getRun().perks.length'))
   }
  }
 }
 assert.equal(run('S.runWins'),1);assert.equal(run('S.runBest'),5);assert(run('S.skins.includes(4)'));
 assert(run('valid(S)'));assert(run('main.innerHTML.includes("Riftbreaker!")'));
 await click('skin',4);assert.equal(run('S.skin'),4);assert(!run('getRun()'));
 console.log('All 1600 special pairs, key traits, checkpoint reload, retry, five gates, relics and cosmetic passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
