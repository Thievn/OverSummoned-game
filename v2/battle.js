function dailyTeams(ms=now()){
 const seed=Math.floor(ms/86400000),ids=range(6).map(i=>playable[(seed+7*i)%playable.length]);return [ids.slice(0,3),ids.slice(3)]
}
function shuffled(ids){const list=ids.slice();for(let j=list.length-1;j;j--){const i=Math.floor(Math.random()*(j+1));[list[j],list[i]]=[list[i],list[j]]}return list}
function dailyTease(){
 const [party,rivals]=dailyTeams(),claimed=S.daily===day(),reward=trialRewards();
 return '<section class="dailyTease"><div><div class="eyebrow">Daily draft · Free loaners</div><h2>Today’s collision</h2><p>'+(!reward?'Practice today’s team for free. Unlock an account for more rewards.':claimed?'Today’s bonus claimed. Keep training!':'First win today: +100 bonus ink. No account needed.')+'</p></div><div class="dailyLineup"><div>'+crewPic(party)+'<small>Your crew</small></div><b>VS</b><div>'+crewPic(rivals)+'<small>Rival crew</small></div></div>'+button(claimed?'Play again':'Fight today','start','daily','primary')+'</section>'
}
function labTease(){return '<section class="labTease"><div><div class="eyebrow">Solo · Choose your crew</div><h2>Rift Lab</h2><p>Try any three heroes against a practice or tactical rival. Find your favorite combinations.</p></div>'+go('Build a loaner team','draft','primary')+'</section>'}
function adventure(){
 const common=runLink()+dailyTease()+labTease()+trials()+(typeof featureHub==='function'?featureHub():'')+(typeof storyTease==='function'?storyTease():'');
 if(S.team.length<3)return title('Pick your challenge','Battle hall')+common+title('Or start the campaign','Assemble three heroes')+strip()+button('Recruit the starters','starter','','primary');
 return title('Pick your challenge','Battle hall')+strip()+'<div class="row center">'+go('Edit party','heroes')+button('How to play','help')+'</div>'+common+'<div class="tiles">'+[25,26,27].map((i,k)=>box('<img class="boss" src="'+img(i)+'"><div class="eyebrow">Chapter 0'+(k+1)+'</div><h2>'+H[i].name+'</h2><p>'+['A drowned god rises beneath Rome.','The outback has declared war.','She’s back. And she saw your timesheet.'][k]+'</p>'+(!fullAccess()&&k>0?go('Unlock chapter','account','link'):S.chapter>=k?button(S.chapter>k?'Replay':'Fight','start',i,'primary'):'<small>Win chapter '+k+' to unlock</small>'))).join('')+
 box('<h2>Practice table</h2><p>Fight a random rival party using your owned heroes.</p>'+button('Practice','start','practice'))+
 box('<h2>Friend duel</h2><p>Invite a friend to a private live match. Both players need accounts.</p>'+(session&&cloud&&news?button('Create invite','create')+(read(localKey+'-match')?button('Reopen table','resume'):''):session?'<small>Duels unavailable</small>':go('Sign in','account')))+'</div>'
}
function info(){pop('<h2>Last party standing</h2><p>Moves resolve together. Attack deals the crossed swords value. Guard blocks 4. Tag switches heroes before damage, blocks 1 and strikes for 2.</p><p>Each normal action charges one star. At two, unleash the active card’s ability. Healing happens before damage.</p><p>Solo traits are active in solo play only. Tap a fighter’s card to see their trait. Friend duels use base stats and standard moves.</p><p>Zero health brings the next hero in. After 18 rounds, highest total health wins. Online turns last 120 seconds.</p>'+button('Got it','close','','primary'))}
function side(ids){return {team:ids.map(i=>({i,hp:H[i].stats[1]})),front:0,energy:0}}
const current=s=>s.team[s.front],sum=s=>s.team.reduce((n,x)=>n+x.hp,0),tag=a=>a.startsWith('tag');
function start(k){
 if(k==='season'&&typeof startSeason==='function')return startSeason();
 if(k==='echo'&&typeof startArchiveEcho==='function')return startArchiveEcho();
 if(!fullAccess()&&[26,27].includes(+k))return unlock('Your trial includes the first campaign chapter.');
 const trial=String(k).startsWith('rift')||String(k).startsWith('convergence'),daily=dailyTeams(),drafted=k==='draft'||k==='tactical';
 if(drafted&&!validDraft(draftIds))return nav('draft');
 if(!drafted&&!trial&&k!=='daily'&&k!=='showcase'&&S.team.length<3)return nav('summon');
 const player=k==='showcase'?[36,39,28]:trial?riftTeam(k):k==='daily'?daily[0]:drafted?draftIds.slice():S.team;
 const rival=k==='showcase'?[31,37,38]:trial?riftTeam(k.slice(0,-1)+((+k.slice(-1)+1)%(k.startsWith('rift')?4:convergence.length))):k==='daily'?daily[1]:drafted?shuffled(playable.filter(i=>!player.includes(i))).slice(0,3):k==='practice'?shuffled(playable).slice(0,3):[+k];
 track('battle_start',{mode:k});mode=k;fight={sides:[side(player),side(rival)],turn:1,report:'Strike or tag to charge your special.',end:0};if(k==='showcase'){fight.sides[0].energy=2;fight.report='Free opening special · Try Mirror Massacre!'}plan();nav('fight')
}
// Optional solo training opponent. The intention is chosen before the player
// selects an action, is visible in the UI, and uses the same legal move rules.
function tacticalIntent(sides,turn){
 const [player,rival]=sides,front=current(rival);
 if(rival.energy===2)return 'special';
 const threat=player.energy===2?H[current(player).i].stats[2]+(current(player).brew||0):strikeValue(player,turn);
 const reserves=rival.team.map((x,j)=>({x,j})).filter(({x,j})=>j!==rival.front&&x.hp>0).sort((a,b)=>b.x.hp-a.x.hp||a.j-b.j);
 const healthy=reserves[0];
 // Retreat a vulnerable lead only when the reserve can better weather the blow.
 // Turn cadence prevents endless tag loops. Normal practice keeps its old AI.
 if(healthy&&turn%3!==1&&front.hp<=Math.max(3,threat-1)&&healthy.x.hp>=front.hp+3&&healthy.x.hp>=threat)return 'tag'+healthy.j;
 const block=blockValue(rival);
 if(player.energy===2&&threat>0&&front.hp+block>threat&&(front.hp<=threat||traitKeys[front.i]==='mirror'||traitKeys[front.i]==='shell'))return 'guard';
 if(turn%4===0&&front.hp<=H[front.i].stats[1]/2)return 'guard';
 return 'hit'
}
function plan(){
 let f=fight.sides[1];fight.ai=['tactical','season','echo'].includes(mode)?tacticalIntent(fight.sides,fight.turn):f.energy===2?'special':fight.turn%4===0?'guard':'hit'
}
function incomingIntent(foe,f){
 if(tag(f.ai)){
  const i=foe.team[+f.ai[3]].i;
  return 'Tag '+H[i].name+' · '+((traitKeys[i]==='quick'?4:2)+(hasPerk(foe,'relay')?2:0))+' damage · Block 1'
 }
 return {hit:'Attack for '+strikeValue(foe,f.turn),guard:'Guard '+blockValue(foe),special:H[current(foe).i].move+' — '+soloEffect(foe)}[f.ai]||'Unknown move'
}
// Solo traits. Keep friend matches on the authoritative archive_duel ruleset.
const traits={
 brew:['Double shot','Coffee Break adds 2 to Kevin’s attacks and future specials. Stacks twice.'],
 steal:['Gravity tax','Your special steals one star after moves resolve, if available.'],
 quick:['Quick draw','Tagging this hero in deals 4 instead of 2.'],
 medic:['Triage','Your special also restores 2 HP to each living teammate.'],
 blast:['Crossfire','Your special hits the first living reserve for 2.'],
 dive:['Dive bomb','Deal 2 extra attack damage on your first attack.'],
 surge:['Overcharge','Your first guard fully charges your special.'],
 reckless:['All in','At half health or lower, your attacks deal 2 extra damage.'],
 cut:['Pierce','Ignore 2 points of guard when you attack or use a special.'],
 mirror:['Mirror guard','Guard reflects up to 2 blocked damage.'],
 freeze:['Frost lock','Your special cancels the opponent’s next normal star gain.'],
 encore:['Encore','Once per fight, finish your special with one star.'],
 shell:['Bulwark','Guard blocks 6 instead of 4.'],
 revive:['Second wind','Survive one lethal blow with 1 HP per fight.'],
 leech:['Night bite','After dealing attack damage, recover 1 HP if still standing.'],
 tide:['High tide','After Rome Below, the next two rounds also deal 1 damage through guard.'],
 review:['Red tape','Every fourth round, your attack deals 2 extra damage.'],
 portal:['Pocket portal','Once per fight, Pip rescues a teammate from a lethal hit at 1 HP if he is alive on the bench.'],
 echo:['Mirror Massacre','Your special also reflects up to 2 damage back at the attacker.']
};
const traitKeys='brew steal quick medic blast dive surge reckless cut mirror blast freeze steal revive shell encore shell surge revive dive leech cut leech mirror medic tide dive review freeze cut quick steal shell medic shell dive echo quick encore portal leech quick shell steal surge shell blast medic dive freeze revive cut encore'.split(' ');
function traitText(i){
 const [label,tip]=traits[traitKeys[i]];
 return '<b>'+label+'</b> · '+tip
}
const perksOf=s=>s.perks||[],hasPerk=(s,k)=>perksOf(s).includes(k);
function strikeValue(s,t){
 let x=current(s),key=traitKeys[x.i],h=H[x.i].stats;
 return h[0]+(x.brew||0)+(key==='dive'&&!x.dived||key==='review'&&t%4===0||key==='reckless'&&x.hp*2<=h[1]?2:0)+(hasPerk(s,'blade')?1:0)
}
function blockValue(s){return (traitKeys[current(s).i]==='shell'?6:4)+(hasPerk(s,'bastion')?2:0)}
function soloResolve(sides,acts,turn){
 const log=[],events=[{heal:0},{heal:0}],enemy=j=>sides[1-j];
 const add=(j,text)=>log.push((j?'Foe ':'')+text);
 const heal=(x,n)=>{const old=x.hp;if(old)x.hp=Math.min(H[x.i].stats[1],x.hp+n);return x.hp-old};
 const charge=(s,n)=>s.energy=Math.min(2,s.energy+n);
 const tide=sides.map(s=>s.tide>0);
 sides.forEach((s,j)=>{if(tag(acts[j]))s.front=+acts[j][3];if(s.tide)s.tide--});
 const units=sides.map(current),keys=units.map(x=>traitKeys[x.i]);
 const raw=sides.map((s,j)=>{
  const a=acts[j],x=units[j],k=keys[j],stats=H[x.i].stats;
  if(a==='special'){
   s.energy=0;
   const brew=x.brew||0;events[j].heal=heal(x,stats[3]+(hasPerk(s,'spring')?2:0));
   if(k==='brew'&&(x.brew||0)<4){x.brew=(x.brew||0)+2;add(j,'Coffee +2 ATK')}
   if(k==='tide'){s.tide=2;add(j,'High tide')}
   if(k==='medic'){let n=0;for(const y of s.team)if(y!==x)n+=heal(y,2);if(n)add(j,'Triage +'+n)}
   if(k==='encore'&&!x.encore){charge(s,1);x.encore=true;add(j,'Encore +1★')}
   return stats[2]+brew+(hasPerk(s,'flare')?2:0)
  }
  if(s.frozen){s.frozen=false;add(j,'Frost lock')}
  else if(k==='surge'&&a==='guard'&&!x.charged){s.energy=2;x.charged=true;add(j,'Overcharge')}
  else charge(s,1);
  if(tag(a))return (k==='quick'?4:2)+(hasPerk(s,'relay')?2:0);
  if(a==='hit'){let n=strikeValue(s,turn);if(k==='dive'&&!x.dived){x.dived=true;add(j,'Dive +2')}return n}
  return 0
 });
 const reflected=[0,0],dealt=[0,0];
 const incoming=sides.map((s,j)=>{
  const a=acts[j],opp=raw[1-j],k=keys[j];
  const pierce=keys[1-j]==='cut'&&!tag(acts[1-j])?2:0;
  let block=a==='guard'?blockValue(s)-pierce:tag(a)?1:0;
  if(k==='mirror'&&a==='guard'||k==='echo'&&a==='special'){
   const n=Math.min(2,opp);reflected[1-j]=n;if(k==='echo')block+=n;if(n)add(j,'Reflect '+n)
  }
  if(hasPerk(s,'veil')&&turn===1)block+=3;
  if(hasPerk(s,'thorn')&&a==='guard'&&opp)reflected[1-j]+=2;
  if(a==='special'){
   if(k==='steal'&&enemy(j).energy){enemy(j).energy--;charge(s,1);add(j,'Stole 1★')}
   if(k==='freeze'){enemy(j).frozen=true;add(j,'Frost lock')}
   if(k==='blast'){
    const y=enemy(j).team.find(y=>y!==units[1-j]&&y.hp);
    if(y){y.hp=Math.max(0,y.hp-2);add(j,'Crossfire on '+name(y.i))}
   }
  }
  dealt[1-j]=Math.max(0,opp-block);
  return dealt[1-j]+(tide[1-j]?1:0)
 });
 sides.forEach((s,j)=>{
  const x=units[j],k=keys[j],pip=s.team.find(y=>y.i===39&&y!==x&&y.hp&&!y.used);
  x.hp=Math.max(0,x.hp-incoming[j]-reflected[j]);
  if(!x.hp){
   if(k==='revive'&&!x.revived){x.revived=true;x.hp=1;add(j,'Second wind')}
   else if(pip){pip.used=true;x.hp=1;add(j,'Pip rescue')}
   else if(hasPerk(s,'ember')&&!s.saved){s.saved=true;x.hp=1;add(j,'Ember rescue')}
  }
  if(k==='leech'&&acts[j]==='hit'&&dealt[j])events[j].heal+=heal(x,1);
  if(!x.hp&&sum(s))s.front=s.team.findIndex(o=>o.hp)
 });
 const [a,b]=sides.map(sum);
 return {end:a*b===0||turn>=18?a===b?3:a>b?1:2:0,events,log}
}
// Five fights per run. One saved expedition at a time, including mid-fight.
const relics={
 blade:['Sunsteel','Attacks deal 1 more damage.','⚔'],
 bastion:['Ivory wall','Guard blocks 2 more damage.','⬟'],
 relay:['Comet boots','Tags hit for 2 extra damage.','➤'],
 spring:['Moonwell','Specials restore 2 extra HP.','✚'],
 flare:['Starfire','Specials deal 2 extra damage.','✦'],
 veil:['Mist cloak','Block 3 extra damage on round one.','◈'],
 thorn:['Briar crown','Guard reflects 2 extra damage against a strike.','♛'],
 ember:['Last ember','Survive a lethal hit with 1 HP once per encounter.','♨'],
 spark:['Lodestar','Start every encounter with a star.','★']
};
const routes=['Gatecrash','Flooded forum','Night train','Iron legion','Final review'];
const runCrews = [[0,2,3],[36,39,28],[31,37,38],[22,8,11],[40,42,47],[48,49,52]];
function routeFor(seed){
 // Pin original 37 opponents to preserve existing checkpoints and weekly routes.
 const pool=playable.filter(i=>i<40);
 const group=(off,n)=>range(n).map(j=>pool[(seed+off+j*11)%pool.length]);
 return [group(0,2),[25,...group(3,1)],group(4,3),[26,...group(9,1)],[27,...group(6,1)]]
}
function safeCheckpoint(r){
 const f=r.match,teams=[r.ids,routeFor(r.seed)[r.step]];
 if(!f||f.end!==0||!Number.isInteger(f.turn)||f.turn<1||f.turn>18||!['hit','special','guard'].includes(f.ai)||!Array.isArray(f.sides)||f.sides.length!==2)return false;
 return f.sides.every((s,j)=>Array.isArray(s?.team)&&s.team.length===teams[j].length&&s.team.every((x,i)=>x?.i===teams[j][i]&&Number.isInteger(x.hp)&&x.hp>=0&&x.hp<=H[x.i].stats[1]&&[0,2,4].includes(x.brew??0))&&Number.isInteger(s.front)&&current(s)?.hp>0&&[0,1,2].includes(s.energy)&&JSON.stringify(s.perks||[])===JSON.stringify(j?[]:r.perks))
}
function getRun(){
 let r=S.expedition;
 if(!r||!Number.isInteger(r.step)||r.step<0||r.step>4||!Number.isInteger(r.seed)||r.seed<0||!Array.isArray(r.ids)||r.ids.length!==3||new Set(r.ids).size!==3||!r.ids.every(i=>playable.includes(i))||!Array.isArray(r.perks)||!r.perks.every(p=>Object.hasOwn(relics,p))||!['ready','fight','choose'].includes(r.phase))return null;
 if(r.week!==undefined&&(!Number.isSafeInteger(r.week)||r.week<1||!Number.isInteger(r.turns)||r.turns<0||r.turns>108))return null;
 if(r.perks.length!==r.step||new Set(r.perks).size!==r.step||r.phase==='choose'&&r.step===4)return null;
 if(r.phase==='fight'&&!safeCheckpoint(r)){r.phase='ready';delete r.match}
 return r
}
function runLink(){
 const r=getRun();
 if(!fullAccess()&&(trialCleared()||r?.step>0||r?.phase==='choose'||r?.week))return '<section class="runTease"><div><div class="eyebrow">Rift Run · Trial complete</div><h2>The other gates await.</h2><p>Your progress and relics are kept. Unlock all five gates with a free account.</p></div>'+go('Unlock Rift Run','account','primary')+'</section>';
 return '<section class="runTease"><div><div class="eyebrow">Solo · Rift Run</div><h2>'+(r?'Gate '+(r.step+1)+' · '+routes[r.step]:'Five fights. One life to spare.')+'</h2><p>'+(r?(r.phase==='choose'?'Choose your next relic.':'Your party is waiting. Progress saved.'):'Borrow a team, pick relics after wins and face Brenda’s final review.')+'</p></div>'+go(r?'Resume run':'Start a run','expedition','primary')+'</section>'
}
function crewPic(ids){return '<div class="crew">'+ids.map(pic).join('')+'</div>'}
function relicCard(k,active){
 const [label,tip,icon]=relics[k];
 const body='<b>'+icon+' &nbsp; '+label+'</b><small>'+tip+'</small>';
 return active?button(body,'relic',k,'relic'):'<div class="relic">'+body+'</div>'
}
function optionsFor(r){
 const keys=Object.keys(relics).filter(k=>!r.perks.includes(k));
 const roll=seeded(r.seed+991*(r.step+1));
 if(r.week){
  const pool=Object.keys(relics);
  const fixed=seeded(r.seed+39);
  const ordered=range(pool.length).map(()=>pool.splice(Math.floor(fixed()*pool.length),1)[0]);
  // Offer a shared lineup, replacing picked relics with the next unused option.
  const offset=r.step*2;
  return ordered.slice(offset).concat(ordered.slice(0,offset)).filter(k=>!r.perks.includes(k)).slice(0,3)
 }
 return range(3).map(()=>keys.splice(Math.floor(roll()*keys.length),1)[0])
}
function seeded(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
function routeMap(r){
 return '<ol class="route">'+routeFor(r.seed).map((ids,j)=>'<li class="'+(j===r.step?'here':j<r.step?'passed':'')+'"><img src="'+img(ids[0])+'" alt="'+H[ids[0]].name+'"><small>'+(j<r.step?'✓':'0'+(j+1))+'</small></li>').join('')+'</ol>'
}
// Week boundaries use Monday 00:00 UTC. Challenge links contain no player identifiers.
const weekNumber=(ms=now())=>Math.floor((ms-345600000)/604800000);
// Each of these 60 weekly routes has at least 12 viable relic paths with basic play.
const weeklyRoutes=[537640, 545561, 553477, 561399, 569315, 577234, 585153, 593135, 600991, 608911, 616830, 624752, 632667, 640588, 648506, 656424, 664343, 672264, 680182, 688106, 696021, 703939, 711857, 719776, 727696, 735614, 743533, 751453, 759372, 767293, 775212, 783135, 791047, 798970, 806888, 814807, 822725, 830644, 838561, 846480, 854399, 862318, 870237, 878167, 886076, 893994, 901917, 909837, 917751, 925697, 933589, 941508, 949427, 957346, 965271, 973191, 981103, 989024, 996942, 4865];
function challengeFor(w){
 const teams=[[36,0,39],[28,31,39],[22,2,39],[8,13,0],[0,29,38],[36,39,28]];
 return {seed:weeklyRoutes[((w-2972)%60+60)%60],ids:teams[w%teams.length].slice()}
}
function weeklyPanel(){
 const w=weekNumber(),{ids}=challengeFor(w),best=S.weekRecord?.week===w?S.weekRecord:null;
 return '<section class="weekly"><div><div class="eyebrow">Weekly challenge · '+w+'</div><h2>Race the Archive</h2><p>Everyone gets the same team and route. Relics you already chose drop out of the pool. Clear all five gates in the fewest turns. Retries count.</p>'+
 (best?'<b>Personal best · '+Number(best.turns)+' turns</b>':'<b>First clear this week · 150 bonus ink</b>')+
 '<small>New challenge every Monday at 00:00 UTC.</small></div><div>'+crewPic(ids)+'<small>'+ids.map(name).join(' · ')+'</small>'+(fullAccess()?button('Play weekly','crew',-2,'special'):go('Unlock weekly challenge','account','special'))+button('Share challenge','shareWeekly')+'</div></section>'
}
function weeklyResult(r){
 const turns=r.turns,w=r.week;
 let msg='Weekly '+w+' · '+turns+' turns';
 if(weekNumber()===w){
  const previous=S.weekRecord;
  if(previous?.week!==w){
   S.ink+=150;msg+=' · First clear +150 ink'
  }else if(turns<previous.turns)msg+=' · New personal best!';
  if(previous?.week!==w||turns<previous.turns)S.weekRecord={week:w,turns}
 }
 fight.week=w;fight.record=msg;track('weekly_clear',{week:w,turns})
}
async function shareWeekly(){
 const w=weekNumber(),url=location.origin+'/play?run=weekly';
 const best=S.weekRecord?.week===w?S.weekRecord:null;
 const text=best?'I cleared five gates in '+Number(best.turns)+' turns in OverSummoned. Can you beat my run?':'Same team. Same five gates. How few turns do you need?';
 if(!navigator.share)return share(url);
 try{await navigator.share({title:'OverSummoned · Weekly '+w,text,url})}catch(e){if(e.name!=='AbortError')pop('<h2>Share this link</h2><label>Copy link<input class="copyable" type="url" readonly value="'+esc(url)+'"></label>')}
}
function expedition(){
 let r=getRun();if(!fullAccess()&&(trialCleared()||r?.step>0||r?.phase==='choose'||r?.week))return title('Guest pass · Trial complete','Beyond the first gate')+'<p>Progress from your trial is safe in this browser. Create a free account to pick relics and finish all five gates.</p>'+go('Unlock Rift Run · Free','account','primary')+go('Battle hall','adventure');let stats='<p>Best · '+(Number(S.runBest)||0)+' / 5 &nbsp; · &nbsp; Clears · '+(Number(S.runWins)||0)+'</p>';
 if(!r)return title(fullAccess()?'Solo challenge':'Guest pass · First gate','Rift Run')+(new URL(location.href).searchParams.get('run')==='weekly'?weeklyPanel():'')+'<p>'+(fullAccess()?'Win five fights with one party. Health resets after each fight. Pick a relic between gates and keep it for the rest of the run. One retry. Start with Mirror Court if you’re new.':'Try the first Rift gate with a free loaner team. Clear it to see your progress. The remaining four gates and relics unlock with a free account.')+'</p>'+stats+
 '<div class="crewGrid">'+(S.team.length===3?[S.team,...runCrews]:runCrews).map((ids,j)=>{
 let k=j-(S.team.length===3?1:0);
 return button(crewPic(ids)+'<b>'+['Your party','Coffee crew','Mirror Court ★','Void patrol','Moonlit blades','Midnight covenant','Celestial clock'][k+1]+'</b><small>'+ids.map(name).join(' · ')+'</small>','crew',k)
 }).join('')+'</div><p>Clear all five for 250 bonus ink, 100 bonus gold and the Riftbreaker theme.</p>'+(new URL(location.href).searchParams.get('run')==='weekly'?'':weeklyPanel())+go('Battle hall','adventure');
 const route=routeFor(r.seed),pick=r.phase==='choose',enemies=route[r.step];
 return title((r.week?'Weekly '+Number(r.week)+' · '+((Number(r.turns)||0)+(r.phase==='fight'?r.match.turn-1:0))+' turns · ':'Rift Run · ')+'Gate '+(r.step+1)+' / 5',pick?'Choose a relic':routes[r.step])+routeMap(r)+
 (pick?'<p>Gate cleared. Pick one upgrade for all remaining fights.</p><div class="relicGrid">'+optionsFor(r).map(k=>relicCard(k,true)).join('')+'</div>':
 '<div class="versus"><div>'+crewPic(r.ids)+'<small>'+r.ids.map(name).join(' · ')+'</small></div><b>VS</b><div>'+crewPic(enemies)+'<small>'+enemies.map(name).join(' · ')+'</small></div></div>'+
 '<p>'+(r.retry?'One retry left':'Last chance')+' · '+(r.phase==='fight'?'Round '+r.match.turn:'Full health')+'</p>'+
 button(r.phase==='fight'?'Resume fight':'Enter gate','gate','','primary')+
 (r.phase==='ready'?'<p>Choose your lead</p><div class="row center">'+r.ids.map((i,j)=>button(name(i),'captain',j,j?'':'current')).join('')+'</div>':'')
 )+(r.perks.length?'<h2>Equipped relics</h2><div class="relicGrid">'+r.perks.map(k=>relicCard(k,false)).join('')+'</div>':'')+
 stats+go('Save & leave','home')+button('End run','abandon')
}
function createRun(k){
 if(!fullAccess()&&(k===-2||trialCleared()))return unlock('The full Rift Run and weekly challenge are included in a free account.');
 if(getRun())return;
 const w=weekNumber(),challenge=k===-2?challengeFor(w):null;let ids=challenge?.ids||(k===-1?S.team:runCrews[k]);
 if(ids?.length!==3)return;
 S.expedition={...(challenge?{week:w,turns:0}:{}),seed:challenge?.seed??Math.floor(Math.random()*1000000),ids:[...ids],phase:'ready',step:0,perks:[],retry:true};
 track('run_start',{crew:k});sound?.play('summon');save();nav('expedition')
}
function enterGate(){
 const r=getRun();if(!fullAccess()&&(trialCleared()||r?.step>0||r?.week||r?.phase==='choose'))return unlock('Unlock the remaining Rift gates with a free account.');if(!r||r.phase==='choose')return;
 mode='gauntlet';
 if(r.phase==='fight')fight=structuredClone(r.match);
 else{
 const party=side(r.ids);party.perks=[...r.perks];party.energy=hasPerk(party,'spark')?1:0;
 fight={sides:[party,side(routeFor(r.seed)[r.step])],turn:1,report:'Gate '+(r.step+1)+' · '+routes[r.step],end:0};
 plan();track('battle_start',{mode,gate:r.step+1});
 }
 fight.shown=false;checkpoint();nav('fight')
}
function checkpoint(){
 const r=getRun();if(mode!=='gauntlet'||!r||fight.end)return;
 r.phase='fight';r.match=structuredClone(fight);save()
}
function takeRelic(k){
 if(!fullAccess())return unlock('Relics and the remaining gates are included in the full free game.');
 const r=getRun();if(r?.phase!=='choose'||!optionsFor(r).includes(k))return;
 r.perks.push(k);r.step++;r.phase='ready';sound?.play('relic');track('relic_pick',{gate:r.step,relic:k});save();nav('expedition')
}
function finishGate(end){
 const r=getRun();if(!r)return;
 if(r.week)r.turns=(Number(r.turns)||0)+fight.turn-1;delete r.match;fight.gate=r.step+1;
 if(end===1){
  S.runBest=Math.max(+S.runBest||0,r.step+1);
  if(r.step===4){
   if(r.week)weeklyResult(r);S.runWins=(+S.runWins||0)+1;S.ink+=250;S.gold+=100;fight.clear=true;
   if(!S.skins.includes(4))S.skins.push(4);
   fight.pay+=' · Clear bonus +250 ink and +100 gold';track('run_clear',{clears:S.runWins});delete S.expedition
  }else r.phase='choose'
 }else if(r.retry){r.retry=false;r.phase='ready';fight.pay='One retry. Your relics stay with you.'}
 else{fight.pay='Run ended at gate '+fight.gate+'. You keep all earned ink and gold.';delete S.expedition}
}
function runResult(){
 let r=getRun();
 return '<div class="desk">'+title('Rift Run · Gate '+fight.gate+' / 5',fight.clear?'Riftbreaker!':fight.end===1?'Gate cleared':r?'Second chance':'Run over')+crewPic(fight.sides[0].team.map(x=>x.i))+'<p>'+fight.pay+'</p>'+soloPrize()+
 (fight.record?'<h3>'+esc(fight.record)+'</h3>'+(fight.week===weekNumber()?button('Challenge a friend','shareWeekly'):''):'')+(fight.clear?button(S.skin===4?'Riftbreaker equipped':'Equip Riftbreaker','skin',4,'primary'):'')+(!fullAccess()&&fight.end===1?go('Unlock the next gate · Free','account','primary'):go(r?r.phase==='choose'?'Choose relic':'Retry gate':'New run','expedition','primary'))+go('Home','home')+'</div>'
}
const rifts=['Orbit breakers','Lost kingdoms','Beyond the glass','Wild cards'];
const convergence=['Midnight covenant','Cosmic lawbreakers','Titan court','Beyond the veil','Chrono circus'];
const convergenceCrews=[[40,44,51],[41,46,47],[42,45,48],[43,49,50],[52,42,44]];
function riftTeam(k){return k.startsWith('convergence')?convergenceCrews[+k.slice(-1)].slice():range(3).map(j=>28+(+k.slice(-1)+4*j)%12)}
function trials(){
 return '<section class="panel trials"><div class="eyebrow">Rift trials</div><h2>Borrow a team</h2><p>Try 12 heroes for free. Pick a trio to fight. Two moves charge your special.</p><div class="trialList">'+rifts.map((t,i)=>button('<span>'+riftTeam('rift'+i).map(pic).join('')+'</span>'+t,'start','rift'+i)).join('')+'</div></section><section class="panel trials"><div class="eyebrow">Set III · Convergence</div><h2>Across the multiverse</h2><p>Five loaner squads. All 13 new heroes are yours to try.</p><div class="trialList">'+convergence.map((t,i)=>button('<span>'+riftTeam('convergence'+i).map(pic).join('')+'</span>'+t,'start','convergence'+i)).join('')+'</div></section>'
}
// Projectile color, insignia, path, sound, and jump height by fighter.
const signatures=[
 'ffa145 ☕ arc splash 5','ffd55a △ rain rare 6','ff993d ◆ arc raid_volley 20','55ffbf ✚ pulse levelup 4',
 'ff8130 ● arc raid_ram 8','e9dca5 ◢ dive raid_claw 27','6edfff ϟ ray raid_volley 7','a1f06b ◆ spin raid_ram 11',
 'ff789b ✿ cut raid_claw 14','ffd379 ✧ ray rare 4','ff8855 ● rain raid_ram 5','a2eaff ❄ pulse guard 8',
 'd489ff ◷ void rare 19','ff68cd ♥ arc levelup 18','ffd481 ⬟ dive raid_ram 10','ffca58 ♪ pulse rare 9',
 'fca941 ☀ void raid_rise 5','ffc556 ◉ ray rare 17','83d9ff ❄ cut raid_ram 16','a2efff ✦ rain raid_volley 12',
 'ce72ff ✶ void raid_roar 7','ff8348 † cut raid_claw 11','c8acff ☽ arc rare 20','8affce % rain stamp 4',
 'ffbd34 ⬡ spin raid_volley 23','49eaff ≋ wave splash 9','ff633e ◢ dive raid_ram 30','ff6c55 ! ray stamp 3',
 'ca94ff ◉ void raid_rise 20','68ffd2 ✧ cut raid_claw 24','ff4747 ⛓ spin raid_ram 12','ffa655 ◉ void raid_roar 6',
 '43dcff ≋ wave splash 11','ffcf43 ✦ rain raid_volley 15','a4f7ff ❄ dive raid_ram 18','57ffe3 ✧ ray raid_volley 10',
 'ff76f1 ♦ rain rare 16','fff0d9 ◭ cut raid_claw 28','ffb635 ♫ pulse raid_rise 7','d48aff ✦ spin rare 22',
 'bd73ff ☾ rain raid_roar 19',
 'ffb05c ✷ ray raid_volley 14',
 'fcb15b ♜ spin raid_ram 9',
 'c28bff ◉ void raid_rise 14',
 'ff65dc ♦ rain rare 19',
 'a4f2be ⬟ wave splash 7',
 '58dfff ≋ arc raid_volley 17',
 'b8faff ✚ ray levelup 6',
 'ffd57a ☀ dive raid_ram 23',
 'c3b0ff ✦ pulse rare 19',
 '8afc5c ● spin splash 11',
 'a4e9ff ❄ cut raid_claw 25',
 'f8b96e ◷ void stamp 15'
].map(s=>s.split(' '));
function battler(s,who){
 let {i,hp}=current(s),max=H[i].stats[1];
 return '<div><small>'+who+' · '+['☆☆','★☆','★★'][s.energy]+' &nbsp; ♥ '+hp+'/'+max+'</small><b>'+H[i].name+'</b><div class="meter"><i style="width:'+(100*hp/max)+'%"></i></div><div class="bench">'+s.team.map((x,j)=>j===s.front?'':'<span>'+name(x.i)+' '+x.hp+'</span>').join('')+'</div></div>'
}
function actor(i,j,enter){
 let id=portraitId(i);
 return '<div class="duelist d'+j+(enter?' arrive':'')+'" style="--aura:#'+signatures[i][0]+';--tile:'+((id%4)*100/3)+'%;--sheet:url(/v2/actors'+Math.floor(id/4)+'.webp);--pace:'+(2+i%7/5)+'s">'+
 button('<img alt="'+H[i].name+'" src="'+img(i)+'">','detail',i,'portal')+'<div class="seal"></div><div class="bodyPose"><div class="inkHero"></div></div></div>'
}
function stage(sides,enter,venue=-1){
 return '<div class="theatre venue'+venue+'">'+sides.map((s,j)=>actor(current(s).i,j,enter)).join('')+'</div>'
}
function battlefield(f,net=false){
 let s=f.sides[0],foe=f.sides[1],i=current(s).i;
 let running=!net&&mode==='gauntlet',ability=net?effect(i):soloEffect(s),opponent=current(foe).i;
 let enter=!f.shown;f.shown=true;
 if(enter&&typeof Image!=='undefined')for(let unit of f.sides.flatMap(s=>s.team))new Image().src='/v2/actors'+Math.floor(portraitId(unit.i)/4)+'.webp';
 return '<div class="row spread">'+button('Rules','help')+button(read('fastDuel')?'2×':'1×','speed')+'<strong>'+(running?'G'+(getRun().step+1)+' · ':!net&&mode==='tactical'?'Tactical · ':!net&&mode==='season'?'Season · ':!net&&mode==='echo'?'Roster challenge · ':'')+'Round '+Math.min(18,f.turn)+' / 18</strong>'+(running?button('Pause','pauseRun'):button(net?'Forfeit':'Leave',net?'leave':'go','adventure'))+'</div><div class="gauges">'+battler(s,'You')+battler(foe,net?'Rival':'Opponent')+'</div>'+stage(f.sides,enter,net?2:running?[0,1,2,-1,3][getRun().step]:({25:1,26:-1,27:3,showcase:0,daily:2,draft:2,tactical:2,echo:2})[mode]??(mode==='season'&&typeof seasons!=='undefined'?seasons.find(s=>s.id===fight.season)?.venue??0:0))+'<p class="report" aria-live="polite">'+esc(f.report||'Choose your move.')+'</p>'+
 (net?'<small>'+f.left+'s left</small>':'<small>Incoming · '+incomingIntent(foe,f)+(foe.tide?' · Tide +1':'')+'</small>')+
 (f.locked?'<h2>Waiting for your rival…</h2>':'<div class="commands">'+button('⚔ Attack<br><small>Hit for '+(net?H[i].stats[0]:strikeValue(s,f.turn))+'</small>','move','hit','primary')+button('◈ Guard<br><small>Block '+(net?4:blockValue(s))+'</small>','move','guard')+(s.energy===2?button('✦ '+H[i].move+'<small>'+ability+'</small>','move','special','special'):'<span>✦ '+H[i].move+'<small>'+ability+'</small></span>')+'</div><div class="row center">'+s.team.map((x,j)=>x.hp&&j!==s.front?button('Tag '+name(x.i)+(net?'':' · '+((traitKeys[x.i]==='quick'?4:2)+(hasPerk(s,'relay')?2:0))),'move','tag'+j):'').join('')+'</div>')
}
function soloEffect(s){
 let x=current(s),stats=H[x.i].stats,d=stats[2]+(x.brew||0)+(hasPerk(s,'flare')?2:0),h=stats[3]+(hasPerk(s,'spring')?2:0);
 return 'Deal '+d+' damage'+(h?' and heal '+h:'')+'.'
}
function fightNotes(f){
 const [s,foe]=f.sides;
 pop('<h2>Solo traits</h2>'+[s,foe].map((team,j)=>'<h3>'+(j?'Opponent':'Your team')+'</h3>'+team.team.map(x=>'<p>'+H[x.i].name+' · '+traitText(x.i)+'</p>').join('')).join('')+perksOf(s).map(k=>relicCard(k,false)).join('')+button('Back to battle','close'))
}
function arena(){return fight.end&&mode==='gauntlet'?runResult():fight.end?results(fight.end,fight.pay):battlefield(fight)+'<button class="traitLine" data-op="traits">'+traitText(current(fight.sides[0]).i)+' <u>Team info</u></button>'}
function soloPrize(){
 return screen==='fight'&&fight?.end===1&&fight.rewarded!==false&&typeof victoryTrims==='function'?victoryTrims(fight.sides[0].team):''
}
function results(end,pay){return '<div class="desk">'+title('The ledger records',''+['','Victory!','Defeat','Draw'][end])+'<p>'+pay+'</p>'+soloPrize()+(!fullAccess()&&!trialRewards()?'<div class="trialNote"><b>Guest reward limit reached.</b><p>Practice stays free. Create an account to keep earning.</p>'+go('Unlock more rewards · Free','account','primary')+'</div>':'')+go('Battle hall','adventure','primary')+(screen==='fight'?button((mode==='draft'||mode==='tactical')?'Another rival':'Rematch','start',mode):'')+(screen==='fight'&&(mode==='draft'||mode==='tactical')?go('Change loaners','draft'):'')+go('Summon','summon')+'</div>'}
function finish(end){
 if(fight.end)return;
 if(end===1||end===2)sound?.say?.(H[current(fight.sides[0]).i]?.id,end===1?'win':'loss',end===2?'smudge.34.loss':null);
 if(mode==='echo'){fight.end=end;fight.rewarded=false;fight.pay='AI roster challenge · No progression rewards.';sound?.music('home');sound?.play(end===1?'win':end===2?'defeat':'guard');render();window.scrollTo(0,0);return}
 track('battle_end',{mode,result:end,rounds:fight.turn-1});fight.end=end;const rewarded=trialRewards();let ink=0,gold=0;
 if(rewarded){S.played++;contractEvent('activity')}
 sound?.music('home');if(end===2)sound?.play('defeat');if(end===1){
 if(rewarded){contractEvent('wins');if(mode==='gauntlet')contractEvent('gates');S.wins++;ink=55;gold=25;
 if(mode==='daily'&&S.daily!==day()){ink+=100;S.daily=day()}
 S.xp??={};fight.sides[0].team.forEach(({i})=>{const wins=S.xp[i];S.xp[i]=Number.isSafeInteger(wins)&&wins>0?Math.min(Number.MAX_SAFE_INTEGER,wins+1):1});
 }
 if(+mode===25+S.chapter){S.chapter++;if(rewarded){gold+=50;ink+=100}}
 sound?.play('win')}
 fight.pay=end===1?(rewarded?'+'+ink+' ink · +'+gold+' gold':'Practice victory · Unlock a free account for more rewards.'):'No recovery timer. Try a different lead.';
 if(mode==='season'&&typeof seasonPrize==='function')fight.pay+=seasonPrize();fight.rewarded=rewarded;S.ink+=ink;S.gold+=gold;if(mode==='gauntlet')finishGate(end);save();render();window.scrollTo(0,0)
}
const waitBeat=ms=>new Promise(r=>setTimeout(r,ms));
async function choreograph(stageEl,before,after,acts,demo=false,events=null){
 if(!stageEl?.animate)return;
 const reduced=document.body.classList.contains('still')||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){sound?.play(acts.includes('special')?'rare':'hit');return}
 const rate=read('fastDuel') ? .5 : 1,wait=n=>waitBeat(n*rate);
 const play=(el,frames,duration,delay=0)=>el.animate(frames,{duration:duration*rate,delay:delay*rate,easing:'ease-out',fill:'both'});
 const fx=(cls,x,y,color,txt='')=>{let e=document.createElement('span');e.className='spark '+cls;e.textContent=txt;e.style.cssText='left:'+x+'%;top:'+y+'%;color:#'+color;stageEl.append(e);return e};
 const body=j=>stageEl.querySelector('.d'+j+' .bodyPose'),pos=j=>j?76:24;
 const slots=acts.map((a,j)=>tag(a)?+a[3]:before[j].front);
 const ids=before.map((s,j)=>s.team[slots[j]].i);
 const replace=(i,j)=>{stageEl.querySelector('.d'+j).outerHTML=actor(i,j,true)};
 if(stageEl.querySelector('.arrive')){
 const entrance=stageEl.querySelector('.arrive .bodyPose')?.getAnimations().find(a=>a.animationName==='stepOut');
 if(entrance)await Promise.race([entrance.finished.catch(()=>{}),waitBeat(710)])
 }
 if(acts.some(tag)){
 sound?.play('tag');acts.forEach((a,j)=>{if(tag(a))replace(ids[j],j)});await waitBeat(690)
 }
 if(!stageEl.isConnected)return;
 for(let j=0;j<2;j++){
 if(acts[j]==='guard'){
 sound?.play('guard');let shield=fx('bubble',pos(j),57,'79faff');
 play(shield,[{transform:'scale(.1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],230)
 }}
 const special=acts.includes('special');
 if(special){
 sound?.play('rare');
 // Share the impact window with the existing choreography, including 2x speed.
 acts.forEach((a,j)=>{
  if(a!=='special')return;
  const id=ids[j],both=acts[1-j]==='special',dir=j?-1:1;
  const strip=fx('portraitFlash',both?25+50*j:50,45,signatures[id][0]);
  strip.style.backgroundImage='linear-gradient(90deg,#08091a8c,transparent 50%,#08091a8c),url('+img(id)+')';
  strip.style.width=both?'53%':'105%';strip.setAttribute('aria-hidden','true');
  play(strip,[{transform:'translateX('+(-dir*90)+'%) skewX(-12deg)',opacity:0},{offset:.2,opacity:1,transform:'translateX('+(-dir*5)+'%) skewX(-12deg)'},{offset:.7,opacity:1,transform:'translateX('+(dir*3)+'%) skewX(-12deg)'},{opacity:0,transform:'translateX('+(dir*50)+'%) skewX(-12deg)'}],510)
 });
 let title=fx('finisher',50,14,'ffe6a1',acts.map((a,j)=>a==='special'?H[ids[j]].move:'').filter(Boolean).join('  ×  '));
 play(title,[{opacity:0,transform:'translateX(-40%)'},{offset:.16,opacity:1,transform:'translateX(0)'},{offset:.82,opacity:1},{opacity:0}],1090);
 play(stageEl,[{filter:'brightness(1)'},{filter:'brightness(.83) saturate(1.55)'},{filter:'brightness(1)'}],1100);
 await wait(280)
 }
 if(!stageEl.isConnected)return;
 const impact=special?520:265;
 acts.forEach((a,j)=>{
 if(a==='guard'||a==='idle')return;
 let i=ids[j],el=body(j),[color,mark,path,cue,jump]=signatures[i],ult=a==='special',dir=j?-1:1;
 let dist=ult&&!['cut','dive'].includes(path)?10:acts[1-j]==='guard'||demo?57:34;
 const pose=(x,y,r)=>'translate('+dir*x+'%,'+y+'%) rotate('+dir*r+'deg)';
 play(el,[{transform:'none'},{offset:.28,transform:pose(-9,3,-9)},{offset:.63,transform:pose(dist*.5,-jump,-3)},{offset:.94,transform:pose(dist,-3,4)},{transform:pose(dist,0,4)}],impact);
 if(ult){
 if(!demo&&j===0)sound?.say?.(H[i].id,Math.random()<.5?'specialA':'specialB');
 if(sound?.sample)sound.sample(({25:'battle.13',26:'battle.14',27:'battle.15'})[i]||H[i].id+'.move',false,.85,sound.signature(H[i])||cue);
 else sound?.play(sound?.signature?.(H[i])||cue);
 if(i===25){
 const tide=fx('flood',50,100,color);
 play(tide,[{transform:'translateY(60%)'},{transform:'translateY(-28%)'},{opacity:0,transform:'translateY(35%)'}],900)
 }
 if(i===36||i===37){
 for(let z of [-1,1]){
 const echo=el.cloneNode(true);el.parentElement.append(echo);
 echo.querySelector('.inkHero').style.backgroundPositionY='100%';
 play(echo,[{opacity:0},{opacity:.75,transform:pose(42,z*26,12*z)},{opacity:0,transform:pose(100,0,0)}],560)
 }}
 if(i===31||i===28){
 const vortex=fx('vortex',pos(1-j),55,color);
 play(vortex,[{transform:'scale(.15)'},{transform:'scale(1) rotate(190deg)'},{transform:'scale(.01) rotate(340deg)'}],740)
 }
 const n=({rain:8,cut:4,arc:3,spin:6,wave:5,ray:5,pulse:3,dive:3,void:2})[path];
 for(let k=0;k<n;k++){
 let dest=pos(1-j),x=pos(j),y=54,mid=50,angle=0,scale=1,dy=0;
 if(path==='rain'){x=dest-20+k*5;y=-10;mid=x;angle=45}
 if(path==='arc')mid=8+k*11;
 if(path==='spin'){mid=50+Math.sin(k)*27;angle=480}
 if(path==='cut'){x=dest-dir*18;y=25+k*14;angle=120;scale=1.8}
 if(path==='wave'){y=86-k*6;mid=75-k*9;scale=2.8}
 if(path==='void'){x=dest;angle=360;scale=3.2}
 if(path==='pulse'){scale=2+k;angle=20}
 if(path==='ray'){dy=2*k-4;scale=1.4}
 if(path==='dive'){mid=7;angle=100}
 const bolt=fx('bolt '+path,x,y,color,mark);
 play(bolt,[{opacity:0,transform:'scale(.2)'},{opacity:1,top:mid+'%',left:(x+dest)/2+'%',transform:'scale('+scale+') rotate('+angle/2+'deg)'},{top:54+dy+'%',left:dest+'%',opacity:1,transform:'scale('+scale+') rotate('+angle+'deg)'},{offset:1,opacity:0}],impact*.82,impact*.18+k*12)
 }
 }
 });
 await wait(impact*.3);
 acts.forEach((a,j)=>{if(a!=='guard'&&a!=='idle')body(j).querySelector('.inkHero').style.backgroundPositionY='100%'});
 await wait(impact*.7);
 if(!stageEl.isConnected)return;
 if(acts.some(a=>a!=='guard')){
 sound?.play(special?'raid_ram':'hit');
 play(stageEl,[{transform:'none'},{transform:'translate(-1%,1%)'},{transform:'translate(1%,-.5%)'},{transform:'none'}],170)
 }
 let ko=false;
 acts.forEach((a,j)=>{
 let s=before[j],x=s.team[slots[j]],next=after[j].team[slots[j]],el=body(j),heal=events?events[j].heal:a==='special'?Math.min(H[x.i].stats[3],H[x.i].stats[1]-x.hp):0;
 let damage=x.hp+heal-next.hp;
 const num=(n,y,color)=>play(fx('scorePop',pos(j),y,color,n),[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'translateY(-20%) scale(1.3)'},{opacity:1,transform:'translateY(-65%)'},{opacity:0,transform:'translateY(-100%)'}],640);
 if(heal)num('+'+heal,33,'79ff9b');
 if(damage||a==='guard')num(damage?'−'+damage:'BLOCK',51,'fff8cf');
 if(damage){
 let color=signatures[ids[1-j]][0];
 for(let k=0;k<(special?18:8);k++){
 let part=fx('shard',pos(j),54,color);
 let t='rotate('+k*137+'deg)';
 play(part,[{transform:t+' translateX(0)'},{transform:t+' translateX('+(200+k%5*90)+'%)',opacity:0}],290+k*6)
 }}
 let offset=getComputedStyle(el).transform;
 play(el,[{transform:offset,filter:damage?'brightness(2.6)':'none'},{transform:'translate('+(j?1:-1)*(damage?13:0)+'%,0)',filter:'none'},{transform:'none'}],300);
 if(!next.hp){ko=true;play(el.parentElement,[{opacity:1},{filter:'brightness(3)',opacity:1},{opacity:0,transform:'translateY(-12%)'}],400,220)}
 });
 await wait(170);
 stageEl.querySelectorAll('.inkHero').forEach(e=>e.style.backgroundPositionY='0%');
 if(ko)sound?.play('ko');
 await wait(ko?480:special?400:260);
 if(ko&&stageEl.isConnected){
 let swap=false;
 after.forEach((s,j)=>{if(s.front!==slots[j]){swap=true;replace(current(s).i,j)}});
 if(swap)await waitBeat(640)
 }
}
async function animateRound(...args){
 try{await choreograph(...args)}catch(e){console.warn('Arena effects interrupted',e)}
}
async function previewMove(i,spot=false){
 const pair=[side([i]),side([spot?(i===36?31:36):25])],after=structuredClone(pair);
 after[1].team[0].hp=Math.max(0,after[1].team[0].hp-H[i].stats[2]);
 pop('<h2>'+H[i].move+'</h2>'+stage(pair,true,({25:1,26:-1,27:3})[i]??0)+'<p>'+effect(i)+'</p>'+button('Replay',spot?'showcase':'preview',i,'special')+(spot?(i===36?button('Fight now','start','showcase','primary'):go('Battle hall','adventure')):button('Back to card','inspect',i)));
 const el=modal.querySelector('.theatre');
 await waitBeat(850);
 if(!el.isConnected||!modal.open)return;
 await animateRound(el,pair,after,['special','idle'],true)
}
async function move(a){
 if(lock)return;lock=true;
 try{
 if(screen==='live'){await duel('move',{action:a,turn:online.turn});return}
 if(screen!=='fight'||fight.end)return;
 const mine=fight.sides[0];
 if(!['hit','guard','special','tag0','tag1','tag2'].includes(a)||a==='special'&&mine.energy!==2||tag(a)&&(!mine.team[+a[3]]?.hp||mine.front===+a[3]))return;
 let f=fight,acts=[a,f.ai],before=structuredClone(f.sides);
 let {end,events,log}=soloResolve(f.sides,acts,f.turn++);
 f.report=acts.map((a,i)=>{
 let j=tag(a)?+a[3]:before[i].front,x=before[i].team[j],loss=x.hp-f.sides[i].team[j].hp;
 return name(x.i)+' · '+(a==='special'?H[x.i].move:tag(a)?'tag':a)+(loss?' '+(loss>0?'−':'+')+Math.abs(loss)+' HP':'')
 }).join('  /  ');
 if(log.length)f.report+=' · '+log.join(' · ');
 await animateRound(main.querySelector('.theatre'),before,f.sides,acts,false,events);
 if(f!==fight||screen!=='fight'||fight.end)return;
 if(end)finish(end);else{if(f.sides[0].energy===2&&before[0].energy!==2)sound?.play('ready');plan();checkpoint();render()}
 }finally{lock=false}
}
let querying=false;
async function duel(op,p={}){
 if(querying&&op==='read')return;
 if(querying&&op==='move'){while(querying)await waitBeat(40);if(online.finished||online.turn!==p.turn)return}
 if(!session||!cloud||S.team.length!==3)return toast('Sign in and recruit your three starters first.');
 querying=true;
 try{
 let d=await rpc(op,{team:S.team,code:online?.code,...p},'archive_duel');
 if(op==='read'&&(screen!=='live'||d.turn<online.turn||d.code!==online.code))return;
 if(d.pos===2)d.sides.reverse();
 if(d.report&&screen==='live'&&online?.code===d.code&&online.sides.length===2&&d.turn===online.turn+1){
 const acts=d.report.split(' · ');if(d.pos===2)acts.reverse();
 if(op==='read')lock=true;
 try{await animateRound(main.querySelector('.theatre'),online.sides,d.sides,acts)}finally{if(op==='read')lock=false}
 }
 d.shown=online?.code===d.code&&online.shown;
 if(d.report){const parts=d.report.replace(/tag[0-2]/g,'tag').split(' · ');d.report='You · '+parts[d.pos-1]+' / Rival · '+parts[2-d.pos]}
 if(op==='read'&&online.turn===d.turn&&online.sides.length===d.sides.length&&!d.finished&&d.locked===online.locked){online.left=d.left;let e=main.querySelector(':scope > small');if(e)e.textContent=d.left+'s left';return}
 if(d.finished&&!online?.finished){sound?.music('home');sound?.play(d.finished===d.pos?'win':d.finished===3?'guard':'defeat')}online=d;write(localKey+'-match',d.finished?null:d.code);if(screen!=='live')nav('live');else render()
 }finally{querying=false}
}
function liveRoom(){
 if(online.finished)return results(online.finished===3?3:online.finished===online.pos?1:2,'Friend duel · Result recorded');
 if(online.sides.length===1)return title('Private table','Invite a friend')+box('<p>Send this link to one other signed-in player. Your first turn starts when they join.</p>'+button('Share invitation','invite','','primary')+'<p class="url">'+inviteUrl()+'</p>'+button('Cancel table','leave'));
 return battlefield(online,true)
}
function inviteUrl(){return location.origin+'/play?duel='+online.code}
setInterval(()=>{if(screen==='live'&&!online.finished&&!document.hidden&&!lock)duel('read').catch(()=>toast('Reconnecting…'))},2600)
