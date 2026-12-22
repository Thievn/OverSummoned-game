'use strict';
const track=(event,fields={})=>{if(typeof window.gtag==='function')window.gtag('event',event,fields)};
const $=s=>document.querySelector(s), main=$('main'),modal=$('dialog'), sound=window.OSSound,
esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
pick=a=>a[Math.floor(Math.random()*a.length)],day=()=>new Date().toISOString().slice(0,10),
range=n=>Array.from({length:n},(_,i)=>i),
button=(text,op,arg='',cls='')=>'<button class="'+cls+'" data-op="'+op+'" data-arg="'+esc(arg)+'">'+text+'</button>',
go=(text,to,cls)=>button(text,'go',to,cls),
title=(small,big)=>'<div class="eyebrow">'+small+'</div><h1>'+big+'</h1>',
box=(text,cls='')=>'<section class="panel '+cls+'">'+text+'</section>',
pic=i=>'<img class="portrait" src="'+img(i)+'" alt="'+esc(H[i].name)+'">',
name=i=>H[i].name.split(/[, ]/)[0], now=()=>Date.now(),
fresh=()=>({owned:[],team:[],ink:400,gold:0,wins:0,played:0,chapter:0,stamp:0,skin:0,skins:[0],job:null,bonus:'',daily:'',pulls:0,fav:[],xp:{}}),
key='os_archive_v2',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},
write=(k,val)=>{try{localStorage.setItem(k,JSON.stringify(val))}catch{toast('Device storage unavailable. Play will not persist.')}};
let offlineRev=null,accountOffline=false,trialImportPending=false;let S=read(key)||fresh(),screen='home',fight=null,mode='',timer,lock=false,view='All',online=null,install,session,owner=false,rev=0,cloud=false,paused=false,ready=false,dirty=false,saving=false,localKey=key,notice='',news=true;
const client=window.supabase?.createClient(endpoint,publicKey);
function toast(s){const el=$('#toast');(modal.open?modal:document.body).append(el);el.textContent=s;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3600)}
function pop(html){sound?.stopSpeech?.();document.body.append($('#toast'));modal.innerHTML=button('×','close','','close')+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){
 sound?.stopSpeech?.();
 modal.close();
 if(exitPending){exitPending=false;restoreAppEntry()}
}
// Guest limits are local UX gates; authenticated RPCs remain the authority for cloud saves and duels.
const TRIAL_HEROES=5,TRIAL_WINS=5;
const fullAccess=()=>cloud||accountOffline;
const trialRooms=()=>Math.max(0,TRIAL_HEROES-collectionCount());
const trialRewards=()=>fullAccess()||S.wins<TRIAL_WINS;
const trialCleared=()=>Number(S.runBest)>=1||Number(S.runWins)>0;
function unlock(reason='Save your collection and explore the full game.'){
 pop('<div class="unlockMark">✦</div><div class="eyebrow">Open beta · Free to play</div><h2>Your adventure is just beginning.</h2><p>'+esc(reason)+'</p><p>Keep your trial heroes and progress on a new account in this browser. More summons, campaign chapters, full Rift Runs, jobs, cosmetics and friend duels are free to unlock.</p><div class="unlockActions">'+go('Create free account / sign in','account','primary')+button('Keep exploring','close')+'</div>')
}
function betaPass(){
 if(fullAccess())return '<section class="betaPass betaMember"><div><b>✦ Open beta</b> · Free to play</div><small>New content and balance may change as the Archive grows.</small></section>';
 return '<section class="betaPass"><div><div class="eyebrow">✦ Open beta · Free to play</div><h2>Your guest pass</h2><p>Try the battles, recruit five heroes and explore the first chapter. Create a free account to save online and unlock the rest.</p><div class="trialCounters"><span><b>'+Math.min(TRIAL_HEROES,collectionCount())+' / '+TRIAL_HEROES+'</b> trial heroes</span><span><b>'+Math.min(TRIAL_WINS,S.wins)+' / '+TRIAL_WINS+'</b> rewarded wins</span></div><small>Features may change during beta. Existing local progress is kept.</small></div>'+go('Unlock full game · Free','account','primary')+'</section>'
}
function bar(){
 $('#balance').innerHTML='<b>✦ '+S.ink+'</b> <span>● '+S.gold+'</span>';
 $('#account').textContent=session?(paused?'Paused':cloud?(saving?'Saving…':dirty?'Retry sync':'Account'):'Local'):(accountOffline?'Offline account':'Guest trial');
 document.body.dataset.skin=S.skin;
 document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.arg===screen))
}
function save(){write(localKey,S);if(!cloud&&localKey!==key&&offlineRev!==null)write(localKey+'-pending',offlineRev);if(cloud){dirty=true;write(localKey+'-pending',rev);sync()}bar()}
async function rpc(op,p={},fn='archive_api'){
 if(!client)throw Error('Online features unavailable. Check your connection.');
 const {data,error}=await client.rpc(fn,{op,p});if(error)throw Error(error.message);return data
}
async function sync(){
 if(saving||!dirty||!cloud||paused)return;
 saving=true;bar();
 try{while(dirty){dirty=false;let reply=await rpc('save',{rev,state:structuredClone(S)});rev=reply.revision;write(localKey+'-rev',rev);if(trialImportPending){write(key+'-imported',session.user.id);trialImportPending=false}if(!dirty)localStorage.removeItem(localKey+'-pending')}}catch(e){dirty=true;toast('Saved locally. '+e.message)}finally{saving=false;bar()}
}
window.addEventListener('online',sync);
// Same-document history is shared by browsers and installed PWAs. A single root
// entry gives Back a useful in-app destination, not an endless history trap.
const appScreens=['home','summon','heroes','adventure','expedition','work','draft','records','fight','live','account','admin','shop','stories','disaster','showroom','sharedArchive','bonds','season','community','match'];
let navEntry=null,exitPending=false;
function routeState(s){return s?.osArchiveNav===1&&Number.isSafeInteger(s.depth)&&s.depth>=0&&appScreens.includes(s.screen)}
function recordAppRoute(to,back=false){
 if(typeof history==='undefined'||!history.pushState||!history.replaceState)return;
 const current=history.state;
 try{
  if(!navEntry){
   if(!routeState(current)){
    history.replaceState({osArchiveNav:1,depth:0,screen:'home'},'');
    navEntry={osArchiveNav:1,depth:1,screen:to};history.pushState(navEntry,'');
   }else{
    navEntry={osArchiveNav:1,depth:Math.max(1,current.depth),screen:to};
    if(current.depth===0)history.pushState(navEntry,'');else history.replaceState(navEntry,'');
   }
  }else if(routeState(current)&&current.depth===0){
   navEntry={osArchiveNav:1,depth:1,screen:to};history.pushState(navEntry,'');
  }else if(back&&routeState(current)&&current.depth>0){
   navEntry={...current,screen:to};history.replaceState(navEntry,'');
  }else if(to!==navEntry.screen){
   navEntry={osArchiveNav:1,depth:navEntry.depth+1,screen:to};history.pushState(navEntry,'');
  }
 }catch{navEntry=null}
}
function restoreAppEntry(){
 if(!navEntry||typeof history==='undefined')return;
 try{history.pushState(navEntry,'')}catch{navEntry=null}
}
function leaveArchive(){
 if(!exitPending)return;
 exitPending=false;modal.close();
 // No previous document in many standalone installations. Leave using the OS;
 // keep the root entry as-is so another Back is never forcibly intercepted.
 history.back();
 toast('Use your device controls to close the app if no previous page is available.');
}
function appBack(e){
 if(!ready||!navEntry||!routeState(e.state))return;
 const target=e.state;
 if(exitPending){exitPending=false;modal.close()}
 if(lock||modal.open){restoreAppEntry();if(modal.open)close();return}
 if(target.depth===0&&screen==='home'){
  exitPending=true;pop('<h2>Leave OverSummoned?</h2><p>Your saved progress stays in the Archive. You can also close the app using your device controls.</p><div class="unlockActions">'+button('Stay and play','close','','primary')+button('Leave game','leaveArchive')+'</div>');return
 }
 let to=target.screen;
 // Never resurrect a completed battle or a stale online room from history.
 if(to==='fight'||to==='live')to='adventure';
 if(target.depth===0){restoreAppEntry();to='home'}
 if(screen==='fight'&&fight&&!fight.end&&mode!=='gauntlet'&&to!=='fight'||screen==='live'&&online&&!online.finished&&online.sides.length===2&&to!=='live'){
  if(target.depth>0)restoreAppEntry();
  nav(to);return
 }
 nav(to,true)
}
window.addEventListener('popstate',appBack);
modal.addEventListener?.('cancel',e=>{if(exitPending){e.preventDefault();close()}});
function nav(to,back=false){
 if(screen==='fight'&&fight&&!fight.end&&mode==='gauntlet'&&to!=='fight'){checkpoint();fight=null;mode=''}
 if(screen==='live'&&online&&!online.finished&&to!=='live'&&online.sides.length===2){toast('Finish or forfeit this duel before leaving.');return}if(screen==='fight'&&fight&&!fight.end&&to!=='fight'){pop('<h2>Leave battle?</h2><p>'+(mode==='echo'?'This roster challenge has no progression rewards.':'This will count as a loss.')+'</p>'+button(mode==='echo'?'Leave challenge':'Concede','concede',to,'primary')+button('Keep fighting','close'));return}
 if(screen==='match'&&to!=='match'&&typeof leaveQueue==='function')leaveQueue();
 close();recordAppRoute(to,back);screen=to;bar();window.scrollTo(0,0);if(!['admin','account'].includes(to))track('archive_screen',{screen:to});
 if(to==='fight'&&[25,26,27].includes(+mode))sound?.say?.(null,null,+mode===27?'smudge.32.brenda':'smudge.31.boss');
 sound?.music(to==='fight'&&([25,26,27].includes(+mode)||mode==='gauntlet'&&fight.sides[1].team.some(x=>H[x.i].rarity==='boss'))?'boss':['fight','live'].includes(to)?'rift':['heroes','summon','shop','work','draft','records'].includes(to)?'vault':'home');render()
}
function render(){
 if(typeof stopCommandMap==='function')stopCommandMap();
 bar();main.className=screen;document.body.classList.toggle('commandMode',screen==='admin'&&!!owner&&!!session);document.body.classList.toggle('combat',screen==='fight'||screen==='live');
 main.innerHTML=({home,summon,heroes,adventure,expedition,work,draft,records,fight:arena,live:liveRoom,account,admin,shop,stories:typeof storyJourney==='function'?storyJourney:home,disaster:typeof disasterScene==='function'?disasterScene:home,showroom:typeof showroom==='function'?showroom:home,sharedArchive:typeof sharedShowroom==='function'?sharedShowroom:home,bonds:typeof bondsScene==='function'?bondsScene:home,season:typeof seasonScene==='function'?seasonScene:home,community:typeof communityScene==='function'?communityScene:home,match:typeof matchScene==='function'?matchScene:home}[screen]||home)();
 tick();if(typeof mountCommandMap==='function')mountCommandMap()
}
function radio(){
 let on=sound.config().music,nowPlaying=sound.current?.();
 return '<div class="player"><div><div class="eyebrow">Rift Radio · Auto rotation</div><b>'+(!on?'Music off':sound.names?.[nowPlaying]||'Pick a theme')+'</b></div><div class="tracks">'+button('⏭ Next track','radioNext','','nextTrack')+Object.entries(sound.names||{}).map(([id,label])=>button((nowPlaying===id&&on?'Ⅱ ':'▶ ')+label,'radio',id,nowPlaying===id&&on?'current':'')).join('')+'</div>'
}

