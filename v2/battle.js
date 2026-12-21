function adventure(){
 if(S.team.length<3)return title('Your first battle','Assemble three heroes')+strip()+button('Recruit the starters','starter','','primary');
 return title('Pick your challenge','Battle hall')+strip()+'<div class="row center">'+go('Edit party','heroes')+button('How to play','help')+'</div><div class="tiles">'+[25,26,27].map((i,k)=>box('<img class="boss" src="'+img(i)+'"><div class="eyebrow">Chapter 0'+(k+1)+'</div><h2>'+H[i].name+'</h2><p>'+['Something under Rome ate the dock.','The outback has declared war.','She’s back. And she saw your timesheet.'][k]+'</p>'+(S.chapter>=k?button(S.chapter>k?'Replay':'Fight','start',i,'primary'):'<small>Win chapter '+k+' to unlock</small>'))).join('')+
 box('<h2>Daily draft</h2><p>Borrow three heroes in a daily matchup. First win pays a bonus 100 ink.</p>'+button(S.daily===day()?'Play again':'Play today','start','daily'))+
 box('<h2>Practice table</h2><p>Fight a random rival party. Test your favorite combinations.</p>'+button('Practice','start','practice'))+
 box('<h2>Friend duel</h2><p>Invite a friend to a private live match. Both players need accounts.</p>'+(session&&cloud&&news?button('Create invite','create')+(read(localKey+'-match')?button('Reopen table','resume'):''):session?'<small>Duels unavailable</small>':go('Sign in','account')))+'</div>'
}
function info(){pop('<h2>Last party standing</h2><p>Moves resolve together. Attack deals the crossed swords value. Guard blocks 4. Tag switches heroes before damage, blocks 1 and strikes for 2.</p><p>Each normal action charges one star. At two, unleash the active card’s ability. Healing happens before damage.</p><p>Zero health brings the next hero in. After 18 rounds, highest total health wins. Online turns last 120 seconds.</p>'+button('Got it','close','','primary'))}
function side(ids){return {team:ids.map(i=>({i,hp:H[i].stats[1]})),front:0,energy:0}}
const current=s=>s.team[s.front],sum=s=>s.team.reduce((n,x)=>n+x.hp,0),tag=a=>a.startsWith('tag');
function start(k){
 let seed=Math.floor(now()/86400000),ids=range(6).map(i=>(seed+7*i)%25),shuffle=range(25);if(k==='practice')for(let j=24;j;j--){let i=Math.floor(Math.random()*(j+1));[shuffle[j],shuffle[i]]=[shuffle[i],shuffle[j]]}
 track('battle_start',{mode:k});mode=k;fight={sides:[side(k==='daily'?ids.slice(0,3):S.team),side(k==='daily'?ids.slice(3):k==='practice'?shuffle.slice(0,3):[+k])],turn:1,report:'Strike or tag to charge your special.',end:0};plan();nav('fight')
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
function battler(s,who){
 let {i,hp}=current(s),max=H[i].stats[1];
 return '<div class="fighter"><small>'+who+' &nbsp; '+['☆☆','★☆','★★'][s.energy]+'</small>'+button(card(i,true),'detail',i,'plain')+'<div class="meter"><i style="width:'+(100*hp/max)+'%"></i></div><strong>♥ '+hp+' / '+max+'</strong><div class="bench">'+s.team.map((x,j)=>j===s.front?'':'<span>'+name(x.i)+' '+x.hp+'</span>').join('')+'</div></div>'
}
function battlefield(f,net=false){
 let s=f.sides[0],foe=f.sides[1],i=current(s).i;
 return '<div class="row spread">'+button('Rules','help')+'<strong>Round '+Math.min(18,f.turn)+' / 18</strong>'+button(net?'Forfeit':'Leave',net?'leave':'go','adventure')+'</div><div class="field">'+battler(s,'You')+'<i>vs</i>'+battler(foe,net?'Rival':'Opponent')+'</div><p class="report" aria-live="polite">'+esc(f.report||'Choose your move.')+'</p>'+
 (net?'<small>'+f.left+'s left</small>':'<small>Incoming · '+({hit:'Attack for '+H[current(foe).i].stats[0],guard:'Guard',special:H[current(foe).i].move+' — '+effect(current(foe).i)})[f.ai]+'</small>')+
 (f.locked?'<h2>Waiting for your rival…</h2>':'<div class="commands">'+button('⚔ Attack<br><small>Hit for '+H[i].stats[0]+'</small>','move','hit','primary')+button('◈ Guard<br><small>Block 4</small>','move','guard')+(s.energy===2?button('✦ '+H[i].move+'<small>'+effect(i)+'</small>','move','special','special'):'<span>✦ '+H[i].move+'<small>'+effect(i)+'</small></span>')+'</div><div class="row center">'+s.team.map((x,j)=>x.hp&&j!==s.front?button('Tag '+name(x.i),'move','tag'+j):'').join('')+'</div>')
}
function arena(){return fight.end?results(fight.end,fight.pay):battlefield(fight)}
function results(end,pay){return '<div class="desk">'+title('The ledger records',''+['','Victory!','Defeat','Draw'][end])+'<p>'+pay+'</p>'+go('Battle hall','adventure','primary')+(screen==='fight'?button('Rematch','start',mode):'')+go('Summon','summon')+'</div>'}
function finish(end){
 track('battle_end',{mode,result:end,rounds:fight.turn-1});fight.end=end;S.played++;let ink=0,gold=0;
 if(end===1){S.wins++;ink=55;gold=25;
 if(mode==='daily'&&S.daily!==day()){ink+=100;S.daily=day()}
 if(+mode===25+S.chapter){S.chapter++;gold+=50;ink+=100}
 fight.sides[0].team.forEach(x=>S.xp[x.i]=(S.xp[x.i]||0)+1);sound?.play('win')}
 fight.pay=end===1?'+'+ink+' ink · +'+gold+' gold':'No recovery timer. Try a different lead.';
 S.ink+=ink;S.gold+=gold;save();render()
}
function flash(a){
 sound?.play(a==='guard'?'guard':a==='special'?'rare':tag(a)?'flip':'hit');
 const field=$('.field');if(!field)return;field.classList.add(a==='special'?'blast':'lunge');for(let i=0;i<16;i++){let p=document.createElement('i');p.className='ember';p.style.cssText='--angle:'+i*22.5+'deg';field.append(p)}
}
async function move(a){
 if(lock)return;lock=true;
 try{
 if(screen==='live'){await duel('move',{action:a,turn:online.turn});flash(a);return}
 if(screen!=='fight'||fight.end)return;
 let f=fight;flash(a);let acts=[a,f.ai];
 f.report=acts.map((a,i)=>name(current(f.sides[i]).i)+' · '+(a==='special'?H[current(f.sides[i]).i].move:tag(a)?'tag':a)).join('  /  ');
 let was=f.sides.map(s=>current(s).hp),old=f.sides.map(s=>current(s));let end=resolve(f.sides,acts,f.turn++);let diff=old.map((x,i)=>x.hp-was[i]);f.report+=' · '+diff.map(x=>x>0?'+'+x:x).join(' / ')+' HP';document.querySelectorAll('.fighter').forEach((el,i)=>{let n=document.createElement('b');n.className='float';n.textContent=diff[i]===0?'Blocked':(diff[i]>0?'+':'')+diff[i];el.append(n)});
 await new Promise(r=>setTimeout(r,a==='special'?780:430));
 if(f!==fight||screen!=='fight'||fight.end)return;
 if(end)finish(end);else{plan();render()}
 }finally{lock=false}
}
let querying=false;
async function duel(op,p={}){
 if(querying&&op==='read')return;
 if(!session||!cloud||S.team.length!==3)return toast('Sign in and recruit your three starters first.');
 querying=true;
 try{
 let d=await rpc(op,{team:S.team,code:online?.code,...p},'archive_duel');
 if(op==='read'&&(screen!=='live'||d.turn<online.turn||d.code!==online.code))return;
 if(d.pos===2)d.sides.reverse();
 if(d.report){const parts=d.report.replace(/tag[0-2]/g,'tag').split(' · ');d.report='You · '+parts[d.pos-1]+' / Rival · '+parts[2-d.pos]}
 if(op==='read'&&online.turn===d.turn&&online.sides.length===d.sides.length&&!d.finished&&d.locked===online.locked){online.left=d.left;let e=main.querySelector(':scope > small');if(e)e.textContent=d.left+'s left';return}
 online=d;write(localKey+'-match',d.finished?null:d.code);if(screen!=='live')nav('live');else render()
 }finally{querying=false}
}
function liveRoom(){
 if(online.finished)return results(online.finished===3?3:online.finished===online.pos?1:2,'Friend duel · Result recorded');
 if(online.sides.length===1)return title('Private table','Invite a friend')+box('<p>Send this link to one other signed-in player. Your first turn starts when they join.</p>'+button('Share invitation','invite','','primary')+'<p class="url">'+inviteUrl()+'</p>'+button('Cancel table','leave'));
 return battlefield(online,true)
}
function inviteUrl(){return location.origin+'/play?duel='+online.code}
setInterval(()=>{if(screen==='live'&&!online.finished&&!document.hidden&&!lock)duel('read').catch(()=>toast('Reconnecting…'))},2600)
