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
let offlineRev=null;let S=read(key)||fresh(),screen='home',fight=null,mode='',timer,lock=false,view='All',online=null,install,session,owner=false,rev=0,cloud=false,paused=false,ready=false,dirty=false,saving=false,localKey=key,notice='',news=true;
const client=window.supabase?.createClient(endpoint,publicKey);
function toast(s){const el=$('#toast');(modal.open?modal:document.body).append(el);el.textContent=s;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3600)}
function pop(html){document.body.append($('#toast'));modal.innerHTML=button('×','close','','close')+html;if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){modal.close()}
function bar(){
 $('#balance').innerHTML='<b>✦ '+S.ink+'</b> <span>● '+S.gold+'</span>';
 $('#account').textContent=session?(paused?'Paused':cloud?(saving?'Saving…':dirty?'Retry sync':'Account'):'Local'):'Guest';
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
 try{while(dirty){dirty=false;let reply=await rpc('save',{rev,state:structuredClone(S)});rev=reply.revision;write(localKey+'-rev',rev);if(!dirty)localStorage.removeItem(localKey+'-pending')}}catch(e){dirty=true;toast('Saved locally. '+e.message)}finally{saving=false;bar()}
}
window.addEventListener('online',sync);
function nav(to){
 if(screen==='live'&&online&&!online.finished&&to!=='live'&&online.sides.length===2){toast('Finish or forfeit this duel before leaving.');return}if(screen==='fight'&&fight&&!fight.end&&to!=='fight'){pop('<h2>Leave battle?</h2><p>This will count as a loss.</p>'+button('Concede','concede',to,'primary')+button('Keep fighting','close'));return}
 close();screen=to;bar();window.scrollTo(0,0);
 sound?.music(['fight','live'].includes(to)?'raid':'home');render()
}
function render(){
 bar();main.className=screen;document.body.classList.toggle('combat',screen==='fight'||screen==='live');
 main.innerHTML=({home,summon,heroes,adventure,work,fight:arena,live:liveRoom,account,admin,shop}[screen]||home)();
 tick()
}
function home(){
 let n=S.owned.length,first=n===0;
 return '<div class="banner"><div class="sparks"></div><div class="copy">'+title('The Archive &nbsp; / &nbsp; Chapter '+(Math.min(3,S.chapter+1)),first?'History went<br><i>terribly wrong.</i>':'Welcome back,<br><i>Keeper.</i>')+
 '<p>'+(first?'One otter. One forbidden stamp. Summon 37 unlikely heroes and take three into battle.':'“I was only supposed to stamp one page. The rest happened very quickly.” — Smudge')+'</p>'+
 (first?button('✦ &nbsp; Summon your first hero','pull','','primary'):n<3?button('✦ &nbsp; Complete your team','starter','','primary'):go('⚔ &nbsp; To battle','adventure','primary'))+
 '<small>'+(first?'Free to play  ·  No account needed':n+' / 37 heroes  ·  '+S.wins+' wins')+'</small></div></div>'+
 (first?'<div class="row center">'+go('Try the Rift · Borrow a team','adventure')+'</div>':'')+
 (notice?box('✦ &nbsp; '+esc(notice)):'')+
 '<div class="row spread"><h2>'+(n?'Your party':'Meet the troublemakers')+'</h2>'+go('See collection →','heroes','link')+'</div>'+
 '<div class="featured">'+(n?S.team:[0,1,2]).map(i=>button(card(i,true),'inspect',i,'plain')).join('')+'</div>'+
 '<div class="tiles">'+box('<div class="eyebrow">Daily delivery</div><h2>Lost property</h2><p>Smudge found ink in a coat from 1422.</p>'+(S.bonus===day()?'<small>Claimed · More tomorrow</small>':button('Claim 100 ink','gift')))+box('<div class="eyebrow">While you’re away</div><h2>Field work</h2><p data-job>Send your party out for gold and ink.</p>'+go('Open jobs','work'))+box('<div class="eyebrow">Earned cosmetics</div><h2>Ink & gilding</h2><p>Change the atmosphere of your Archive.</p>'+go('Midnight Masquerade','shop'))+'</div>'
}
function strip(){return '<div class="row party">'+[0,1,2].map(j=>S.team[j]!=null?button(pic(S.team[j])+'<small>'+name(S.team[j])+'</small>','inspect',S.team[j],'plain'):go('＋','summon')).join('')+'</div>'}
function summon(){
 const ready=S.stamp>=5;
 return title('The summoning desk','Call a hero')+'<div class="desk"><div class="ring"><img src="/v2/otter512.png" alt="Smudge"></div><h2>'+(ready?'The ledger is shaking…':'“One more couldn’t hurt.”')+'</h2><p>'+S.owned.length+' / 37 collected &nbsp; · &nbsp; '+S.ink+' ink</p>'+
 (S.owned.length<3?button('Open starter pack','starter','','primary'):ready?button('⚡ Oversummon','over','','primary')+button('Stabilize · 150 ink','steady'):S.owned.length===37?go('Collection complete · Battle','adventure','primary'):button('Summon · 100 ink','pull','','primary')+button('Open '+Math.min(3,5-S.stamp,37-S.owned.length)+' · '+100*Math.min(3,5-S.stamp,37-S.owned.length)+' ink','pack'))+
 '<div class="meter"><i style="width:'+S.stamp*20+'%"></i></div><small>'+S.stamp+' / 5 stamps to Oversummon</small></div>'+
 box('<h3>How the ledger works</h3><p>Kevin, Marco and Maya are free. Normal draws cost 100 ink and pick equally from the remaining heroes. No duplicates. Rarity is a card finish. Every fifth draw unlocks a free surprise or 150 ink.</p>'+go('Earn ink','work')+go('Fight for ink','adventure'))
}
function reveal(ids,heading){
 sound?.play('summon');pop('<div class="eyebrow">'+heading+'</div><div class="reveal '+(ids.length>1?'multi':'')+'">'+ids.map(i=>button(card(i,ids.length>1),'inspect',i,'plain')).join('')+'</div><p>'+ids.map(i=>H[i].name).join(' · ')+'</p>'+(S.team.length===3?go('Take them to battle','adventure','primary'):button('Meet Marco & Maya','starter','','primary'))+go('My heroes','heroes'))
}
function draw(n,over=false){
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
 S.owned.push(...ids);track('summon',{count:ids.length,edition:over?'overflow':'regular'});S.pulls+=ids.length;for(let i of ids)if(S.team.length<3)S.team.push(i);
 save();render();reveal(ids,over?'Overflow • A tear in time':starter.length?'Founding party':'New arrival')
}
function heroes(){
 let list=playable.filter(i=>view==='Rift'?i>=28:view==='All'||(view==='Owned'?S.owned.includes(i):view==='Missing'?!S.owned.includes(i):S.fav.includes(i)));
 return title('Two editions  /  '+S.owned.length+' of 37','Hero binder')+strip()+'<p>Tap a card to read its story or swap it into your party. The first hero leads.</p><div class="row">'+['All','Rift','Owned','Missing','Favorites'].map(x=>button(x,'filter',x,view===x?'current':'')).join('')+'</div><div class="binder">'+list.map(i=>button(card(i,true)+'<small>'+(S.team.includes(i)?'Party '+(S.team.indexOf(i)+1):S.owned.includes(i)?'Owned':'Undiscovered')+(S.fav.includes(i)?' ★':'')+'</small>','inspect',i,'plain '+(S.owned.includes(i)?'':'missing'))).join('')+'</div>'+(list.length?'':'<p>No cards here yet. Open any card to mark it as a favorite.</p>')
}
function inspect(i,back=false){
 const h=H[i],on=S.team.includes(i);
 pop((back?box('<h2>'+h.name+'</h2><p>'+esc(h.bio)+'</p><h3>'+h.move+'</h3><p>'+effect(i)+' Charge with two ordinary actions.</p><p>Wins with your party · '+(S.xp[i]||0)+'</p>'+button('Turn over','inspect',i)):button(card(i),'flip',i,'plain fullcard'))+
 button('▶ Watch '+h.move,'preview',i,'special')+'<div class="row center">'+button(back?'Art':'Story',''+(back?'inspect':'flip'),i)+button(S.fav.includes(i)?'★ Saved':'☆ Favorite','fav',i)+button('Share','share',i)+'</div>'+
 (S.owned.includes(i)?on?(S.team[0]===i?'<small>Party leader</small>':button('Make leader','lead',i,'primary')):'<p>Replace a party member</p>'+S.team.map((j,k)=>button(name(j),'swap',i+','+k)).join(''):go('Visit summoning desk','summon','primary')))
}
const jobs=[['Roman Dock',1,45,15],['The Speakeasy',30,135,45],['The Outback',240,350,100]];
function work(){
 return title('Field assignments','Send Smudge to work')+'<p>Jobs run while you’re away. You can still use your team in battle.</p>'+strip()+
 (S.job?box('<h2>'+jobs[S.job.i][0]+'</h2><p data-job></p>'+button('Collect haul','collect','','primary')):'<div class="tiles">'+jobs.map(([n,m,i,g],k)=>box('<h2>'+n+'</h2><p>'+m+' min · '+i+' ink · '+g+' gold</p>'+button('Start job','job',k))).join('')+'</div>')
}
function tick(){
 if(S.job){let t=Math.max(0,Math.ceil((S.job.end-now())/1000));document.querySelectorAll('[data-job]').forEach(el=>el.textContent=t?jobs[S.job.i][0]+' · '+Math.floor(t/60)+'m '+t%60+'s left':'Your haul is ready!')}
}
setInterval(tick,1000);
function shop(){return title('Cosmetics only','Archive editions')+looks()+'<p>Earn gold through jobs and victories. All styles are permanent.</p><div class="tiles">'+['Midnight','Rose quartz','Jade tide','Royal violet'].map((n,i)=>box('<div class="swatch" data-skin="'+i+'"></div><h2>'+n+'</h2>'+button(S.skin===i?'Equipped':S.skins.includes(i)?'Equip':'Unlock · '+i*75+' gold','skin',i))).join('')+'</div>'}