// Phase II: additive optional fields, so pre-Convergence saves require no reset.
const contracts=[['wins','Win two solo battles',2,100],['gates','Clear one Rift gate',1,75],['activity','Recruit a hero or finish three solo battles',3,50]];
const milestones=[[10,100,'Curator'],[25,200,'Archivist'],[37,250,'Rift Historian'],[50,500,'Grand Curator']];
function dailyLedger(){
 const d=S.contracts;
 if(!d||d.day!==day())return {day:day(),wins:0,gates:0,activity:0,claimed:[]};
 const n=k=>Number.isSafeInteger(d[k])?Math.max(0,Math.min(3,d[k])):0;
 return {day:day(),wins:n('wins'),gates:n('gates'),activity:n('activity'),claimed:Array.isArray(d.claimed)?d.claimed.filter(k=>contracts.some(c=>c[0]===k)):[]}
}
function contractEvent(k,n=1){const d=dailyLedger();d[k]=Math.min(3,(d[k]||0)+n);S.contracts=d}
function claimContract(k){
 if(!fullAccess())return false;
 const q=contracts.find(c=>c[0]===k),d=dailyLedger();
 if(!q||d.claimed.includes(k)||d[k]<q[2])return false;
 d.claimed.push(k);S.contracts=d;S.ink+=q[3];return true
}
function collectionCount(){return new Set(S.owned.filter(i=>playable.includes(i))).size}
function claimMilestone(n){
 if(!fullAccess())return false;
 const m=milestones.find(x=>x[0]===n),claimed=Array.isArray(S.milestones)?S.milestones:[];
 if(!m||claimed.includes(n)||collectionCount()<n)return false;
 S.milestones=[...claimed,n];S.ink+=m[1];return true
}
function collectionGoals(){
 const n=collectionCount(),claimed=Array.isArray(S.milestones)?S.milestones:[];
 return box('<div class="row spread"><h2>Collection milestones</h2><b>'+n+' / '+playable.length+'</b></div><div class="meter"><i style="width:'+100*n/playable.length+'%"></i></div><div class="goalGrid">'+milestones.map(([at,ink,label])=>'<article><b>'+label+'</b><small>'+at+' heroes · '+ink+' ink</small>'+(claimed.includes(at)?'<small>✓ Claimed</small>':n>=at?(fullAccess()?button('Claim','milestone',at,'primary'):go('Unlock','account','link')):'<small>'+Math.max(0,at-n)+' to go</small>')+'</article>').join('')+'</div>','goals')
}
function dailyContracts(){
 const d=dailyLedger();
 return box('<div class="row spread" id="dailyContracts"><h2>Daily contracts</h2><small>Resets 00:00 UTC</small></div><p>'+(fullAccess()?'Play at your own pace. Earn extra ink for things you already do.':'Preview your contracts. Claim extra ink when you unlock a free account.')+'</p>'+contracts.map(([k,label,at,ink])=>'<div class="contract"><div><b>'+label+'</b><small>'+Math.min(at,d[k])+' / '+at+' · '+ink+' ink</small><div class="meter"><i style="width:'+Math.min(100,100*d[k]/at)+'%"></i></div></div>'+(d.claimed.includes(k)?'<small>✓ Claimed</small>':d[k]>=at?(fullAccess()?button('Claim','contract',k,'primary'):go('Unlock','account','link')):go('Go',k==='gates'?'expedition':'adventure','link'))+'</div>').join(''),'goals')
}

