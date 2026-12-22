// Suppress native image/link menus on the game surface, without blocking copy or edit controls.
const canSelect=target=>target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),.copyable,#shared');
document.addEventListener('contextmenu',e=>{if(!canSelect(e.target))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(!canSelect(e.target))e.preventDefault()});
let roster,offset=0,query='',onlineRecord='',issue='';
let incoming=new URL(location.href).searchParams.get('duel')||read('duelInvite');if(!/^[0-9a-f-]{36}$/.test(incoming||''))incoming=null;
function account(){let cfg=sound.config(),c=career();return title(session?'Keeper profile':'Open beta · Free to play',session?'Your ledger':'Unlock the Archive')+
 (incoming?box('<h2>Friend invitation</h2>'+(session&&cloud&&S.team.length===3?button('Join friend','join'):session&&cloud?go('Get starter party','summon'):'Sign in on this device first.')):'')+
 '<div class="tiles accountTiles">'+box('<h2>'+(session?'Account':'Keep your trial. Unlock everything.')+'</h2>'+(session?'<p>'+esc(session.user.email)+'</p><p>'+esc(issue||(paused?'Online play paused':cloud?'Cloud revision '+rev:'Playing locally'))+'</p>'+(!cloud?button('Reconnect','retryLoad','','primary'):'')+button('Sign out','logout')+(dirty?button('Retry sync','retry'):'')+button('Send feedback','feedback')+(owner?go('Owner dashboard','admin'):''):
 '<div class="accountPerks"><span>✦ Save across devices</span><span>✦ All 50 heroes to collect</span><span>✦ Full Rift Run &amp; campaign</span><span>✦ Cosmetics, jobs &amp; friend duels</span></div><p>No payment or invitation needed. A new account can import your unclaimed trial from this browser. Existing accounts load their own cloud saves.</p><form id="login"><label class="ageConfirm"><input type="checkbox" required> I’m 13 or older and agree to the <a href="/terms">terms</a> and <a href="/privacy">privacy policy</a>. Under 18? Get a parent’s permission.</label><button type="button" class="primary googleSign" data-op="google">Continue with Google</button><div class="loginDivider">or use email</div><input required type="email" name="email" aria-label="Email" autocomplete="email" placeholder="you@example.com"><button type="submit" class="primary">Send sign-in link</button><p class="authStatus" role="status" aria-live="polite" hidden></p></form><small>Open the sign-in link in this browser to keep your trial. Open beta: features and balance may change.</small><p><a href="/classic-login">Existing beta password</a></p>') ,'accountCard')+
 box('<h2>'+(fullAccess()?'Your career':'Your trial progress')+'</h2><p>'+S.wins+' victories · '+collectionCount()+' heroes recruited</p><small>'+esc(onlineRecord)+'</small><p>'+(fullAccess()?c.title+' · '+c.earned+' medals':Math.min(TRIAL_HEROES,collectionCount())+' / '+TRIAL_HEROES+' trial heroes · '+Math.min(TRIAL_WINS,S.wins)+' / '+TRIAL_WINS+' rewarded wins')+'</p>'+go('Hall of Records','records')+go('Archive styles','shop')+(typeof showroom==='function'?go('Personal Archive','showroom'):'')+(!session?go('Keep playing trial','home','link'):'') )+
 box('<h2>Sound & display</h2>'+['vol','mvol'].map(k=>'<label>'+(k==='vol'?'Effects':'Music')+' volume <input type="range" min="0" max="100" data-level="'+k+'" value="'+Math.round(100*cfg[k])+'"></label>').join('')+''+button('Effects · '+(cfg.sfx?'on':'off'),'audio','sfx')+button('Voices · '+(cfg.voices?'on':'off'),'audio','voices')+button('Smudge · '+(cfg.banter?'on':'off'),'audio','banter')+button('Music · '+(cfg.music?'on':'off'),'audio','music')+button('Motion · '+(document.body.classList.contains('still')?'reduced':'normal'),'motion')+button('Install app','install'))+'</div>'}
function installHelp(){if(install){install.prompt();install=null;return}
 pop('<h2>Play from your home screen</h2><p>In Android Chrome, open the ⋮ menu and choose Add to Home screen, then Install if offered. In Safari on iPhone, use Share → Add to Home Screen.</p><p>Sign in first to carry your collection between browsers. Open once online to load the offline artwork.</p>')}
