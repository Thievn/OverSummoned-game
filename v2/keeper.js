let roster,offset=0,query='',onlineRecord='',issue='';
const incoming=new URL(location.href).searchParams.get('duel')||read('duelInvite');
function account(){let cfg=sound.config();return title('Keeper profile','Your ledger')+
 (incoming?box('<h2>Friend invitation</h2>'+(session&&S.team.length===3?button('Join friend','join'):session?go('Get starter party','summon'):'Sign in on this device first.')):'')+
 '<div class="tiles">'+box('<h2>'+S.wins+' victories</h2><p>'+S.played+' solo matches · '+S.pulls+' heroes summoned</p><small>'+esc(onlineRecord)+'</small>'+go('Archive styles','shop'))+
 box('<h2>'+(session?'Account':'Cloud save')+'</h2>'+(session?'<p>'+esc(session.user.email)+'</p><p>'+esc(issue|| (paused?'Online play paused':cloud?'Cloud revision '+rev:'Playing locally'))+'</p>'+button('Sign out','logout')+(dirty?button('Retry sync','retry'):'')+(owner?go('Owner dashboard','admin'):''):'<p>Guest progress stays in this browser. Sign in by email to keep a copy. Open the link in this browser. An existing cloud game will load separately.</p><form id="login"><input required type="email" aria-label="Email" autocomplete="email" placeholder="you@example.com"><label><input type="checkbox" required> I’m 13 or older and agree to the <a href="/terms">terms</a> and <a href="/privacy">privacy policy</a>. Under 18? Get a parent’s permission.</label><button class="primary">Email sign-in link</button></form>'+button('Continue with Google','google')+'<p><a href="/classic-login">Existing beta password</a></p>'))+
 box('<h2>Sound & display</h2>'+button('Effects · '+(cfg.sfx?'on':'off'),'audio','sfx')+button('Music · '+(cfg.music?'on':'off'),'audio','music')+button('Motion · '+(document.body.classList.contains('still')?'reduced':'normal'),'motion')+button('Install app','install'))+'</div>'}
function installHelp(){if(install){install.prompt();install=null;return}
 pop('<h2>Play from your home screen</h2><p>In Android Chrome, open the ⋮ menu and choose Add to Home screen, then Install if offered. In Safari on iPhone, use Share → Add to Home Screen.</p><p>Sign in first to carry your collection between browsers. Open once online to load the offline artwork.</p>')}
