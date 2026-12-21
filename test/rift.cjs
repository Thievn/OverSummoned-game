const vm=require('vm'), fs=require('fs'), assert=require('assert');
let mem={},elements={},events={};
function el(){return {showModal(){this.open=true},open:false,close(){this.open=false},classList:{toggle(){},add(){},contains(){}},dataset:{},append(){},remove(){},style:{},querySelector:()=>el()}}
let ctx=vm.createContext({assert,console,window:{scrollTo(){},addEventListener(){},OSSound:{music(){},play(){},config(){return {sfx:true}}}},URL,document:{body:el(),querySelector:s=>elements[s]??=el(),querySelectorAll:()=>[],addEventListener:(n,f)=>events[n]=f,createElement:el},localStorage:{getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v,removeItem:k=>delete mem[k]},setInterval(){},setTimeout:f=>f(),clearTimeout(){},navigator:{},location:new URL('https://oversummoned.com/'),confirm:()=>true,structuredClone});
const run=s=>vm.runInContext(s,ctx);
for(const f of ['cards','game','battle','keeper'])run(fs.readFileSync('v2/'+f+'.js','utf8'));
async function click(op,arg=''){await events.click({target:{closest:()=>({dataset:{op,arg:String(arg)}})}});if(elements['#toast']?.textContent?.includes('not '))console.log('toast',elements['#toast'].textContent)}
(async()=>{
assert(run("main.innerHTML.includes('Summon your first')"));await click('pull');await click('starter');assert(run('S.team.length===3'));await click('go','adventure');await click('start',25);
for(let n=0;n<18&&!run('fight.end');n++)await click('move',run('fight.sides[0].energy===2')?'special':'hit');
console.log('First fight',run('fight.end'),run('S.gold'));assert.equal(run('fight.end'),1);
for(let scene of ['heroes','adventure','work','account','shop','summon','home']){await click('go',scene);assert(run('main.innerHTML.length>200'))}
run('S.ink=10000');for(let n=0;n<38;n++){await click('go','summon');await click(run("S.stamp===5")?'over':'pull')}
assert.equal(run('new Set(S.owned).size'),37);
run('S.gold=500');await click('wear',22);assert.equal(run('img(22)'),'/v2/h28.webp');assert.equal(run('H[22].stats[0]'),4);
await click('job',0);run('S.job.end=Date.now()-1');await click('collect');assert(run('S.job===null'));
for(let i=0;i<40;i++){run('inspect('+i+');inspect('+i+',true)')}
for(let k of ['rift0','rift1','rift2','rift3','daily','practice','25','26','27']){for(let n=0;n<100;n++){run('start("'+k+'")');for(let j=0;j<18&&!run('fight.end');j++){let acts=run("['hit','guard',...fight.sides[0].team.map((x,i)=>x.hp&&i!==fight.sides[0].front?'tag'+i:null).filter(Boolean)]");await click('move',run('fight.sides[0].energy===2')?'special':acts[Math.floor(Math.random()*acts.length)])}assert(run('fight.end'))}}
console.log('900 randomized battles pass, collection, jobs, cosmetic and onboarding passed')
})().catch(e=>{console.error(e);process.exitCode=1})