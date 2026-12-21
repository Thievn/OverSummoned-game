function adventure(){
 if(S.team.length<3)return trials()+title('Or start the campaign','Assemble three heroes')+strip()+button('Recruit the starters','starter','','primary');
 return title('Pick your challenge','Battle hall')+strip()+'<div class="row center">'+go('Edit party','heroes')+button('How to play','help')+'</div>'+trials()+'<div class="tiles">'+[25,26,27].map((i,k)=>box('<img class="boss" src="'+img(i)+'"><div class="eyebrow">Chapter 0'+(k+1)+'</div><h2>'+H[i].name+'</h2><p>'+['A drowned god rises beneath Rome.','The outback has declared war.','She’s back. And she saw your timesheet.'][k]+'</p>'+(S.chapter>=k?button(S.chapter>k?'Replay':'Fight','start',i,'primary'):'<small>Win chapter '+k+' to unlock</small>'))).join('')+
 box('<h2>Daily draft</h2><p>Borrow three heroes in a daily matchup. First win pays a bonus 100 ink.</p>'+button(S.daily===day()?'Play again':'Play today','start','daily'))+
 box('<h2>Practice table</h2><p>Fight a random rival party. Test your favorite combinations.</p>'+button('Practice','start','practice'))+
 box('<h2>Friend duel</h2><p>Invite a friend to a private live match. Both players need accounts.</p>'+(session&&cloud&&news?button('Create invite','create')+(read(localKey+'-match')?button('Reopen table','resume'):''):session?'<small>Duels unavailable</small>':go('Sign in','account')))+'</div>'
}
function info(){pop('<h2>Last party standing</h2><p>Moves resolve together. Attack deals the crossed swords value. Guard blocks 4. Tag switches heroes before damage, blocks 1 and strikes for 2.</p><p>Each normal action charges one star. At two, unleash the active card’s ability. Healing happens before damage.</p><p>Zero health brings the next hero in. After 18 rounds, highest total health wins. Online turns last 120 seconds.</p>'+button('Got it','close','','primary'))}
function side(ids){return {team:ids.map(i=>({i,hp:H[i].stats[1]})),front:0,energy:0}}
const current=s=>s.team[s.front],sum=s=>s.team.reduce((n,x)=>n+x.hp,0),tag=a=>a.startsWith('tag');
function start(k){
 let seed=Math.floor(now()/86400000),ids=range(6).map(i=>playable[(seed+7*i)%playable.length]),shuffle=playable.slice(),trial=String(k).startsWith('rift');if(k==='practice')for(let j=shuffle.length-1;j;j--){let i=Math.floor(Math.random()*(j+1));[shuffle[j],shuffle[i]]=[shuffle[i],shuffle[j]]}
 track('battle_start',{mode:k});mode=k;fight={sides:[side(k==='showcase'?[36,39,28]:trial?riftTeam(k):k==='daily'?ids.slice(0,3):S.team),side(k==='showcase'?[31,37,38]:trial?riftTeam('rift'+((+k.slice(-1)+1)%4)):k==='daily'?ids.slice(3):k==='practice'?shuffle.slice(0,3):[+k])],turn:1,report:'Strike or tag to charge your special.',end:0};if(k==='showcase'){fight.sides[0].energy=2;fight.report='Free opening special · Try Mirror Massacre!'}plan();nav('fight')
}
function plan(){
 let f=fight.sides[1];fight.ai=f.energy===2?'special':fight.turn%4===0?'guard':'hit'
}
function resolve(sides,acts,turn){
 let damages=acts.map((a,i)=>{
 let s=sides[i],x=current(s),[atk,h,d,r]=H[x.i].stats;
 if(a==='special'){s.energy=0;x.hp=Math.min(h,x.hp+r);return d}
 s.energy=Math.min(2,s.energy+1);
 if(tag(a)){s.front=+a[3];return 2}return a==='hit'?atk:0});
 sides.forEach((s,i)=>{let x=current(s);x.hp=Math.max(0,x.hp-Math.max(0,damages[1-i]-(acts[i]==='guard'?4:tag(acts[i])?1:0)));if(!x.hp&&sum(s))s.front=s.team.findIndex(o=>o.hp)});
 let [a,b]=sides.map(sum);return a*b===0||turn>=18?a===b?3:a>b?1:2:0
}
const rifts=['Orbit breakers','Lost kingdoms','Beyond the glass','Wild cards'];
function riftTeam(k){return range(3).map(j=>28+(+k.slice(-1)+4*j)%12)}
function trials(){
 return '<section class="panel trials"><div class="eyebrow">New · Rift trials</div><h2>Borrow a team</h2><p>Try 12 new heroes for free. Pick a trio to fight. Two moves charge your special.</p><div class="trialList">'+rifts.map((t,i)=>button('<span>'+riftTeam('rift'+i).map(pic).join('')+'</span>'+t,'start','rift'+i)).join('')+'</div></section>'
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
 'ff76f1 ♦ rain rare 16','fff0d9 ◭ cut raid_claw 28','ffb635 ♫ pulse raid_rise 7','d48aff ✦ spin rare 22'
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
function stage(sides,enter){
 return '<div class="theatre">'+sides.map((s,j)=>actor(current(s).i,j,enter)).join('')+'</div>'
}
function battlefield(f,net=false){
 let s=f.sides[0],foe=f.sides[1],i=current(s).i;
 let enter=!f.shown;f.shown=true;
 if(enter&&typeof Image!=='undefined')for(let unit of f.sides.flatMap(s=>s.team))new Image().src='/v2/actors'+Math.floor(portraitId(unit.i)/4)+'.webp';
 return '<div class="row spread">'+button('Rules','help')+button(read('fastDuel')?'2×':'1×','speed')+'<strong>Round '+Math.min(18,f.turn)+' / 18</strong>'+button(net?'Forfeit':'Leave',net?'leave':'go','adventure')+'</div><div class="gauges">'+battler(s,'You')+battler(foe,net?'Rival':'Opponent')+'</div>'+stage(f.sides,enter)+'<p class="report" aria-live="polite">'+esc(f.report||'Choose your move.')+'</p>'+
 (net?'<small>'+f.left+'s left</small>':'<small>Incoming · '+({hit:'Attack for '+H[current(foe).i].stats[0],guard:'Guard',special:H[current(foe).i].move+' — '+effect(current(foe).i)})[f.ai]+'</small>')+
 (f.locked?'<h2>Waiting for your rival…</h2>':'<div class="commands">'+button('⚔ Attack<br><small>Hit for '+H[i].stats[0]+'</small>','move','hit','primary')+button('◈ Guard<br><small>Block 4</small>','move','guard')+(s.energy===2?button('✦ '+H[i].move+'<small>'+effect(i)+'</small>','move','special','special'):'<span>✦ '+H[i].move+'<small>'+effect(i)+'</small></span>')+'</div><div class="row center">'+s.team.map((x,j)=>x.hp&&j!==s.front?button('Tag '+name(x.i),'move','tag'+j):'').join('')+'</div>')
}
function arena(){return fight.end?results(fight.end,fight.pay):battlefield(fight)}
function results(end,pay){return '<div class="desk">'+title('The ledger records',''+['','Victory!','Defeat','Draw'][end])+'<p>'+pay+'</p>'+go('Battle hall','adventure','primary')+(screen==='fight'?button('Rematch','start',mode):'')+go('Summon','summon')+'</div>'}
function finish(end){
 track('battle_end',{mode,result:end,rounds:fight.turn-1});fight.end=end;S.played++;let ink=0,gold=0;
 sound?.music('home');if(end===2)sound?.play('defeat');if(end===1){S.wins++;ink=55;gold=25;
 if(mode==='daily'&&S.daily!==day()){ink+=100;S.daily=day()}
 if(+mode===25+S.chapter){S.chapter++;gold+=50;ink+=100}
 fight.sides[0].team.forEach(x=>S.xp[x.i]=(S.xp[x.i]||0)+1);sound?.play('win')}
 fight.pay=end===1?'+'+ink+' ink · +'+gold+' gold':'No recovery timer. Try a different lead.';
 S.ink+=ink;S.gold+=gold;save();render()
}
const waitBeat=ms=>new Promise(r=>setTimeout(r,ms));
async function choreograph(stageEl,before,after,acts,demo=false){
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
 sound?.play('flip');acts.forEach((a,j)=>{if(tag(a))replace(ids[j],j)});await waitBeat(690)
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
 sound?.play(cue);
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
 let s=before[j],x=s.team[slots[j]],next=after[j].team[slots[j]],el=body(j),heal=a==='special'?Math.min(H[x.i].stats[3],H[x.i].stats[1]-x.hp):0;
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
 if(ko)sound?.play('raid_ko');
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
 pop('<h2>'+H[i].move+'</h2>'+stage(pair,true)+'<p>'+effect(i)+'</p>'+button('Replay',spot?'showcase':'preview',i,'special')+(spot?(i===36?button('Fight now','start','showcase','primary'):go('Battle hall','adventure')):button('Back to card','inspect',i)));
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
 let f=fight,acts=[a,f.ai],before=structuredClone(f.sides);
 let end=resolve(f.sides,acts,f.turn++);
 f.report=acts.map((a,i)=>{
 let j=tag(a)?+a[3]:before[i].front,x=before[i].team[j],loss=x.hp-f.sides[i].team[j].hp;
 return name(x.i)+' · '+(a==='special'?H[x.i].move:tag(a)?'tag':a)+(loss?' '+(loss>0?'−':'+')+Math.abs(loss)+' HP':'')
 }).join('  /  ');
 await animateRound(main.querySelector('.theatre'),before,f.sides,acts);
 if(f!==fight||screen!=='fight'||fight.end)return;
 if(end)finish(end);else{if(f.sides[0].energy===2&&before[0].energy!==2)sound?.play('ready');plan();render()}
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