function looks(){return '<h2>Midnight Masquerade</h2><p>Alternate portraits · 100 gold each · Same battle stats</p><div class="binder">'+costumes.map((i,j)=>button('<img class="boss" src="/v2/h'+(28+j)+'.webp"><strong>'+H[i].name+'</strong><small>'+((S.looks||[]).includes(i)?'Equipped':(S.drawer||[]).includes(i)?'Owned':'Preview')+'</small>','try',i,'plain')).join('')+'</div>'}
function tryOn(i){
 let old=S.looks;S.looks=[i];let html=card(i);S.looks=old;
 pop('<div class="eyebrow">Midnight Masquerade</div><div class="fullcard">'+html+'</div>'+(!S.owned.includes(i)?'<p>Find the base hero first.</p>':button(old?.includes(i)?'Restore original':S.drawer?.includes(i)?'Wear costume':'Unlock for 100 gold','wear',i,'primary')))
}
function admin(){
 if(!session||!owner)return title('Owner access','Sign in as owner')+go('Account','account','primary');
 if(!roster){loadAdmin();return '<h2>Opening the owner ledger…</h2>'}
 let r=roster;return title('Owner only','Archive operations')+'<div class="tiles stats">'+[['Accounts',r.users],['Cloud saves',r.saves],['Updated · 24h',r.active],['Duels finished',r.duels]].map(([k,v])=>box('<small>'+k+'</small><h2>'+v+'</h2>')).join('')+'</div>'+
 box('<h2>Operations</h2><input id="announcement" maxlength="180" value="'+esc(notice)+'" placeholder="Announcement for all players"><label><input type="checkbox" id="enable" '+(news?'checked':'')+'> Allow new friend duels</label>'+button('Publish changes','publish')+button('Refresh','refresh')+'<a href="/classic-admin">Original beta controls ↗</a>')+
 box('<h2>Player directory</h2><form id="find"><input placeholder="Email, username or ID" value="'+esc(query)+'"><button>Find accounts</button></form><p>Showing '+r.accounts.length+' from position '+(offset+1)+'. Solo stats are device-reported. Duel results are server-recorded.</p>'+r.accounts.map((x,i)=>button('<strong>'+esc(x.username||x.email||x.id)+'</strong><small>'+(x.paused?'Paused · ':'')+(x.state?.owned?.length||0)+' heroes · '+(x.won||0)+' duel wins · '+esc((x.updated||x.last_sign_in_at||x.created_at).slice(0,10))+'</small>','user',i,'entry')).join('')+(offset?button('Previous','page',-100):'')+(r.accounts.length===100?button('Next','page',100):''))+
 box('<h2>Recent owner actions</h2>'+(r.recent||[]).map(x=>'<p>'+esc(x.at)+' · '+esc(x.action)+' '+esc(x.subject)+'</p>').join(''))+
 box('<h2>Live card catalog</h2><p>Attack / Health · ability</p>'+H.map((h,i)=>button(h.name+' · '+h.stats.slice(0,2).join('/')+' · '+h.move,'detail',i,'entry')).join(''))
}
async function loadAdmin(){try{roster=await rpc('players',{offset,q:query});if(screen==='admin')render()}catch(e){if(screen==='admin')main.textContent=e.message}}
function userInfo(i){let u=roster.accounts[i],s=u.state||{};pop('<h2>'+esc(u.username||u.email)+'</h2><div class="left">'+Object.entries({Email:u.email,ID:u.id,Created:u.created_at,Verified:u.email_confirmed_at,'Last login':u.last_sign_in_at,'Last save':u.updated,Revision:u.revision,Founder:u.founder,'Beta heroes':u.legacy_heroes,'Beta summons':u.legacy_summons,'Hero count':s.owned?.length,'PvE wins':s.wins,'PvE battles':s.played,'Duel wins':u.won,Duels:u.played,Gold:s.gold,Ink:s.ink,Chapters:s.chapter,Party:(Array.isArray(s.team)?s.team:[]).map(j=>H[j]?.name).join(', ')}).map(([k,v])=>'<p><strong>'+k+'</strong> '+esc(v??'—')+'</p>').join('')+'</div>'+button(u.paused?'Resume cloud & duels':'Pause cloud & duels','pause',i))}
async function share(url){try{if(navigator.share)return await navigator.share({title:'OverSummoned',url});await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){if(e.name!=='AbortError')pop('<p>'+esc(url)+'</p>')}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
document.addEventListener('submit',async e=>{
 e.preventDefault();let input=e.target.querySelector('input').value.trim();
 if(e.target.id==='find'){query=input;offset=0;return loadAdmin()}
 if(!client)return toast('Connect to the internet to sign in');
 e.target.querySelector('button').disabled=true;
 try{const {error}=await client.auth.signInWithOtp({email:input,options:{emailRedirectTo:location.origin+'/login'}});toast(error?error.message:'Check your inbox for a sign-in link.')}finally{e.target.querySelector('button').disabled=false}
});
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-op]');if(!b||lock)return;
 const {op,arg:a}=b.dataset,i=+a;
 try{
 switch(op){
 case 'close':return close();
 case 'go':return nav(a);
 case 'gift':if(S.bonus===day())return;S.bonus=day();S.ink+=100;sound.play('coin');toast('+100 ink');break;
 case 'pull':case 'starter':case 'pack':sound.play('stamp');return draw(op==='pull'?1:3);
 case 'over':case 'steady':if(S.stamp<5)return;S.stamp=0;if(op==='over'&&S.owned.length<25){sound.play('rare');return draw(2,true)}S.ink+=150;S.gold+=op==='over'?100:0;toast('Stabilized · +150 ink');break;
 case 'filter':view=a;return render();
 case 'inspect':case 'flip':sound.play('flip');return inspect(i,op==='flip');
 case 'detail':return pop('<div class="fullcard">'+card(i)+'</div><p>'+effect(i)+'</p>');
 case 'fav':S.fav=S.fav.includes(i)?S.fav.filter(x=>x!==i):S.fav.concat(i);save();render();return inspect(i);
 case 'share':return share(location.origin+'/heroes/'+H[i].id);
 case 'lead':S.team=[i,...S.team.filter(x=>x!==i)];close();break;
 case 'swap':{let [x,k]=a.split(',').map(Number);S.team[k]=x;close();break}
 case 'job':if(S.job)return;S.job={i,end:now()+jobs[i][1]*60000};break;
 case 'collect':if(!S.job||now()<S.job.end)return toast('Still out on the job');S.ink+=jobs[S.job.i][2];S.gold+=jobs[S.job.i][3];S.job=null;sound.play('crate');toast('Haul collected');break;
 case 'skin':if(!S.skins.includes(i)){if(S.gold<i*75)return toast('Earn gold in battles or jobs');S.gold-=i*75;S.skins.push(i)}S.skin=i;break;
 case 'try':return tryOn(i);
 case 'wear':S.drawer??=[];S.looks??=[];if(!S.drawer.includes(i)){if(S.gold<100)return toast('Earn 100 gold first');S.gold-=100;S.drawer.push(i)}S.looks=S.looks.includes(i)?S.looks.filter(x=>x!==i):S.looks.concat(i);close();break;
 case 'audio':sound.config({[a]:!sound.config()[a]});return render();
 case 'motion':write('still',document.body.classList.toggle('still'));return render();
 case 'help':return info();
 case 'concede':finish(2);return nav(a);
 case 'start':return start(a);
 case 'move':return await move(a);
 case 'install':return installHelp();
 case 'account':return nav('account');
 case 'google':if(!client)throw Error('Offline');if(!e.target.closest('section').querySelector('[type=checkbox]').checked)throw Error('Please confirm the terms first');{let {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/login'}});if(error)throw error}return;
 case 'logout':if(saving||dirty)return toast('Sync your save first');await client.auth.signOut({scope:'local'});location.replace('/');return;
 case 'retry':return await sync();
 case 'create':case 'resume':case 'join':if(querying)return;await duel(op==='create'?'create':'join',{code:op==='resume'?read(localKey+'-match'):incoming});localStorage.removeItem('duelInvite');return;
 case 'invite':return share(inviteUrl());
 case 'leave':if(confirm('Leave and close this table?')){await duel('leave');nav('adventure')}return;
 case 'user':return userInfo(i);
 case 'pause':{let u=roster.accounts[i];if(confirm('Change online access for '+(u.email||u.id)+'?')){await rpc(u.paused?'resume':'pause',{id:u.id});close();await loadAdmin()}return}
 case 'page':offset+=i;return await loadAdmin();
 case 'refresh':return await loadAdmin();
 case 'publish':{let announcement=$('#announcement').value,enabled=$('#enable').checked;await rpc('publish',{announcement,enabled});notice=announcement;news=enabled;toast('Published');return await loadAdmin()}
 default:return
 }
 save();render()
 }catch(err){toast(err.message||'Could not complete that action')}
});
function valid(x){return x&&['owned','team','skins','fav'].every(k=>Array.isArray(x[k])&&x[k].every(i=>Number.isInteger(i)&&i>=0&&i<25))&&['ink','gold','stamp','wins','played','pulls','chapter','skin'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)&&x.team.length<=3&&(!x.job||Number.isInteger(x.job.i)&&jobs[x.job.i]&&Number.isFinite(x.job.end))&&x.xp&&typeof x.xp==='object'&&['drawer','looks'].every(k=>!x[k]||Array.isArray(x[k]))}
async function boot(){
 document.body.classList.toggle('still',!!read('still'));
 if(incoming&&/^[0-9a-f-]{36}$/.test(incoming))write('duelInvite',incoming);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
 if(!valid(S))S=fresh();
 try{
 if(client){
 let info=await client.auth.getSession();session=info.data.session;
 rpc('news').then(n=>{notice=n.announcement;news=n.enabled;if(ready&&screen==='home')render()}).catch(()=>{});
 if(session){
 localKey=key+session.user.id;
 const cache=read(localKey),pending=read(localKey+'-pending');
 if(valid(cache))S=cache;
 let r=await rpc('load');rev=r.revision;owner=r.admin;paused=r.paused;
 onlineRecord=r.won+' online wins in '+r.played+' duels';
 if(r.state&&!valid(r.state))throw Error('Cloud save needs review');
 S=pending===rev&&valid(cache)?cache:r.state||S;
 if(pending!=null&&pending!==rev&&cache){write(localKey+'-conflict',cache);toast('Loaded newer cloud game. A local recovery copy was kept.')}
 cloud=true;if(!paused&&(!r.state||pending===rev))save();else write(localKey,S)
 }}
 }catch(e){issue=e.message;toast('Using local progress. '+issue)}
 ready=true;
 nav(location.pathname.startsWith('/admin')?'admin':incoming||location.pathname.startsWith('/login')?'account':'home');
 if(incoming&&session&&S.team.length===3)toast('Tap Join friend to enter the duel');
 setTimeout(()=>document.querySelector('#intro')?.remove(),850)
}
boot()