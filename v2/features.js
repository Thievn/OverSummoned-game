// Optional side activities. No new stats, inventory requirements, or timers.
const archiveTitles=['Initiate','Rift Wanderer','Archive Warden','Worldbreaker','Living Legend'];
const archiveThemes=[
 ['midnight','Midnight Archive','#232440','#c9ab75',0],
 ['rose','Rose Quartz','#482438','#ffc6d0',1],
 ['jade','Jade Tide','#113d39','#80efc9',2],
 ['royal','Royal Violet','#332353','#dbc1fb',3],
 ['rift','Riftbreaker','#23364f','#85e5ff',4],
 ['neon','Neon Apocalypse','#25314d','#78f4e1','neon'],
 ['mask','Midnight Masquerade','#482042','#f7b3eb','mask'],
 ['star','The Last Star','#1d2850','#9ebcff','star'],
 ['gods','Gods Gone Wild','#523a24','#ffcf75','gods'],
 ['aurora','Aurora Observatory','#173a42','#8cfff4','premium'],
 ['obsidian','Obsidian & Gold','#29212c','#ffdf8f','premium'],
 ['eclipse','Crimson Eclipse','#4c152e','#ff89a5','premium']
];
const baseHeroArt=i=>'/v2/h'+(i>=28?i+4:i)+'.webp';
const cleanIds=ids=>Array.isArray(ids)?[...new Set(ids.filter(i=>Number.isInteger(i)&&playable.includes(i)))].slice(0,3):[];
const seasonClears=()=>Array.isArray(S.seasonClears)?[...new Set(S.seasonClears.filter(k=>seasons.some(s=>s.id===k)))]:[];
function allowedThemes(){return archiveThemes.filter(([k,n,b,a,unlock])=>unlock===0||(typeof unlock==='number'?Array.isArray(S.skins)&&S.skins.includes(unlock):seasonClears().includes(unlock)))}
function archiveProfile(){
 const p=S.showcase&&typeof S.showcase==='object'?S.showcase:{},owned=cleanIds(p.ids).filter(i=>S.owned.includes(i));
 const ids=Array.isArray(p.ids)?owned:cleanIds([...S.fav.filter(i=>S.owned.includes(i)),...S.team.filter(i=>S.owned.includes(i))]);
 const earned=archiveTitles.indexOf(career().title),t=Number.isInteger(p.title)&&p.title>=0&&p.title<=earned?p.title:Math.max(0,earned);
 return {ids,title:t,theme:allowedThemes().some(x=>x[0]===p.theme)?p.theme:'midnight'}
}
function setArchiveProfile(p){if(!fullAccess())return unlock('Create a free account to save and share your Personal Archive.');S.showcase=p;save();render()}
function archiveToggle(i){
 const p=archiveProfile();if(!fullAccess()||!S.owned.includes(i)||!playable.includes(i))return;
 if(p.ids.includes(i))p.ids=p.ids.filter(x=>x!==i);else{if(p.ids.length===3)return toast('Remove a featured hero first.');p.ids.push(i)}
 setArchiveProfile(p)
}
function archiveSetting(k,value){
 const p=archiveProfile();
 if(k==='theme'&&allowedThemes().some(x=>x[0]===value))p.theme=value;
 else if(k==='title'&&Number.isInteger(+value)&&+value>=0&&+value<=archiveTitles.indexOf(career().title))p.title=+value;
 else return;
 setArchiveProfile(p)
}
function archiveLink(p){
 // A shareable snapshot, not an account URL or a claim of verified ownership.
 const ids=cleanIds(p.ids);if(!validDraft(ids))return null;
 const theme=archiveThemes.findIndex(x=>x[0]===p.theme);
 return location.origin+'/play#archive=1.'+ids.join('.')+'.'+p.title+'.'+theme
}
function parseArchiveLink(hash){
 if(!/^#archive=1\.(?:\d{1,2}\.){4}\d{1,2}$/.test(hash||''))return null;
 const [a,b,c,t,theme]=hash.slice(11).split('.').map(Number),ids=[a,b,c];
 if(!validDraft(ids)||!archiveTitles[t]||!archiveThemes[theme])return null;
 return {ids,title:t,theme:archiveThemes[theme][0]}
}
let sharedArchive=null,echoCrew=null;
function archiveDisplay(p,shared=false){
 const theme=archiveThemes.find(x=>x[0]===p.theme)||archiveThemes[0],ids=cleanIds(p.ids);
 return '<section class="personalDisplay" style="--gallery:'+theme[2]+';--gallery-accent:'+theme[3]+'"><div class="eyebrow">'+(shared?'Shared collection snapshot':'Your featured collection')+'</div><h2>'+archiveTitles[p.title]+'</h2><p>'+esc(theme[1])+'</p><div class="showcaseCards">'+[0,1,2].map(j=>ids[j]==null?'<div class="showcaseEmpty"><span>✦</span><small>Choose hero '+(j+1)+'</small></div>':'<article><img src="'+baseHeroArt(ids[j])+'" alt="'+esc(H[ids[j]].name)+'"><b>'+esc(H[ids[j]].name)+'</b><small>⚔ '+H[ids[j]].stats[0]+' &nbsp; ♥ '+H[ids[j]].stats[1]+'</small></article>').join('')+'</div><small>'+(shared?'Player-curated snapshot · Not a verified account or live opponent':'Only the selected heroes, earned title and display theme are included when you share.')+'</small></section>'
}
function archiveTease(){return '<section class="featureTease"><div><div class="eyebrow">Collection · Your personal gallery</div><h2>Personal Archives</h2><p>Display favorite heroes, show off earned styles and send a playable roster to a friend.</p></div>'+go('Open my Archive','showroom','primary')+'</section>'}
function archiveMedals(){
 const medals=[['Founding crew',collectionCount(),3],['Fall of Rome',S.chapter,1],['Across the Rift',seasonClears().length,4],['Kindred spirits',Object.keys(bondLog()).length,bonds.length],['Archivist',Object.values(storyRecords()).flat().length,journeys.length*3],['Full house',collectionCount(),playable.length]];
 return box('<h2>Archive medals</h2><div class="medalGrid">'+medals.map(([label,n,max])=>'<div class="'+(n>=max?'earned':'')+'"><b>'+(n>=max?'✦ ':'')+label+'</b><small>'+Math.min(n,max)+' / '+max+'</small><progress value="'+Math.min(n,max)+'" max="'+max+'"></progress></div>').join('')+'</div>')
}
function showroom(){
 const p=archiveProfile(),owned=playable.filter(i=>S.owned.includes(i)),sample={ids:[40,42,48],title:0,theme:'midnight'};
 return title('Your collection · Shareable snapshot','Personal Archive')+archiveDisplay(fullAccess()?p:sample)+(fullAccess()?archiveMedals():'')+(!fullAccess()?box('<h2>Make it yours</h2><p>Recruit your favorite heroes, choose a title, and save a personal display with a free account. This is an example gallery.</p>'+go('Create free account','account','primary')):box('<div class="row spread"><h2>Design your display</h2>'+button('Share gallery','archiveShare','','primary'+(p.ids.length===3?'':' disabledLook'))+'</div><p>Pick three owned heroes. Your shared link is a fixed snapshot anyone with the link can view; it does not contain your name, email, balances or account ID.</p><label>Title<select id="archiveTitle">'+archiveTitles.slice(0,archiveTitles.indexOf(career().title)+1).map((t,i)=>'<option value="'+i+'"'+(p.title===i?' selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Display theme<select id="archiveTheme">'+allowedThemes().map(([k,n])=>'<option value="'+k+'"'+(p.theme===k?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label><h3>Featured heroes · '+p.ids.length+' / 3</h3><div class="featurePicker">'+owned.map(i=>'<button class="'+(p.ids.includes(i)?'selected':'')+'" aria-pressed="'+p.ids.includes(i)+'" data-op="archivePick" data-arg="'+i+'"><img src="'+baseHeroArt(i)+'" alt=""><b>'+esc(H[i].name)+'</b></button>').join('')+'</div>'+(owned.length<3?go('Recruit three heroes','summon','primary'):'')+go('Explore cosmetic themes','shop','link')))+go('Back to Archive','home','link')
}
function sharedShowroom(){
 if(!sharedArchive)return title('Collection snapshot','Gallery not found')+'<p>This link is invalid. Ask the collector for a new link.</p>'+go('Play OverSummoned','home','primary');
 return title('Shared hero display','A collector’s Archive')+archiveDisplay(sharedArchive,true)+box('<h2>Challenge this lineup</h2><p>Fight an AI-controlled copy of these three cards. No live opponent, wager, rewards or ranking. Play immediately, even as a guest.</p>'+button('Challenge the roster','archiveEcho','','primary')+go('Build your own gallery','showroom'))+go('Play OverSummoned','home','link')
}
function startArchiveEcho(){
 if(!sharedArchive||!validDraft(sharedArchive.ids))return;
 echoCrew=sharedArchive.ids.slice();const party=validDraft(S.team)?S.team.slice():playable.filter(i=>!echoCrew.includes(i)).slice(0,3);
 mode='echo';fight={sides:[side(party),side(echoCrew)],turn:1,report:'AI-controlled snapshot · No progression rewards.',end:0};plan();nav('fight')
}
function shareArchive(){
 if(!fullAccess())return unlock('Create a free account to share your own gallery.');
 const url=archiveLink(archiveProfile());if(!url)return toast('Choose three featured heroes first.');
 track('showcase_share');return share(url)
}

// Conversations are collectable illustrations, never stat bonuses.
const bonds=[
 ['coffee',[0,23],'The invoice for coffee','Kevin asks Doug to approve a coffee expense from another universe. Doug wants the original receipt, which was eaten by the printer.','Let Kevin explain','Kevin successfully schedules a meeting to schedule another meeting. Doug approves the mug, not the coffee.','Let Doug investigate','Doug discovers the coffee has claimed overtime. Both agree to leave it alone.'],
 ['delivery',[2,3],'Emergency delivery','Marco arrives with a parcel that is ticking. Maya checks its pulse, then checks Marco’s.','Open it carefully','Inside is a birthday cake from the future. Maya puts a candle on it while Marco asks for a tip.','Send it back','Marco pedals straight into a tiny time rift. He returns with tomorrow’s thank-you note.'],
 ['royals',[1,16],'Two crowns, one chair','Cleocatra claims the throne. Tutankhamoose claims the snacks beneath it. Neither recognizes the other’s authority.','Propose a treaty','They agree to reign on alternate cushions. The chair is promoted to a royal carriage.','Offer a second chair','Cleocatra sits on both. Tutankhamoose declares the arrangement historically accurate.'],
 ['night',[22,40],'An invitation after midnight','Selene finds Nyx’s invitation pinned to the inside of a locked mirror. The RSVP is a raven carrying a tiny wineglass.','Attend the party','They arrive wearing each other’s jewels. Neither remembers when the exchange took place.','Send a reply','The raven returns with a thank-you note and the keys to a castle.'],
 ['captains',[19,46],'No maps beyond this point','Stella’s star charts and Asha’s sea maps both end at a door marked “staff only.”','Set sail','Asha navigates a nebula like an ocean. Stella names the first star after the ship’s cook.','Take the controls','Stella lands on an impossible island. Asha immediately claims the souvenir shop.'],
 ['cold',[34,51],'A perfectly still winter','Rimehorn admires Yuki’s ice sculptures. Yuki asks whether his tusks qualify as modern art.','Host an exhibition','The exhibition is a success until someone turns the heating on. They open an outdoor gallery.','Teach the technique','Rimehorn makes a spectacular snowflake. Too spectacular: it needs its own postal code.'],
 ['error',[13,47],'Have you tried turning reality off?','Pixel Pam finds a broken arcade machine that the Saint calls a sacred artifact.','Repair it','The Saint achieves the high score and dedicates it to the saints of unlimited continues.','Play it as-is','Every glitch produces a tiny angel. The machine is now too crowded to play.'],
 ['cosmos',[39,43],'Do not feed the hat','Pip offers the Ninth Mouth a galaxy-shaped snack. The Ninth Mouth politely requests a second universe.','Share the snack','A tiny civilization votes to become a restaurant. Pip is elected head chef.','Hide the hat','The hat produces a small sign: “Galaxy temporarily closed for renovation.”'],
 ['time',[12,52],'The day that went missing','Zorp asks Professor Timewell to delete Tuesday. Timewell accidentally reschedules it for every day.','Undo the paradox','Tuesday returns with a holiday bonus and a very stern warning from tomorrow.','Invent a new day','Everyone gets an extra day, but it is only three minutes long. Smudge uses it for lunch.'],
 ['wings',[48,49],'A little light in the dark','Malakai’s halo attracts Mothmother from three dimensions away. She asks if it is available for purchase.','Dim the halo','Mothmother offers a lantern as a thank-you. Malakai enjoys an evening without a divine spotlight.','Share the light','They open a midnight reading room. Every lamp is extremely popular.'],
 ['case',[11,17],'The mystery of the impossible bridge','Edith builds a bridge from yesterday to tomorrow. Hootsworth wonders where the toll booth disappeared.','Inspect the bolts','A toll booth floats out of the pocket universe. It has collected exactly one button.','Question the bridge','After four minutes of unwavering staring, the bridge confesses to taking a lunch break.'],
 ['peace',[42,45],'The duel that never began','Sir Crabbington demands satisfaction after Bao eats the last dumpling. Bao requests a second lunch instead.','Arrange a duel','The duel ends in a tea ceremony. Both insist they won.','Order more dumplings','The kitchen delivers a mountain of dumplings. The Duke makes Bao an honorary knight of lunch.']
];
let bondActive='',guestBond=null;
const bondLog=()=>S.bonds&&typeof S.bonds==='object'&&!Array.isArray(S.bonds)?Object.fromEntries(bonds.filter(b=>[0,1].includes(S.bonds[b[0]])).map(b=>[b[0],S.bonds[b[0]]])):{};
function bondAvailable(b){return fullAccess()?b[1].every(i=>S.owned.includes(i)):b[0]==='delivery'}
function openBond(id){const b=bonds.find(x=>x[0]===id);if(!b)return;if(!bondAvailable(b))return fullAccess()?toast('Recruit both heroes to discover their conversation.'):unlock('The delivery conversation is the free preview.');bondActive=id;render()}
function chooseBond(n){const b=bonds.find(x=>x[0]===bondActive);if(!b||!bondAvailable(b)||![0,1].includes(n))return;const log=bondLog();if(fullAccess()){if(log[b[0]]!==undefined)return;log[b[0]]=n;S.bonds=log;save()}else guestBond={id:b[0],choice:n};track('bond_discovery',{bond:b[0]});sound?.play('flip');render()}
function bondsScene(){
 const log=fullAccess()?bondLog():{},b=bonds.find(x=>x[0]===bondActive),summary=title('Unlikely friendships · Collect the stories','Hero Encounters');
 if(b&&bondAvailable(b)){
  const chosen=fullAccess()?log[b[0]]:guestBond?.id===b[0]?guestBond.choice:undefined;
  return summary+'<section class="encounter"><div class="encounterArt">'+b[1].map(i=>'<img src="'+baseHeroArt(i)+'" alt="'+esc(H[i].name)+'">').join('')+'</div><div><div class="eyebrow">'+b[1].map(i=>esc(H[i].name)).join(' &amp; ')+'</div><h2>'+esc(b[2])+'</h2><p>'+esc(b[3])+'</p>'+(chosen===undefined?'<div class="storyDecisions">'+[0,1].map(n=>button(esc(b[4+2*n]),'bondChoose',n)).join('')+'</div>':'<p class="storyResult">'+esc(b[5+2*chosen])+'</p><small>'+(fullAccess()?'Encounter discovered · Added to your collection':'Free preview · Create an account to keep discoveries')+'</small>')+button('All encounters','bondList')+'</div></section>'
 }
 return summary+'<p>'+Object.keys(log).length+' / '+bonds.length+' discovered. Recruit both heroes in a pairing to reveal their illustrated conversation. '+(fullAccess()?'No combat advantages.':'Try Marco and Maya’s conversation free.')+'</p><div class="encounterGrid">'+bonds.map(b=>'<article class="encounterTile"><div class="encounterArt">'+b[1].map(i=>'<img src="'+baseHeroArt(i)+'" alt="'+esc(H[i].name)+'">').join('')+'</div><h3>'+esc(b[2])+'</h3><small>'+b[1].map(i=>esc(H[i].name)).join(' &amp; ')+'</small>'+(bondAvailable(b)?button(log[b[0]]!==undefined?'Read encounter':'Discover encounter','bondOpen',b[0],'primary'):go('Recruit both heroes','heroes','link'))+'</article>').join('')+'</div>'+go('Back to Archive','home','link')
}

// The four worlds rotate every UTC Monday. Unlock each cosmetic theme once.
const seasons=[
 {id:'neon',name:'Neon Apocalypse',art:30,venue:2,loan:[30,13,44],rival:[31,47,24],text:'A city at the end of time has become a giant arcade. Defeat the malfunctioning champions before the last neon sign goes dark.'},
 {id:'mask',name:'Midnight Masquerade',art:40,venue:1,loan:[40,22,42],rival:[36,35,11],text:'The midnight ballroom is open. Win a duel of masks against three guests who refuse to reveal their identities.'},
 {id:'star',name:'The Last Star',art:19,venue:3,loan:[19,28,39],rival:[43,29,52],text:'One star still shines in the empty sky. Escort the last light across a rift guarded by impossible travelers.'},
 {id:'gods',name:'Gods Gone Wild',art:48,venue:0,loan:[48,16,45],rival:[14,5,20],text:'The divine council is holding its first talent show. Win three very unofficial divine auditions.'}
];
const seasonWeek=()=>Math.floor((Date.parse(day()+'T00:00:00Z')-Date.UTC(2026,11,21))/604800000);
const dispatches={
 neon:['Last Credit','Pam finds a high score signed by someone who hasn’t been born yet.','The arcade prints a ticket for tomorrow. Pam pockets it.'],
 mask:['The Thirteenth Guest','A spare mask asks Nyx for the last dance.','At dawn, one more face appears in the ballroom portrait.'],
 star:['Message in a Bottle','Pip catches a distress signal from inside the last star.','The signal turns into a lullaby. A second star lights up.'],
 gods:['Divine Auditions','Malakai draws the shortest straw. He has to perform after the emu.','The judges award the emu a restraining order.']
};
const activeSeason=()=>seasons[((seasonWeek()%4)+4)%4];
function seasonScene(){
 const s=activeSeason(),earned=seasonClears();
 return title('Rotates every Monday · No paid pass','Seasonal Worlds')+'<section class="seasonHero" style="--season-art:url('+baseHeroArt(s.art)+')"><div class="eyebrow">This week’s event</div><h2>'+s.name+'</h2><p>'+s.text+'</p><h3>'+dispatches[s.id][0]+'</h3><p>'+dispatches[s.id][earned.includes(s.id)?2:1]+'</p><div class="seasonTeams"><div>'+crewPic(s.loan)+'<small>Loaner crew</small></div><b>VS</b><div>'+crewPic(s.rival)+'<small>Rival crew</small></div></div><p>'+(earned.includes(s.id)?'✦ Theme already earned. Replay for practice.':fullAccess()?'Win to unlock this permanent display theme.':'Guest preview · Create a free account for permanent seasonal themes.')+'</p>'+button('Enter seasonal battle','start','season','primary')+button('Share weekly event','shareSeason')+'</section><div class="seasonRoster">'+seasons.map(x=>'<article><img src="'+baseHeroArt(x.art)+'" alt=""><div><b>'+x.name+'</b><small>'+(x.id===s.id?'Active this week':earned.includes(x.id)?'Theme earned':'Rotating event')+'</small></div></article>').join('')+'</div>'+go('View display themes','shop')+go('Back to Archive','home','link')
}
function seasonTease(){const s=activeSeason();return '<section class="featureTease seasonTease" style="--season-art:url('+baseHeroArt(s.art)+')"><div><div class="eyebrow">Seasonal world · Changes weekly</div><h2>'+s.name+'</h2><p>Try a rotating loaner battle and earn a themed gallery finish.</p></div>'+go('Explore season','season','primary')+'</section>'}
function startSeason(){const s=activeSeason();mode='season';fight={season:s.id,sides:[side(s.loan),side(s.rival)],turn:1,report:s.name+' · Win to discover its display theme.',end:0};plan();nav('fight')}
function seasonPrize(){if(mode!=='season'||!fight||fight.end!==1||!fullAccess()||!seasons.some(s=>s.id===fight.season))return '';const old=seasonClears();if(old.includes(fight.season))return '';S.seasonClears=[...old,fight.season];return ' · New seasonal display theme!'}
function themeGallery(){
 return '<section class="panel"><div class="eyebrow">Personal Archive · Cosmetic finishes</div><h2>Display theme collection</h2><p>Earn these nine themes through play. They change only the look of your Archive.</p><div class="themeGallery">'+archiveThemes.filter(x=>x[4]!=='premium').map(([k,n,b,a,unlock])=>{const ok=allowedThemes().some(x=>x[0]===k);return '<article style="--gallery:'+b+';--gallery-accent:'+a+'"><div class="themeSwatch"><span>✦</span></div><b>'+n+'</b><small>'+(ok?'Unlocked':typeof unlock==='number'?'Unlock the corresponding Archive style':'Win the '+seasons.find(s=>s.id===unlock)?.name+' event')+'</small>'+button('Preview','themePreview',k,'link')+(ok&&fullAccess()?button('Use in gallery','themeEquip',k):'')+'</article>'}).join('')+'</div><h2>Supporter style concepts</h2><p>Preview three optional cosmetic finishes. Purchases are not available during this beta test; all gameplay stays free.</p><div class="themeGallery">'+archiveThemes.filter(x=>x[4]==='premium').map(([k,n,b,a])=>'<article style="--gallery:'+b+';--gallery-accent:'+a+'"><div class="themeSwatch"><span>✦</span></div><b>'+esc(n)+'</b><small>Concept preview only</small>'+button('Preview','themePreview',k,'link')+'</article>').join('')+'</div></section>'
}
function saveConcept(k){
 if(!archiveThemes.some(x=>x[0]===k&&x[4]==='premium'))return;
 const saved=read('archiveConcept')===k?'':k;
 write('archiveConcept',saved);if(saved)track('style_shortlist',{theme:k});previewTheme(k)
}
function previewTheme(k){if(!archiveThemes.some(x=>x[0]===k))return;pop(archiveDisplay({ids:fullAccess()&&archiveProfile().ids.length===3?archiveProfile().ids:[40,42,48],title:0,theme:k})+(archiveThemes.some(x=>x[0]===k&&x[4]==='premium')?button(read('archiveConcept')===k?'Remove from wishlist':'Save favorite on device','saveConcept',k):'')+'<p>Display preview only · No battle effects.</p>'+button('Back','close'))}
function featureHub(){return '<section class="panel activityHub"><div class="eyebrow">Explore beyond the campaign</div><h2>More ways to play</h2><div class="activityGrid">'+[['season','Seasonal Worlds',activeSeason().name,'✦'],['community','Community Rift Breach','Three-move cooperative challenge','◈'],['match','Open Duel Table','Opt-in friendly live matchup','⚔'],['bonds','Hero Encounters','Discover character stories','☽'],['showroom','Personal Archive','Share your favorite cards','♜']].map(([to,label,desc,icon])=>go('<span aria-hidden="true">'+icon+'</span><b>'+esc(label)+'</b><small>'+esc(desc)+'</small>',to,'activityTile')).join('')+'</div></section>'}

// Community breach: a server-scored three-move counter puzzle, independent of solo saves.
// A successful sequence counts once per UTC day. No client damage or scores are submitted.
const breachMoves=[['hit','⚔ Strike'],['guard','◈ Guard'],['tag','⇄ Tag']];
const breachTelegraphs=[
 ['guard','The boss raises a crushing weapon. Brace for the blow.'],
 ['tag','A surge tracks your active hero. Switch the lead to escape.'],
 ['hit','The breach core is exposed. Strike before it seals.']
];
let raidState=null,raidChoices=[],raidBusy=false,raidError='';
function raidReady(){return !!session&&cloud&&!paused}
function communityTease(){return '<section class="featureTease communityTease"><div><div class="eyebrow">Cooperative · Three decisions</div><h2>Community Rift Breach</h2><p>Answer the boss’s telegraphed moves and help everyone seal the weekly breach.</p></div>'+go('Join the breach','community','primary')+'</section>'}
async function refreshCommunity(submit=false){
 if(!raidReady()||raidBusy||submit&&(!raidState||raidState.done||raidChoices.length!==3))return;
 raidBusy=true;raidError='';if(screen==='community')render();
 try{
  const data=await rpc(submit?'solve':'status',submit?{day:raidState?.day,choices:raidChoices.slice()}: {},'archive_community');
  if(!data||!Array.isArray(data.pattern)||data.pattern.length!==3||data.pattern.some(n=>![0,1,2].includes(n)))throw Error('Breach unavailable.');
  if(raidState?.day!==data.day||data.done)raidChoices=[];
  raidState=data;if(submit){raidChoices=[];if(data.accepted){sound?.play('win');track('community_breach_complete')}else if(!data.done)toast('The breach resisted. Read the attack cues and try again.')}
 }catch(e){raidError=e.message||'Connection unavailable.'}
 finally{raidBusy=false;if(screen==='community')render()}
}
function chooseRaid(move){
 if(!raidReady()||raidBusy||!raidState||raidState.done||!breachMoves.some(x=>x[0]===move)||raidChoices.length>=3)return;
 raidChoices.push(move);render()
}
// Practice is transient. Only the server can award a seal.
let drill=[0,1,2],progressInDrill=0,drillFeedback='';
function breachBoss(week=seasonWeek()){
 const idx=((week%3)+3)%3;
 return [[27,'Brenda’s final audit',['Hammerfall','Static pursuit','Exposed core']],[25,'The drowned forum',['Tidal hammer','Undertow','Exposed pearl']],[26,'The iron stampede',['Wing slam','Feather storm','Exposed crown']]][idx]
}
function bossStage(step,feedback='',boss=breachBoss()){
 const [id,arena,moves]=boss;
 return '<div class="breachStage phase'+step+'"><img alt="'+esc(H[id].name)+'" src="'+baseHeroArt(id)+'"><div><small>'+esc(H[id].name)+'</small><h2>'+(moves[step]||'Breach closed')+'</h2><strong role="status">'+feedback+'</strong></div></div>'
}
// Three practice stages. Never send practice counters or rewards to the server.
let bossTrial=null;
function bossRush(move){
 if(screen!=='community')return;
 if(move==='exit'){bossTrial=null;render();return}
 if(move==='begin'){bossTrial={phase:0,turn:0,hearts:3,week:seasonWeek(),note:''};render();return}
 const t=bossTrial;
 if(!t||!t.hearts||t.phase>=3||!breachMoves.some(m=>m[0]===move))return;
 const cue=rushCue(t);
 if(move===breachTelegraphs[cue][0]){
  t.turn++;t.note=['Blocked!','Evaded!','Direct hit!'][cue];sound?.play('hit');
  if(t.turn===3){t.phase++;t.turn=0;t.note=t.phase===3?'All three seals restored.':'Seal restored!';sound?.play(t.phase===3?'win':'rare')}
 }else{t.hearts--;t.note='Lost a heart. '+['Guard the blow.','Tag to escape.','Strike the core.'][cue];sound?.play('raid_claw')}
 render()
}
function rushCue(t){return [[0,1,2],[1,0,2],[2,0,1]][t.phase][t.turn]}
function rushScene(t){
 const done=t.phase===3||!t.hearts;
 return title('Three bosses · Practice only','Boss Rush')+bossStage(done?3:rushCue(t),t.note,breachBoss(t.week+Math.min(t.phase,2)))+
 box('<div class="eyebrow">'+t.phase+' / 3 seals · '+t.hearts+' hearts</div>'+
 (done?'<h2>'+(t.hearts?'The Archive holds!':'The Rift broke through')+'</h2>'+button('Try again','bossRush','begin','primary'):
 '<p>Counter '+(t.turn+1)+' / 3 · '+esc(breachTelegraphs[rushCue(t)][1])+'</p><div class="raidButtons">'+breachMoves.map(([k,label])=>button(label,'bossRush',k)).join('')+'</div>')+
 '<small>Practice only. No ink or weekly seals are spent or awarded.</small>')+button('Return to breach','bossRush','exit')
}
function practiceCounter(move){
 if(raidReady()||screen!=='community')return;
 if(move==='again'){
  progressInDrill=0;drillFeedback='';drill=drill.slice(1).concat(drill[0]);render();return
 }
 const step=drill[progressInDrill];
 if(step===undefined||!breachMoves.some(m=>m[0]===move))return;
 if(breachTelegraphs[step][0]===move){
  progressInDrill++;drillFeedback=['Blocked!','Evaded!','Direct hit!'][step]
 }else drillFeedback=['Try Guard against the blow','Tag in another hero','Strike the open core'][step];
 render()
}
function practiceBreach(){
 const n=progressInDrill,step=drill[n];
 return bossStage(step??3,drillFeedback)+box('<div class="eyebrow">Practice · '+n+' / 3 counters</div>'+
 (n===3?'<h2>Practice complete! Smudge stamps your file “Surprisingly competent.”</h2>'+button('Practice again','practiceCounter','again'):
 '<p>'+esc(breachTelegraphs[step][1])+'</p><div class="raidButtons">'+breachMoves.map(([k,label])=>button(label,'practiceCounter',k)).join('')+'</div>')+
 '<p>Practice is free. Sign in and save your Archive to add one seal per day to the weekly goal.</p>'+go(session?'Open account':'Sign in to contribute','account','primary'))+go('Back to Archive','home','link')
}
function communityScene(){
 if(bossTrial)return rushScene(bossTrial);
 const titleHtml=title('A shared weekly objective','Community Rift Breach')+button('Boss Rush · Practice all three','bossRush','begin','link');
 if(!raidReady())return titleHtml+practiceBreach();
 if(!raidState)return titleHtml+box('<h2>Checking the breach</h2><p>'+esc(raidError||'Load the real community score from the server.')+'</p>'+button(raidBusy?'Connecting…':'Load breach','raidLoad','','primary'));
 const r=raidState,total=Number(r.total)||0,goal=Number(r.goal)||5,current=raidChoices.length,step=r.pattern[Math.min(current,2)];
 return titleHtml+'<section class="seasonHero communityHero" style="--season-art:url('+baseHeroArt(breachBoss()[0])+')"><div class="eyebrow">Week of '+esc(r.week)+' · UTC</div><h2>'+breachBoss()[1]+'</h2><p>Community seals · '+Math.min(total,goal)+' / '+goal+'</p><div class="meter"><i style="width:'+Math.min(100,100*total/goal)+'%"></i></div><small>'+Number(r.players||0)+' contributing accounts · '+Number(r.mine||0)+' of your seals this week</small><p>'+ (r.badge?'✦ Community Seal earned · Permanent cosmetic badge':total>=goal?'Breach sealed! Contributors earn the Community Seal.':'Seal the breach together. One successful sequence per account per day.')+'</p></section>'+
 (raidError?box('<p>'+esc(raidError)+'</p>'+button('Retry','raidLoad')):'')+
 (!r.done&&current<3?bossStage(step):'')+
 (r.done?box('<h2>Today’s seal recorded</h2><p>Come back after 00:00 UTC for a new pattern. Your contribution is recorded on the server.</p>'+button('Refresh score','raidLoad')):box('<h2>Counter the boss · '+Math.min(current+1,3)+' / 3</h2><div class="raidSteps">'+[0,1,2].map(i=>'<span class="'+(i<current?'selected':'')+'">'+(raidChoices[i]?esc(breachMoves.find(x=>x[0]===raidChoices[i])[1]):'✦')+'</span>').join('')+'</div>'+(current<3?'<p>'+esc(breachTelegraphs[step][1])+'</p><div class="raidButtons">'+breachMoves.map(([k,n])=>button(n,'raidChoose',k)).join('')+'</div>':'<p>Ready to submit all three counters for server verification.</p>'+button(raidBusy?'Checking…':'Seal the breach','raidSubmit','','primary'))+(current?button('Reset choices','raidReset'):'')+button('Refresh','raidLoad','', 'link')))+go('Back to Archive','home','link')
}

// Opt-in matchmaking uses the exact existing archive_duel engine. No ratings,
// bots, wager, unsolicited invites, or public account details.
let queueState=null,queueBusy=false,queueError='',queueTimer=null;
function matchReady(){return !!session&&cloud&&!paused&&news&&validDraft(S.team)}
function matchTease(){return '<section class="featureTease"><div><div class="eyebrow">Multiplayer · Opt-in</div><h2>Open Duel Table</h2><p>Find another signed-in player for a friendly live match, or share a private roster challenge.</p></div>'+go('Find a rival','match','primary')+'</section>'}
function clearQueueTimer(){if(queueTimer!==null){clearTimeout(queueTimer);queueTimer=null}}
function rememberQueueMatch(m){
 if(!m||!m.code||!Array.isArray(m.sides)||m.sides.length!==2)return;
 const d=structuredClone(m);if(d.pos===2)d.sides.reverse();d.shown=false;
 if(d.report){const parts=d.report.replace(/tag[0-2]/g,'tag').split(' · ');d.report='You · '+parts[d.pos-1]+' / Rival · '+parts[2-d.pos]}
 online=d;write(localKey+'-match',d.finished?null:d.code);
 if(screen==='match'&&!d.finished){nav('live');sound?.play('summon')}
 else if(!d.finished)toast('A rival is ready. Reopen your table in Battle hall.');
}
async function queueRequest(op='status'){
 if(queueBusy||!session||!cloud)return;
 queueBusy=true;queueError='';clearQueueTimer();if(screen==='match')render();
 try{
  const r=await rpc(op,{},'archive_matchmaking');
  if(!r||!['idle','waiting','matched','unavailable'].includes(r.status))throw Error('Matchmaking is unavailable.');
  queueState=r;
  if(r.status==='matched')rememberQueueMatch(r.match);
  if(r.status==='waiting'&&screen!=='match'&&op!=='cancel'){
   const cancelled=await rpc('cancel',{},'archive_matchmaking');queueState=cancelled;if(cancelled?.status==='matched')rememberQueueMatch(cancelled.match)
  }
 }catch(e){queueError=e.message||'Unable to connect.'}
 finally{queueBusy=false;if(screen==='match'){render();if(queueState?.status==='waiting'&&!queueError)queueTimer=setTimeout(()=>{if(screen==='match'&&!document.hidden)queueRequest('status')},3500)}}
}
function leaveQueue(){clearQueueTimer();if(queueState?.status==='waiting'&&!queueBusy)queueRequest('cancel')}
document.addEventListener('visibilitychange',()=>{if(screen==='match'&&!document.hidden&&!queueBusy)queueRequest('status')});
function matchScene(){
 return title('Friendly duels · Existing duel rules','Open Duel Table')+
 (!matchReady()?box('<h2>'+(!session?'Sign in to play live':!news||paused?'Live duels are unavailable':'Recruit and save your three starters')+'</h2><p>Private invitations and matchmaking both use standard moves and 120-second turns. No guest accounts, stakes, or added combat buffs.</p>'+go(!session?'Create free account':'Hero binder',!session?'account':'heroes','primary')):box('<h2>'+(queueState?.status==='waiting'?'Looking for a rival…':'Ready to duel?')+'</h2><p>'+ (queueState?.status==='waiting'?'You are in the opt-in queue. Keep this screen open. Your place expires automatically if you leave or disconnect.':'Pair your saved team with the next available player. Matches are casual, not ranked. If nobody is online, use the solo Rift Lab instead.')+'</p>'+ (queueError?'<p class="storyResult">'+esc(queueError)+'</p>':'')+
 (queueState?.status==='waiting'?button(queueBusy?'Checking…':'Cancel search','queueCancel','','primary'):button(queueBusy?'Connecting…':'Find a rival','queueFind','','primary'))+go('Practice solo','draft')))+
 box('<h2>Challenge a friend anytime</h2><p>Share a Personal Archive snapshot with a friend. They can fight the AI-controlled lineup at any time without needing you online.</p>'+go('Create a roster challenge','showroom')+(matchReady()&&!queueBusy&&queueState?.status!=='waiting'?(read(localKey+'-match')?button('Reopen duel','resume'):button('Create private invite','create')):go('Private friend duel','adventure')))+go('Back to Archive','home','link')
}