function looks(){return '<h2>Midnight Masquerade</h2><p>Alternate portraits · 100 gold each · Same battle stats</p><div class="binder">'+costumes.map((i,j)=>button('<img class="boss" src="/v2/h'+(28+j)+'.webp"><strong>'+H[i].name+'</strong><small>'+((S.looks||[]).includes(i)?'Equipped':(S.drawer||[]).includes(i)?'Owned':'Preview')+'</small>','try',i,'plain')).join('')+'</div>'}
function tryOn(i){
 let old=S.looks;S.looks=[i];let html=card(i);S.looks=old;
 pop('<div class="eyebrow">Midnight Masquerade</div><div class="fullcard">'+html+'</div>'+(!fullAccess()?go('Unlock cosmetic styles','account','primary'):!S.owned.includes(i)?'<p>Find the base hero first.</p>':button(old?.includes(i)?'Restore original':S.drawer?.includes(i)?'Wear costume':'Unlock for 100 gold','wear',i,'primary')))
}
function admin(){return typeof commandCenter==='function'?commandCenter():title('Owner access','Dashboard updating')+go('Account','account','primary')}
async function loadAdmin(){if(typeof commandLoad==='function')return commandLoad()}
function userInfo(i){let u=roster.accounts[i],s=u.state||{};pop('<h2>'+esc(u.username||u.email)+'</h2><div class="left">'+Object.entries({Email:u.email,ID:u.id,Created:u.created_at,Verified:u.email_confirmed_at,'Last login':u.last_sign_in_at,'Last save':u.updated,Revision:u.revision,Founder:u.founder,'Beta heroes':u.legacy_heroes,'Beta summons':u.legacy_summons,'Hero count':s.owned?.length,'PvE wins':s.wins,'PvE battles':s.played,'Best Rift gate':s.runBest||0,'Rift clears':s.runWins||0,'Weekly best':s.weekRecord?.turns?s.weekRecord.turns+' turns · Week '+s.weekRecord.week:'None','Active Rift':s.expedition?'Gate '+(Number(s.expedition.step)+1)+' · '+s.expedition.phase:'None','Duel wins':u.won,Duels:u.played,Gold:s.gold,Ink:s.ink,Chapters:s.chapter,Party:(Array.isArray(s.team)?s.team:[]).map(j=>H[j]?.name).join(', ')}).map(([k,v])=>'<p><strong>'+k+'</strong> '+esc(v??'—')+'</p>').join('')+'</div>'+button(u.paused?'Resume cloud & duels':'Pause cloud & duels','pause',i))}
async function share(url){try{if(navigator.share)return await navigator.share({title:'OverSummoned',url});await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){if(e.name!=='AbortError')pop('<h2>Share this link</h2><label>Copy link<input class="copyable" type="url" readonly value="'+esc(url)+'"></label>')}}
window.addEventListener('os-track',()=>{
 const player=document.querySelector('.player');
 if(!player)return;
 const track=sound.current();
 player.querySelector('b').textContent=sound.config().music?sound.names[track]||'Pick a theme':'Music off';
 for(const b of player.querySelectorAll('[data-op="radio"]')){
  const active=track===b.dataset.arg;
  b.classList.toggle('current',active);
  b.textContent=(active?'Ⅱ ':'▶ ')+sound.names[b.dataset.arg]
 }
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
// The terms checkbox is not the email input. Keep both sign-in methods single-flight.
let authBusy=false;
function authMessage(form,message){
 const el=form.querySelector('.authStatus');if(el){el.textContent=message;el.hidden=false}
 toast(message)
}
function authControls(form,busy){
 authBusy=busy;
 form.querySelectorAll('button').forEach(b=>b.disabled=busy)
}
async function sendLoginLink(form){
 if(authBusy)return;
 const email=form.querySelector('input[type=email]'),terms=form.querySelector('input[type=checkbox]');
 if(!client)return authMessage(form,'Connect to the internet to sign in.');
 if(!terms?.checked)return authMessage(form,'Please confirm the terms first.');
 const address=email?.value.trim();
 if(!address||email.validity?.valid===false)return authMessage(form,'Enter a valid email address.');
 authControls(form,true);
 try{
  const {error}=await client.auth.signInWithOtp({email:address,options:{emailRedirectTo:location.origin+'/login',shouldCreateUser:true}});
  authMessage(form,error?error.message:'Check your inbox for a sign-in link. Open it in this browser.')
 }catch(err){authMessage(form,err.message||'Unable to send sign-in link. Try Google or reconnect.')}
 finally{authControls(form,false)}
}
async function googleLogin(form){
 if(!form||authBusy)return;
 if(!client)return authMessage(form,'Connect to the internet to sign in.');
 if(!form.querySelector('input[type=checkbox]')?.checked)return authMessage(form,'Please confirm the terms first.');
 authControls(form,true);
 try{
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/login'}});
  if(error)throw error;
  authMessage(form,'Opening Google sign-in…')
 }catch(err){authMessage(form,err.message||'Unable to open Google sign-in. Try email or reconnect.')}
 finally{authControls(form,false)}
}
document.addEventListener('submit',async e=>{
 if(!['support','find','login'].includes(e.target.id))return;
 e.preventDefault();
 if(e.target.id==='support'){
 try{await rpc('submit',{category:e.target.querySelector('select').value,note:e.target.querySelector('textarea').value},'archive_support');close();toast('Your note reached the Archive.')}catch(err){toast(err.message)}
 return}
 if(e.target.id==='find'){query=e.target.querySelector('input').value.trim();offset=0;return loadAdmin()}
 return sendLoginLink(e.target)
});
document.addEventListener('input',e=>{let key=e.target.dataset.level;if(['vol','mvol'].includes(key))sound.config({[key]:Number(e.target.value)/100});
 if(e.target.id==='binderQuery'){binderQuery=e.target.value;updateBinder()}
 if(e.target.id==='draftQuery'){draftQuery=e.target.value;const el=$('#draftResults');if(el)el.innerHTML=draftResults()}
});
document.addEventListener('change',e=>{if(e.target.id==='archiveTitle'&&typeof archiveSetting==='function')archiveSetting('title',e.target.value);if(e.target.id==='archiveTheme'&&typeof archiveSetting==='function')archiveSetting('theme',e.target.value);if(e.target.id==='binderSort'&&sortOptions.some(([k])=>k===e.target.value)){binderSort=e.target.value;updateBinder()}});
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-op]');if(!b||lock||!ready)return;
 const {op,arg:a}=b.dataset,i=+a;
 try{
 if(!fullAccess()&&['contract','milestone','gift','job','collect','skin','wear','create','join','resume','feedback'].includes(op))return unlock('This feature is included in a free account.');
 if(!fullAccess()&&['over','steady'].includes(op)&&!trialRooms())return unlock('Unlock more summons with a free account.');
 switch(op){
 case 'shareSeason':return share(location.origin+'/play?season=1');
 case 'saveConcept':return saveConcept(a);
 case 'skipSeal':return skipSeal();
 case 'quickReveal':write('quickReveal',read('quickReveal')!==true);render();return;
 case 'replaySeal':if(S.owned.includes(i)&&playable.includes(i))reveal([i],'Replay · Already collected');return;
 case 'close':return close();
 case 'archivePick':return typeof archiveToggle==='function'&&archiveToggle(i);
 case 'archiveShare':return typeof shareArchive==='function'&&shareArchive();
 case 'archiveEcho':return typeof startArchiveEcho==='function'&&startArchiveEcho();
 case 'bondOpen':return typeof openBond==='function'&&openBond(a);
 case 'bondChoose':return typeof chooseBond==='function'&&chooseBond(i);
 case 'bondList':if(typeof bondActive!=='undefined'){bondActive='';render()}return;
 case 'themePreview':return typeof previewTheme==='function'&&previewTheme(a);
 case 'themeEquip':return typeof archiveSetting==='function'&&archiveSetting('theme',a);
 case 'bossRush':return bossRush(a);
 case 'practiceCounter':return practiceCounter(a);
 case 'raidLoad':return typeof refreshCommunity==='function'&&refreshCommunity();
 case 'raidChoose':return typeof chooseRaid==='function'&&chooseRaid(a);
 case 'raidSubmit':return typeof refreshCommunity==='function'&&refreshCommunity(true);
 case 'raidReset':if(typeof raidChoices!=='undefined'){raidChoices=[];render()}return;
 case 'queueFind':if(typeof matchReady==='function'&&matchReady())return queueRequest('find');return;
 case 'queueCancel':return typeof queueRequest==='function'&&queueRequest('cancel');
 case 'leaveArchive':return leaveArchive();
 case 'disasterChoose':{const [id,date,n]=a.split(':');return typeof chooseDisaster==='function'&&chooseDisaster(+n,id,date)}
 case 'disasterShare':return share(location.origin+'/play?disaster=1');
 case 'go':return nav(a);
 case 'cmdTab':if(!owner||!session||typeof commandTabs==='undefined'||!commandTabs.some(([k])=>k===a))return;commandTab=a;return render();
 case 'cmdGA':if(owner&&session&&typeof commandGoogle==='function')return commandGoogle();return;
 case 'cmdExport':if(!owner||!session||typeof readRoad!=='function')return;return pop('<h2>Copy owner roadmap notes</h2><textarea class="copyable" readonly aria-label="Roadmap notes">'+esc(JSON.stringify({roadmap:releasePlan,notes:readRoad()},null,2))+'</textarea>');
 case 'storyBegin':return typeof beginJourney==='function'&&beginJourney(a);
 case 'storyChoose':return typeof chooseJourney==='function'&&chooseJourney(i);
 case 'storyExit':if(typeof setJourney==='function'){setJourney(null);return nav('stories')}return;
 case 'storyLeave':return pop('<h2>Leave this expedition?</h2><p>Completed discoveries stay in your log. This unfinished story will reset.</p>'+button('Keep exploring','close','','primary')+button('Leave','storyExit'));
 case 'scrollContracts':$('#dailyContracts')?.scrollIntoView({block:'center',behavior:'instant'});return;
 case 'contract':if(!claimContract(a))return;sound.sample?.('ui.08',false,1,'coin');toast('Contract rewarded');break;
 case 'milestone':if(!claimMilestone(i))return;sound.sample?.('summon.24',false,1,'rare');toast('Collection milestone rewarded');break;
 case 'gift':if(S.bonus===day())return;S.bonus=day();S.ink+=100;sound.sample?.('ui.07',false,1,'coin');toast('+100 ink');break;
 case 'pull':case 'starter':case 'pack':sound.play('stamp');return draw(op==='pull'?1:3);
 case 'over':case 'steady':if(S.stamp<5)return;S.stamp=0;if(op==='over'&&S.owned.length<playable.length){sound.play('rare');return draw(2,true)}S.ink+=150;S.gold+=op==='over'?100:0;toast('Stabilized · +150 ink');break;
 case 'filter':view=a;return render();
 case 'draftPick':if(!draftToggle(i))return toast('Choose only three heroes');sound.play('flip');return updateDraft();
 case 'draftRandom':draftRandom();sound.play('flip');return updateDraft();
 case 'draftClear':draftIds=[];return updateDraft();
 case 'inspect':case 'flip':sound.play(op==='flip'?'page':'flip');return inspect(i,op==='flip');
 case 'detail':{
  // Resolve the tapped side, even when both teams field the same hero.
  const side=screen==='fight'&&!fight.end&&!b.closest('dialog')?fight.sides[b.closest('.d1')?1:0]:null;
  const special=side&&current(side).i===i?soloEffect(side):effect(i);
  return pop('<div class="fullcard">'+card(i,false,special)+'</div><p>'+(special===effect(i)?special:'This fight · '+special+'<small>Base · '+effect(i)+'</small>')+'</p>'+(screen==='live'?'':'<p>Solo · '+traitText(i)+'</p>'))
 }
 case 'fav':S.fav=S.fav.includes(i)?S.fav.filter(x=>x!==i):S.fav.concat(i);save();render();return inspect(i);
 case 'share':return share(location.origin+'/heroes/'+H[i].id);
 case 'lead':S.team=[i,...S.team.filter(x=>x!==i)];close();break;
 case 'swap':{let [x,k]=a.split(',').map(Number);S.team[k]=x;close();break}
 case 'job':if(S.job)return;S.job={i,end:now()+jobs[i][1]*60000};break;
 case 'collect':if(!S.job||now()<S.job.end)return toast('Still out on the job');S.ink+=jobs[S.job.i][2];S.gold+=jobs[S.job.i][3];S.job=null;sound.play('crate');toast('Haul collected');break;
 case 'skin':if(i===4&&!S.skins.includes(4))return;if(!S.skins.includes(i)){if(S.gold<i*75)return toast('Earn gold in battles or jobs');S.gold-=i*75;S.skins.push(i)}S.skin=i;break;
 case 'try':return tryOn(i);
 case 'wear':S.drawer??=[];S.looks??=[];if(!S.drawer.includes(i)){if(S.gold<100)return toast('Earn 100 gold first');S.gold-=100;S.drawer.push(i)}S.looks=S.looks.includes(i)?S.looks.filter(x=>x!==i):S.looks.concat(i);close();break;
 case 'audio':sound.config({[a]:!sound.config()[a]});return render();
 case 'motion':write('still',document.body.classList.toggle('still'));return render();
 case 'help':return info();
 case 'concede':finish(2);return nav(a);
 case 'shareWeekly':return shareWeekly();
 case 'crew':return createRun(i);
 case 'gate':return enterGate();
 case 'captain':{let r=getRun();if(r?.phase!=='ready'||![0,1,2].includes(i))return;r.ids.unshift(...r.ids.splice(i,1));break}
 case 'pauseRun':return nav('expedition');
 case 'traits':return fightNotes(fight);
 case 'relic':return takeRelic(a);
 case 'abandon':return pop('<h2>End this run?</h2><p>You keep the ink and gold. Your relics and gate progress will reset.</p>'+button('Keep playing','close','', 'primary')+button('End run','dropRun'));
 case 'dropRun':delete S.expedition;save();return nav('expedition');
 case 'start':return start(a);
 case 'radio':{
  sound.choose(a);b.closest('.player').outerHTML=radio();return
 }
 case 'radioNext':sound.next();b.closest('.player').outerHTML=radio();return;
 case 'showcase':return await previewMove(i,true);
 case 'preview':return await previewMove(i);
 case 'speed':write('fastDuel',!read('fastDuel'));b.textContent=read('fastDuel')?'2×':'1×';return;
 case 'move':return await move(a);
 case 'install':return installHelp();
 case 'account':return nav('account');
 case 'google':return googleLogin(b.closest('form'));
 case 'logout':if(saving||dirty)return toast('Sync your save first');await client.auth.signOut({scope:'local'});localStorage.removeItem('os-last-user');location.replace('/');return;
 case 'retryLoad':return location.reload();
 case 'retry':return await sync();
 case 'create':case 'resume':case 'join':if(querying)return;await duel(op==='create'?'create':'join',{code:op==='resume'?read(localKey+'-match'):incoming});if(op==='join'){incoming=null;localStorage.removeItem('duelInvite');history.replaceState(history.state,'','/play')}return;
 case 'invite':return share(inviteUrl());
 case 'leave':if(confirm('Leave and close this table?')){await duel('leave');nav('adventure')}return;
 case 'feedback':return supportForm();
 case 'lookup':if(!owner||!session)return;query=a;offset=0;if(typeof commandTab!=='undefined')commandTab='players';await loadAdmin();if(roster?.accounts?.length===1)userInfo(0);return;
 case 'resolve':if(!owner||!session)return;report=await rpc('resolve',{id:i},'archive_support');return render();
 case 'user':if(!owner||!session)return;return userInfo(i);
 case 'pause':if(!owner||!session)return;{let u=roster.accounts[i];if(confirm('Change online access for '+(u.email||u.id)+'?')){await rpc(u.paused?'resume':'pause',{id:u.id});close();await loadAdmin()}return}
 case 'page':if(!owner||!session)return;offset=Math.max(0,offset+i);return await loadAdmin();
 case 'refresh':return await loadAdmin();
 case 'publish':if(!owner||!session)return;{let announcement=$('#announcement').value,enabled=$('#enable').checked;await rpc('publish',{announcement,enabled});notice=announcement;news=enabled;toast('Published');return await loadAdmin()}
 default:return
 }
 save();render()
 }catch(err){toast(err.message||'Could not complete that action')}
});
function valid(x){return x&&['owned','team','skins','fav'].every(k=>Array.isArray(x[k])&&x[k].every(i=>Number.isInteger(i)&&playable.includes(i)))&&['ink','gold','stamp','wins','played','pulls','chapter','skin'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0)&&x.team.length<=3&&(!x.job||Number.isInteger(x.job.i)&&jobs[x.job.i]&&Number.isFinite(x.job.end))&&(x.xp==null||typeof x.xp==='object')&&['drawer','looks'].every(k=>!x[k]||Array.isArray(x[k]))}
async function boot(){
 document.body.classList.toggle('still',!!read('still'));
 if(incoming&&/^[0-9a-f-]{36}$/.test(incoming))write('duelInvite',incoming);
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
 if(!valid(S))S=fresh();
 const guestSnapshot=structuredClone(S);
 try{
 if(client){
 let info=await client.auth.getSession();session=info.data.session;
 rpc('news').then(n=>{notice=n.announcement;news=n.enabled;if(ready&&screen==='home'&&notice)render()}).catch(()=>{});
 if(session){
 localKey=key+session.user.id;write('os-last-user',localKey);offlineRev=read(localKey+'-rev');
 const cache=read(localKey),pending=read(localKey+'-pending');
 if(valid(cache)){S=cache;accountOffline=Number.isSafeInteger(offlineRev)&&offlineRev>=0}else{S=fresh();accountOffline=false}
 let r=await rpc('load');rev=r.revision;owner=r.admin;paused=r.paused;
 onlineRecord=r.won+' online wins in '+r.played+' duels';
 if(r.state&&!valid(r.state))throw Error('Cloud save needs review');
 if(pending===rev&&valid(cache))S=cache;else if(r.state)S=r.state;else if(!valid(cache)){const imported=read(key+'-imported');if(!imported||imported===session.user.id){S=guestSnapshot;trialImportPending=true}else S=fresh()}
 if(pending!=null&&pending!==rev&&cache){write(localKey+'-conflict',cache);toast('Loaded newer cloud game. A local recovery copy was kept.')}
 cloud=true;accountOffline=true;write(localKey+'-rev',rev);if(!paused&&(!r.state||pending===rev))save();else write(localKey,S)
 }}
 }catch(e){issue=e.message;if(session&&!accountOffline){localKey=key;S=guestSnapshot;offlineRev=null;trialImportPending=false}toast('Using local progress. '+issue)}
 if(!client&&!navigator.onLine){const last=read('os-last-user');if(last&&valid(read(last))){localKey=last;S=read(last);offlineRev=read(last+'-rev');accountOffline=Number.isSafeInteger(offlineRev)&&offlineRev>=0;toast('Offline · Using your device copy')}}
 // Older saves without hero counters still have valid party and Rift progress.
 S.xp??={};ready=true;
 if(typeof parseArchiveLink==='function')sharedArchive=parseArchiveLink(location.hash);
 nav(location.pathname.startsWith('/admin')?'admin':incoming||location.pathname.startsWith('/login')?'account':typeof sharedArchive!=='undefined'&&location.hash.startsWith('#archive=')?'sharedArchive':new URL(location.href).searchParams.has('season')?'season':new URL(location.href).searchParams.has('bonds')?'bonds':new URL(location.href).searchParams.has('showroom')?'showroom':new URL(location.href).searchParams.has('community')?'community':new URL(location.href).searchParams.has('match')?'match':new URL(location.href).searchParams.has('disaster')?'disaster':new URL(location.href).searchParams.has('stories')?'stories':new URL(location.href).searchParams.has('run')?'expedition':new URL(location.href).searchParams.has('rift')?'adventure':'home');
 if(typeof archiveVisit==='function')archiveVisit();
 if(incoming&&session&&S.team.length===3)toast('Tap Join friend to enter the duel');
 setTimeout(()=>document.querySelector('#intro')?.remove(),850)
}
let report=null;boot();
function supportForm(){pop('<h2>Write to the Archive</h2><p>Tell us what happened. Leave out passwords and private details.</p><form id="support"><select aria-label="Topic"><option>Bug</option><option>Idea</option><option>Balance</option><option>Help</option></select><textarea aria-label="Your note" required minlength="5" maxlength="600" placeholder="Your note"></textarea><button class="primary">Send feedback</button></form>')}
function reports(){if(!report)return '';let r=report;
return box('<div class="row spread"><h2>Campaign progress</h2><span>'+r.active7+' active saves this week · '+r.dueling+' live duels</span></div><div class="tiles stats">'+r.chapters.map(x=>'<div><h2>'+x.players+'</h2><small>'+x.n+' chapters cleared</small></div>').join('')+'</div><h3>Duel leaders</h3>'+(r.leaders||[]).map(x=>button(esc(x.uid)+' · '+x.won+' / '+x.played+' wins','lookup',x.uid,'entry')).join('')+
 '<p>Counts reflect cloud saves. Guests remain on their device.</p>')+
 box('<h2>Support inbox</h2>'+(r.tickets.length?r.tickets.map(t=>'<article class="left"><strong>#'+t.id+' · '+esc(t.category)+' · '+esc(t.created.slice(0,10))+'</strong><p>'+esc(t.note)+'</p>'+button('View player','lookup',t.uid)+button(t.closed?'Reopen':'Resolve','resolve',t.id)+'</article>').join(''):'<p>No reports yet.</p>'))}