// Derived onboarding: never mint currency, create new unlock flags, or reset old saves.
function adventureGuide(){
 const n=collectionCount(),member=fullAccess(),gate=trialCleared(),chapter=S.chapter>=1;
 const steps=[
  ['Recruit a crew',n>=3],['Win a battle',S.wins>=1],
  ['Beat Chapter I',chapter],['Clear a Rift gate',gate]
 ];
 const done=steps.filter(([,complete])=>complete).length;
 let heading,detail,action;
 if(n<3){
  heading='Assemble your first crew';detail='Kevin, Marco and Maya are free. Open the starter pack and take them into battle.';
  action=button('Open free starter pack','starter','','primary')
 }else if(S.wins<1){
  heading='Win your first battle';detail='Try your own team in Rome or borrow a crew with a special ready.';
  action=button('Enter first battle','start','showcase','primary')
 }else if(!chapter){
  heading='Challenge Chapter I';detail='Take your own crew to Rome and defeat the first campaign boss.';
  action=go('Campaign','adventure','primary')
 }else if(!gate){
  heading='Explore the Rift';detail='Borrow a crew, clear the first gate and discover the Rift Run.';
  action=go('Enter the Rift','expedition','primary')
 }else if(!member){
  heading='Make the Archive yours';detail='Your first adventure is complete. Keep your heroes and open every gate with a free account.';
  action=go('Unlock full game · Free','account','primary')
 }else{
  const d=dailyLedger(),claimed=Array.isArray(S.milestones)?S.milestones:[];
  if(S.job&&now()>=S.job.end){heading='Smudge has returned';detail='Collect your field assignment haul.';action=go('Collect your haul','work','primary')}
  else if(contracts.some(([k,,at])=>d[k]>=at&&!d.claimed.includes(k))){heading='Contract ready';detail='Claim extra ink for completed daily contracts.';action=button('See contracts','scrollContracts','','primary')}
  else if(milestones.some(([at])=>n>=at&&!claimed.includes(at))){heading='Milestone reached';detail='Your growing collection has earned a reward.';action=go('Open hero binder','heroes','primary')}
  else if(S.bonus!==day()){heading='Today’s free ink';detail='Pick up 100 ink and choose your next challenge.';action=button('Claim 100 ink','gift','','primary')}
  else if(getRun()){heading='Continue your Rift Run';detail='Your current expedition is waiting for you.';action=go('Resume run','expedition','primary')}
  else if(S.chapter<3){heading='Challenge the next boss';detail='Clear the remaining campaign chapters with your own crew.';action=go('Campaign','adventure','primary')}
  else if(S.daily!==day()){heading='Today’s collision';detail='Win with today’s loaner team for bonus ink.';action=button('Fight today','start','daily','primary')}
  else if(n<playable.length&&(S.ink>=100||S.stamp>=5)){heading='A new arrival awaits';detail='Add a hero to your collection at the summoning desk.';action=go('Summon','summon','primary')}
  else {heading='Try a new Rift team';detail='Experiment with all 50 heroes in the free loaner lab.';action=go('Rift Lab','draft','primary')}
 }
 return '<section class="adventureGuide"><div><div class="eyebrow">'+(done===4&&member?'Next adventure':'First adventure · '+done+' / 4')+'</div><h2>'+heading+'</h2><p>'+detail+'</p></div>'+action+
 (done<4||!member?'<ol class="guideSteps" aria-label="First adventure checklist">'+steps.map(([label,complete],i)=>'<li class="'+(complete?'complete':'')+'"><span aria-hidden="true">'+(complete?'✓':i+1)+'</span><b>'+label+'</b></li>').join('')+'</ol>':'')+'</section>'
}
function home(){
 const n=collectionCount(),first=n===0,ready=S.team.length===3,pendingRun=getRun();
 const run=pendingRun&&(fullAccess()||(!trialCleared()&&!pendingRun.week&&!pendingRun.step&&pendingRun.phase!=='choose'))?pendingRun:null;
 const crew=ready?S.team:[0,2,3];
 const action=run?go('Resume Rift Run','expedition','primary'):first?button('Open free starter pack','starter','','primary'):!ready?(n<3?button('Complete your team','starter','','primary'):go('Choose your team','heroes','primary')):!S.chapter?button('Fight in Rome','start',25,'primary'):go('Battle hall','adventure','primary');
 const headline=run?'Rift <i>Run</i>':first?'Worlds <i>collide.</i>':!S.chapter?'Rome <i>awaits.</i>':'Your <i>Archive</i>';
 const intro=run?'Gate '+(run.step+1)+' of 5 · Your progress is saved.':first?'Recruit a courier, a medic and an office worker. Then take on a god beneath Rome.':!S.chapter?'Take your team into Chapter I. Charge two stars to unleash a special.':n+' of 50 heroes recruited · '+S.wins+' victories';
 const cardRow='<div class="squad dawnCrew">'+crew.map(i=>'<article>'+button(collectionCard(i,true),'inspect',i,'plain')+button('▶ '+H[i].move,'preview',i,'link')+'</article>').join('')+'</div>';
 return '<section class="cover dawnCover"><div class="duelArt"><img src="/v2/rift.webp" fetchpriority="high" alt="Veyra Voss and Null Regent clash over Pip Quasar"><i></i>'+button('▶ Watch special','showcase',36,'trailer')+'</div>'+
 '<div class="pitch"><div class="eyebrow">'+(first?'50 heroes · 3 worlds':run?'Expedition in progress':'OverSummoned · Convergence')+'</div><h1>'+headline+'</h1><p>'+intro+'</p><div class="actions">'+action+(first?button('Try a battle','start','showcase','link'):go('My heroes','heroes','link'))+'</div><small>'+(first?'Three free heroes · No sign-in needed':fullAccess()?'Open beta · Free to play':'Guest trial · Saved on this device')+'</small></div></section>'+
 (notice?box('<p>'+esc(notice)+'</p>'):'')+
 (!first?adventureGuide():'')+
 '<div class="row spread"><h2>'+(ready?'Your party':'Meet the starters')+'</h2>'+go('All heroes →','heroes','link')+'</div>'+cardRow+
 (!fullAccess()&&n>=3?box('<h2>Keep your crew</h2><p>Your '+n+' heroes and '+S.wins+' victories are on this device. Save online to play across devices and unlock all 50 heroes.</p>'+go('Save my Archive · Free','account','primary')):'')+
 (typeof communityTease==='function'?communityTease():'')+
 (!first?dailyContracts():'')+
 '<details class="dawnMore"><summary>More adventures</summary>'+runLink()+dailyTease()+(typeof disasterTease==='function'?disasterTease():'')+(typeof storyTease==='function'?storyTease():'')+(typeof seasonTease==='function'?seasonTease():'')+go('See all battles','adventure')+'</details>'+
 '<details class="dawnMore"><summary>Collection, records &amp; rewards</summary>'+recordsTease()+(typeof archiveTease==='function'?archiveTease():'')+(first?dailyContracts():'')+(fullAccess()&&S.bonus!==day()?button('Claim 100 ink','gift','','primary'):'')+go('Card styles','shop')+go('Field work','work')+'</details>'+
 '<details class="dawnMore"><summary>How to play &amp; beta access</summary><p>Strike, guard or switch heroes to earn stars. Spend two stars on your hero’s special. Both players move together.</p><div class="wanted">'+[25,26,27].map((i,j)=>button('<img loading="lazy" alt="" src="'+img(i)+'"><span><small>Chapter 0'+(j+1)+' · Preview</small><b>'+H[i].name+'</b>▶ '+H[i].move+'</span>','showcase',i)).join('')+'</div>'+betaPass()+button('Battle rules','help')+button('Install app','install')+'</details>'+radio()

}
function strip(){return '<div class="row party">'+[0,1,2].map(j=>S.team[j]!=null?button(pic(S.team[j])+'<small>'+name(S.team[j])+'</small>','inspect',S.team[j],'plain'):go('＋','summon')).join('')+'</div>'}
function summon(){
 const ready=S.stamp>=5,limit=fullAccess()?playable.length:TRIAL_HEROES,available=Math.max(0,limit-collectionCount());
 return title('The summoning desk','Call a hero')+'<div class="desk"><div class="ring"><img src="/v2/otter512.png" alt="Smudge"></div><h2>'+(ready?'The ledger is shaking…':'“One more couldn’t hurt.”')+'</h2><p>'+S.owned.length+' / '+playable.length+' collected &nbsp; · &nbsp; '+S.ink+' ink</p>'+
 (!fullAccess()&&!available?go('Unlock all 50 heroes · Free','account','primary'):S.owned.length<3?button('Open starter pack','starter','','primary'):ready?button(S.owned.length>=playable.length?'Collect 150 ink + 100 gold':'⚡ Oversummon','over','','primary')+button('Stabilize · 150 ink','steady'):S.owned.length===playable.length?go('Collection complete · Battle','adventure','primary'):button('Summon · 100 ink','pull','','primary')+(Math.min(3,5-S.stamp,available)>1?button('Open '+Math.min(3,5-S.stamp,available)+' · '+100*Math.min(3,5-S.stamp,available)+' ink','pack'):''))+
 '<div class="meter"><i style="width:'+S.stamp*20+'%"></i></div><small>'+S.stamp+' / 5 stamps to Oversummon</small>'+(!fullAccess()?'<p class="trialNote">Guest pass · '+Math.min(collectionCount(),TRIAL_HEROES)+' / '+TRIAL_HEROES+' heroes. Your collection transfers when you register.</p>':'')+'</div>'+
 button(read('quickReveal')===true?'Reveals: instant':'Reveals: cinematic','quickReveal','','link')+
 box('<h3>How the ledger works</h3><p>Kevin, Marco and Maya are free. Normal draws cost 100 ink and pick equally from the remaining heroes. No duplicates. Rarity is a card finish. Five ink stamps let you choose up to two remaining heroes at random or take 150 ink.</p>'+go('Earn ink','work')+go('Fight for ink','adventure'))
}
function reveal(ids,heading){
 const burst=heading.startsWith('Overflow'),fast=read('quickReveal')===true||document.body.classList.contains('still')||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const grade=['common','uncommon','rare','epic','legendary','absurd','unhinged'];
 const lead=ids.reduce((a,b)=>grade.indexOf(H[b].rarity)>grade.indexOf(H[a].rarity)?b:a);
 const tint=tones[H[lead].rarity],royal=grade.indexOf(H[lead].rarity)>=4;
 const cards=ids.map((i,j)=>'<div class="summonedCard" style="--shine:'+tones[H[i].rarity]+';--beat:'+(burst?920:610+j*220)+'ms">'+button(collectionCard(i,ids.length>1),'inspect',i,'plain')+'<i aria-hidden="true"></i></div>').join('');
 const intro='<div class="sealScene" aria-hidden="true"><div class="sealOrbit"></div><div class="sealMark">✦</div>'+range(12).map(n=>'<i style="--ray:'+n*30+'deg"></i>').join('')+'</div>';
 const wrap='<section style="--foil:'+tint+'" class="ritual '+(fast?'instant':'opening')+(royal?' gilded':'')+(burst?' twin':'')+'">';
 pop(wrap+(fast?'':intro+button('Skip reveal','skipSeal','','skipSeal'))+'<div class="eyebrow">'+heading+'</div>'+(heading==='Founding party'&&S.team.length===3&&!S.chapter?'<h2>Your first crew</h2><p>Strike or guard to earn stars. Spend two to unleash your special.</p>':'')+'<div class="sealCards '+(ids.length>1?'many':'')+'">'+cards+'</div><div class="sealResult"><p>'+ids.map(i=>H[i].name).join(' · ')+'</p>'+(S.team.length===3?(heading==='Founding party'&&!S.chapter?button('Fight in Rome','start',25,'primary'):go('Take them to battle','adventure','primary')):button('Meet Marco & Maya','starter','','primary'))+go('My heroes','heroes')+(!fullAccess()&&!trialRooms()?'<div class="trialNote"><b>Guest collection complete!</b><p>Keep every hero when you make a free account.</p>'+go('Unlock all 50 heroes','account','primary')+'</div>': '')+'</div></section>');
 if(!fast){
  if(sound?.sample&&heading.startsWith('Replay'))sound.sample('summon.25',false,.6,'summon');
  else sound?.play('summon',{vol:.55});
  const root=modal.querySelector?.('.ritual');
  if(!root)return;
  root.addEventListener('animationstart',e=>{
   if(!root.isConnected||!modal.open||!root.classList.contains('opening'))return;
   if(e.animationName==='sealRay'&&e.target===root.querySelector('.sealScene i'))sound?.play(burst?'overflow':'seal');
   if(e.animationName==='sealTurn'){
    if(ids.length>1&&sound?.sample&&e.target===root.querySelector('.summonedCard'))sound.sample('summon.04',false,.8,'flip');
    else sound?.play('flip')
   }
   if(e.animationName==='sealSweep'&&e.target===root.querySelector('.summonedCard:last-child i')){
    const hero=H[lead];
    const aside=heading.startsWith('Replay')?null:burst?'smudge.13.overflow':heading==='Founding party'?'smudge.09.starter':collectionCount()===50?'smudge.24.collection':hero.rarity==='legendary'?'smudge.17.legendary':hero.rarity==='unhinged'?'smudge.21.unhinged':null;
    sound?.say?.(hero.id,'intro',aside);
    const finish=sound?.signature?.(hero);
    const gradeCue={common:'summon.10',uncommon:'summon.11',rare:'summon.12',epic:'summon.13',legendary:'summon.14',absurd:'summon.15',unhinged:'summon.16'}[hero.rarity];
    if(finish||!sound?.sample)sound?.play(finish||'coin');
    else sound.sample(gradeCue,false,.8,royal?'rare':'coin')
   }
  });
  root.addEventListener('animationend',e=>{if(e.animationName==='sealFinish'&&root.isConnected)skipSeal()})
 }
}
function skipSeal(){
 const el=modal.querySelector?.('.ritual');
 if(el){el.classList.remove('opening');el.classList.add('instant');el.querySelector('.skipSeal')?.remove()}

}
function draw(n,over=false){
 if(!fullAccess()){n=Math.min(n,trialRooms());if(n<=0)return unlock('You have reached your five-hero guest collection.')}
 let ids=[],starter=[0,2,3].filter(i=>!S.owned.includes(i));
 if(starter.length)ids=starter.slice(0,n);
 else{
 if(!over&&S.stamp>=5)return nav('summon');
 let pool=playable.filter(i=>!S.owned.includes(i));
 n=Math.min(n,pool.length,over?n:5-S.stamp);
 if(!n)return nav('heroes');
 if(!over&&S.ink<n*100)return toast('Need '+n*100+' ink. Try a job or a battle.');
 while(ids.length<n)ids.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 if(!over){S.ink-=100*n;S.stamp+=n}
 }
 S.owned.push(...ids);contractEvent('activity',3);track('summon',{count:ids.length,edition:over?'overflow':'regular'});S.pulls+=ids.length;for(let i of ids)if(S.team.length<3)S.team.push(i);
 if(starter.length&&S.team.length===3)track('starter_crew_ready');
 save();render();reveal(ids,over?'Overflow • A tear in time':starter.length?'Founding party':'New arrival')
}
// All rewards are derived from solo wins. No separate unlock flags or combat modifiers.
const trims=[{at:3,label:'Silver'},{at:10,label:'Amethyst'},{at:25,label:'Sunfire'}];
function heroWins(i){
 const n=S.xp?.[i];
 return Number.isSafeInteger(n)&&n>0?n:0
}
function mastery(i){
 const wins=heroWins(i),rank=trims.filter(t=>wins>=t.at).length,next=trims[rank];
 return {wins,rank,next,current:trims[rank-1],left:next?next.at-wins:Infinity}
}
function collectionCard(i,mini=false){
 const {rank}=mastery(i),art=card(i,mini);
 return rank?'<div class="gilded" data-trim="'+rank+'">'+art+'</div>':art
}
function masteryMeter(i,detail=false){
 const {wins,rank,next,current,left}=mastery(i);
 const goal=next?left+' more to '+next.label:'Max trim';
 const value=wins+(wins===1?' win':' wins');
 return '<span class="mastery" data-trim="'+rank+'">'+
 '<span class="rankLine"><b>'+(current?'✦ '+current.label:'Solo')+'</b><span>'+value+'</span></span>'+
 '<span class="winTrack" aria-hidden="true"><i style="width:'+(next?100*wins/next.at:100)+'%"></i></span>'+
 '<span>'+goal+'</span></span>'+
 (detail?'<small class="trimGuide">Cosmetic trim · '+trims.map(t=>'<span>'+t.label+' '+t.at+'</span>').join(' · ')+'</small>':'')
}
function victoryTrims(team){
 const unlocks=team.map(x=>x.i).filter(i=>mastery(i).current?.at===heroWins(i));
 if(!unlocks.length)return '';
 return '<section class="trimPrize" aria-live="polite"><div class="eyebrow">New card trim</div>'+
 unlocks.map(i=>{const {rank,current}=mastery(i);
 return button(pic(i)+'<span>'+esc(H[i].name)+'</span><b data-trim="'+rank+'">✦ '+current.label+' ›</b>','inspect',i)
 }).join('')+'</section>'
}
// Filters are presentation-only. Do not write a save every time a player searches.
let binderQuery='',binderSort='edition',draftQuery='',draftIds=[];
const sortOptions=[['edition','Edition order'],['name','Name A–Z'],['attack','Highest attack'],['health','Highest health'],['wins','Most solo wins']];
function matchesHero(i,q){
 const h=H[i],needle=q.trim().toLowerCase();
 return !needle||needle.split(/\s+/).every(word=>[h.name,h.move,h.rarity,traits[traitKeys[i]][0]].join(' ').toLowerCase().includes(word))
}
function binderIds(){
 const trained=playable.filter(i=>heroWins(i)>0);
 let list=(view==='Mastery'?trained.sort((a,b)=>mastery(a).left-mastery(b).left||heroWins(b)-heroWins(a)):
 playable.filter(i=>view==='Rift'?i>=28&&i<40:view==='Convergence'?i>=40:view==='Founders'?i<25:view==='All'||(view==='Owned'?S.owned.includes(i):view==='Missing'?!S.owned.includes(i):S.fav.includes(i)))).filter(i=>matchesHero(i,binderQuery));
 if(binderSort==='name')list.sort((a,b)=>H[a].name.localeCompare(H[b].name));
 if(binderSort==='attack')list.sort((a,b)=>H[b].stats[0]-H[a].stats[0]||a-b);
 if(binderSort==='health')list.sort((a,b)=>H[b].stats[1]-H[a].stats[1]||a-b);
 if(binderSort==='wins')list.sort((a,b)=>heroWins(b)-heroWins(a)||a-b);
 return list
}
function binderResults(){
 const list=binderIds();
 const empty=binderQuery.trim()?'<p>No matching heroes. Try another name or ability.</p>':view==='Mastery'?'<p>Win a solo fight to start your collection of trims.</p>'+go('Borrow a team','adventure','primary'):view==='Favorites'?'<p>No favorites yet. Open a card to save it.</p>':view==='Missing'?'<p>Your collection is complete!</p>':'<p>No cards in this filter yet.</p>';
 return '<p class="resultCount" aria-live="polite">'+list.length+' '+(list.length===1?'hero':'heroes')+' shown</p><div class="binder">'+list.map(i=>button(collectionCard(i,true)+'<small>'+(S.team.includes(i)?'Party '+(S.team.indexOf(i)+1):S.owned.includes(i)?'Owned':heroWins(i)?'Borrowed':'Undiscovered')+(S.fav.includes(i)?' ★':'')+'</small>'+masteryMeter(i),'inspect',i,'plain '+(S.owned.includes(i)?'':'missing'))).join('')+'</div>'+(list.length?'':empty)
}
function heroes(){
 const filters=['All','Convergence','Rift','Founders','Owned','Missing','Favorites','Mastery'];
 const hint=view==='Mastery'?'Closest to a new trim first in edition order. Borrowed heroes earn wins too.':'Tap a card to see its story or change your party.';
 return title('Three editions  /  '+collectionCount()+' of '+playable.length,'Hero binder')+strip()+collectionGoals()+(typeof showroom==='function'?'<div class="featureLinks">'+go('Personal Archive','showroom')+go('Hero Encounters','bonds')+'</div>':'')+
 '<div class="masteryHint"><strong>Solo mastery</strong> · Earn cosmetic trims at 3, 10 and 25 wins per hero.<small>'+hint+'</small></div>'+
 '<div class="row binderFilters">'+filters.map(x=>button(x,'filter',x,view===x?'current':'')).join('')+'</div>'+
 '<div class="collectionTools"><label>Find a hero<input id="binderQuery" type="search" autocomplete="off" maxlength="80" placeholder="Name, ability, rarity…" value="'+esc(binderQuery)+'"></label><label>Sort by<select id="binderSort">'+sortOptions.map(([k,label])=>'<option value="'+k+'"'+(binderSort===k?' selected':'')+'>'+label+'</option>').join('')+'</select></label></div><div id="binderResults">'+binderResults()+'</div>'
}
function updateBinder(){const el=$('#binderResults');if(el)el.innerHTML=binderResults()}
function validDraft(ids){return Array.isArray(ids)&&ids.length===3&&new Set(ids).size===3&&ids.every(i=>playable.includes(i))}
function draftToggle(i){
 if(!playable.includes(i))return false;
 if(draftIds.includes(i))draftIds=draftIds.filter(x=>x!==i);
 else if(draftIds.length<3)draftIds.push(i);else return false;
 return true
}
function draftRandom(){draftIds=shuffled(playable).slice(0,3)}
function draftSelection(){
 return '<div class="draftSlots">'+[0,1,2].map((_,j)=>draftIds[j]==null?'<div class="draftEmpty"><b>＋</b><small>'+(j===0?'Lead':'Reserve '+j)+'</small></div>':button(pic(draftIds[j])+'<b>'+esc(H[draftIds[j]].name)+'</b><small>'+(j===0?'Lead':'Reserve '+j)+' · Remove</small>','draftPick',draftIds[j],'draftSlot')).join('')+'</div><div class="row center draftActions">'+button('Surprise me','draftRandom')+button('Clear','draftClear')+(validDraft(draftIds)?button('Practice','start','draft','primary')+button('Tactical rival','start','tactical','special'):'<span class="draftPrompt">Pick '+(3-draftIds.length)+' more</span>')+'</div>'
}
function draftResults(){
 const ids=playable.filter(i=>matchesHero(i,draftQuery));
 return '<p class="resultCount" aria-live="polite">'+ids.length+(ids.length===1?' hero available':' heroes available')+'</p><div class="draftRoster">'+ids.map(i=>{const selected=draftIds.includes(i),h=H[i];return '<button class="draftTile'+(selected?' selected':'')+'" data-op="draftPick" data-arg="'+i+'" aria-pressed="'+selected+'"'+(!selected&&draftIds.length===3?' disabled':'')+'><img loading="lazy" src="'+img(i)+'" alt=""><b>'+esc(h.name)+'</b><small>⚔ '+h.stats[0]+' &nbsp; ♥ '+h.stats[1]+'</small><small>'+esc(h.move)+'</small></button>'}).join('')+'</div>'+(ids.length?'':'<p>No matching heroes.</p>')
}
function updateDraft(){const sel=$('#draftSelection'),res=$('#draftResults');if(sel)sel.innerHTML=draftSelection();if(res)res.innerHTML=draftResults()}
function draft(){return title('Free solo practice','Rift Lab')+'<p>Borrow any three of the fifty heroes for one battle. Choose your lead first, then two reserves. Practice against a straightforward opponent or face a tactical rival that guards and tags. '+(trialRewards()?'Win solo rewards and mastery without changing your owned party.':'Keep practicing for free. Unlock a free account to earn more rewards.')+'</p><section class="draftWorkbench"><div id="draftSelection">'+draftSelection()+'</div></section><div class="collectionTools draftSearch"><label>Find a hero<input id="draftQuery" type="search" maxlength="80" autocomplete="off" placeholder="Name, ability, rarity…" value="'+esc(draftQuery)+'"></label></div><div id="draftResults">'+draftResults()+'</div>'+go('Battle hall','adventure')}
// Career titles and awards are derived from existing save data, never combat buffs.
const recordSpecs=[
 ['Collector','Heroes recruited',()=>collectionCount(),[10,25,50],'heroes'],
 ['Arena veteran','Solo battles won',()=>S.wins,[5,25,100],'adventure'],
 ['Gilded legion','Heroes with Silver trim or better',()=>playable.filter(i=>heroWins(i)>=3).length,[3,15,50],'heroes'],
 ['Sunfire elite','Heroes with a Sunfire trim',()=>playable.filter(i=>heroWins(i)>=25).length,[1,5,15],'heroes'],
 ['Riftbreaker','Rift Runs completed',()=>S.runWins,[1,5,15],'expedition'],
 ['Boss hunter','Campaign chapters cleared',()=>S.chapter,[1,2,3],'adventure']
];
function career(){
 const rows=recordSpecs.map(([label,desc,read,tiers,to])=>{const v=read(),n=Number.isSafeInteger(v)&&v>=0?v:0,level=tiers.filter(x=>n>=x).length;return {label,desc,n,level,next:tiers[level],tiers,to}});
 const earned=rows.reduce((n,r)=>n+r.level,0),names=['Initiate','Rift Wanderer','Archive Warden','Worldbreaker','Living Legend'];
 return {rows,earned,total:recordSpecs.length*3,title:names[earned>=18?4:earned>=12?3:earned>=6?2:earned>=2?1:0]}
}
function recordsTease(){const c=career();return '<section class="recordsTease"><div><div class="eyebrow">Career records</div><h2>'+(fullAccess()?c.title:'Career preview')+'</h2><p>'+c.earned+' of '+c.total+' achievement medals '+(fullAccess()?'earned':'within reach')+'</p></div>'+go('View records','records','primary')+'</section>'}
function records(){const c=career();return title('Your career','Hall of Records')+'<section class="recordTitle"><div class="medallion" aria-hidden="true">✦</div><h2>'+(fullAccess()?c.title:'Achievement preview')+'</h2><p>'+c.earned+' / '+c.total+' medals · '+(fullAccess()?'Cosmetic titles only':'Unlock your medals with a free account')+'</p><div class="meter"><i style="width:'+100*c.earned/c.total+'%"></i></div></section><div class="recordGrid">'+c.rows.map(r=>'<article class="recordCard"><div class="row spread"><h2>'+r.label+'</h2><span class="medals" aria-label="'+r.level+' of 3 medals">'+[0,1,2].map(i=>'<i class="'+(i<r.level?'earned':'')+'" aria-hidden="true">✦</i>').join('')+'</span></div><p>'+r.desc+' · '+r.n+'</p><div class="meter"><i style="width:'+(r.next?100*Math.min(1,r.n/r.next):100)+'%"></i></div><small>'+(r.next?r.next-r.n+' to the next medal':'All medals earned')+'</small><small>Milestones: '+r.tiers.join(' / ')+'</small>'+go(r.to==='heroes'?'Hero binder':r.to==='expedition'?'Rift Run':'Battle hall',r.to,'link')+'</article>').join('')+'</div>'+(!fullAccess()?go('Unlock career records · Free','account','primary'):'')+go('Back to Archive','home')}
function inspect(i,back=false){
 const h=H[i],on=S.team.includes(i);
 pop((back?box('<h2>'+h.name+'</h2><p>'+esc(h.bio)+'</p><h3>'+h.move+'</h3><p>'+effect(i)+' Charge with two ordinary actions.</p><p>Solo · '+traitText(i)+'</p>'+button('Turn over','inspect',i)):button(collectionCard(i),'flip',i,'plain fullcard'))+masteryMeter(i,true)+
 button('▶ Watch '+h.move,'preview',i,'special')+(S.owned.includes(i)?button('Replay summon','replaySeal',i,'link'):'')+'<div class="row center">'+button(back?'Art':'Story',''+(back?'inspect':'flip'),i)+button(S.fav.includes(i)?'★ Saved':'☆ Favorite','fav',i)+button('Share','share',i)+'</div>'+
 (S.owned.includes(i)?on?(S.team[0]===i?'<small>Party leader</small>':button('Make leader','lead',i,'primary')):'<p>Replace a party member</p>'+S.team.map((j,k)=>button(name(j),'swap',i+','+k)).join(''):go('Visit summoning desk','summon','primary')))
}
const jobs=[['Roman Dock',1,45,15],['The Speakeasy',30,135,45],['The Outback',240,350,100]];
function work(){
 if(!fullAccess())return title('Guest preview','Field assignments')+'<p>Send Smudge on jobs while you’re away. Unlock free accounts to start assignments and collect gold and ink.</p><div class="tiles">'+jobs.map(([n,m,i,g])=>box('<h2>'+n+'</h2><p>'+m+' min · '+i+' ink · '+g+' gold</p>')).join('')+'</div>'+go('Unlock field jobs','account','primary');
 return title('Field assignments','Send Smudge to work')+'<p>Jobs run while you’re away. You can still use your team in battle.</p>'+strip()+
 (S.job?box('<h2>'+jobs[S.job.i][0]+'</h2><p data-job></p>'+button('Collect haul','collect','','primary')):'<div class="tiles">'+jobs.map(([n,m,i,g],k)=>box('<h2>'+n+'</h2><p>'+m+' min · '+i+' ink · '+g+' gold</p>'+button('Start job','job',k))).join('')+'</div>')
}
function tick(){
 if(S.job){let t=Math.max(0,Math.ceil((S.job.end-now())/1000));document.querySelectorAll('[data-job]').forEach(el=>el.textContent=t?jobs[S.job.i][0]+' · '+Math.floor(t/60)+'m '+t%60+'s left':'Your haul is ready!')}
}
setInterval(tick,1000);
function shop(){if(!fullAccess())return title('Guest preview','Archive editions')+(typeof themeGallery==='function'?themeGallery():'')+looks()+'<p>Unlock cosmetics with earned gold after creating a free account. Any styles you already earned are kept.</p>'+go('Unlock cosmetics','account','primary');return title('Cosmetics only','Archive editions')+(typeof themeGallery==='function'?themeGallery():'')+looks()+'<p>Earn gold through jobs and victories. All styles are permanent.</p><div class="tiles">'+['Midnight','Rose quartz','Jade tide','Royal violet',...(S.skins.includes(4)?['Riftbreaker']:[])].map((n,i)=>box('<div class="swatch" data-skin="'+i+'"></div><h2>'+n+'</h2>'+button(S.skin===i?'Equipped':S.skins.includes(i)?'Equip':'Unlock · '+i*75+' gold','skin',i))).join('')+'</div>'}
