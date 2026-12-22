// Owner command center. No sample data is substituted for failed or empty live requests.
const commandTabs=[['overview','Overview'],['traffic','Traffic & world map'],['players','Players'],['progress','Game analytics'],['ideas','Roadmap & ideas'],['operations','Operations'],['catalog','Hero catalog']];
const releasePlan=[
 ['seal','Summoning ceremony','Live','Animated stamp, card turn and foil sweep. Instant mode and owned-card replay are free.','Review starter completion, summons and first battle starts.'],
 ['polish','Beta foundation','Live','50 heroes, Rift Run, mobile/PWA, capped guest trial, free accounts and private duels.','Measure first battle, signup and retention before adding more complexity.'],
 ['expeditions','Rift Expeditions','Live','Four illustrated adventures with 12 endings and one-time discoveries.','Check completion rate, favorite stories and account conversion.'],
 ['smudge','Smudge’s Daily Disaster','Live','Seven rotating illustrated mysteries with hero choices and a small member-only daily reward.','Track daily completions and account conversion.'],
 ['showcase','Personal Archives','Live','Opt-in shareable three-card snapshots with earned titles and themes.','Track shares and account conversion; no account IDs in links.'],
 ['relationships','Hero relationships','Live','12 illustrated conversations unlocked by collecting both heroes, with two endings each.','Track encounter discoveries and favorite pairings.'],
 ['raid','Community boss raids','Live','Three rotating bosses in the shared Rift Breach with a server-verified daily three-counter sequence, cap and cosmetic badge.','Verify participation and learn which encounters players return for.'],
 ['match','Matchmaking','Live','Opt-in casual matchmaking using the existing server duel engine, plus AI-controlled shareable roster challenges.','No public identities, ratings or wagers; private tables and pause controls stay intact.'],
 ['seasons','Seasonal worlds','Live','Four weekly rotating loaner battles: Neon Apocalypse, Midnight Masquerade, The Last Star, Gods Gone Wild.','Each world unlocks a permanent decorative gallery theme.'],
 ['cosmetics','Cosmetic monetization','Testing','Nine display themes earned in play, plus three supporter-only concept previews (Aurora Observatory, Obsidian & Gold, Crimson Eclipse). Future direct cosmetic bundles: $2.99 single gallery theme, $5.99 three-theme set, $9.99 optional founder cosmetic pack (proposed only).','No checkout until verified payment provider, tax/refund terms, entitlement delivery and test purchase; existing payments unchanged.'],
 ['growth','Growth & launch','Planned','SEO, playable guest landing, install, analytics and share loops.','Ship small tests, measure returning players, keep beta label.']
];
let commandTab='overview',commandLoading=false,commandErrors={},commandStats=null,commandGeo=null,commandGA=null,commandSocial=null,commandGABusy=false,commandStamp=null,commandVersion=0,commandMap=null,commandMapHost=null;
const metric=n=>n==null?'—':Number.isFinite(Number(n))?new Intl.NumberFormat('en-US').format(Number(n)):'—';
const arr=x=>Array.isArray(x)?x:[];
const val=n=>Math.max(0,Number.isFinite(Number(n))?Number(n):0);
const stampText=()=>commandStamp?new Date(commandStamp).toLocaleString():'Not loaded';
const roadKey=()=> 'os-owner-roadmap:'+session.user.id;
function readRoad(){let x=read(roadKey());return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}
function roadStatus(id,original){let s=readRoad()[id]?.status;return ['Planned','Next','Building','Testing','Live','On hold'].includes(s)?s:original}
function roadView(){
 const local=readRoad(), extras=arr(local.ideas).filter(x=>typeof x?.title==='string'&&typeof x?.text==='string').slice(0,40);
 const cards=releasePlan.map(([id,name,status,desc,goal])=>[id,name,roadStatus(id,status),desc,goal]).concat(extras.map((x,i)=>['idea'+i,x.title,roadStatus('idea'+i,'Planned'),x.text,'Owner idea']));
 const statuses=['Planned','Next','Building','Testing','Live','On hold'];
 return box('<div class="cmdHead"><div><div class="eyebrow">Product backlog</div><h2>Build the next reason to return</h2></div><span class="cmdPill">'+cards.filter(x=>x[2]==='Live').length+' / '+cards.length+' marked live</span></div><p class="cmdNote">Release roadmap is built into the game. Your edits and notes are stored on this browser under your owner account; export them to keep a backup. Player feedback is in Operations.</p><div class="cmdRoad">'+cards.map(([id,n,status,desc,goal])=>'<article><div class="cmdRow"><h3>'+esc(n)+'</h3><span class="cmdPill '+(status==='Live'?'ok':'')+'">'+esc(status)+'</span></div><p>'+esc(desc)+'</p><small>'+esc(goal)+'</small><label>Status<select data-road-status="'+esc(id)+'" aria-label="Status for '+esc(n)+'">'+statuses.map(s=>'<option'+(s===status?' selected':'')+'>'+s+'</option>').join('')+'</select></label><label>Owner notes<textarea data-road-note="'+esc(id)+'" maxlength="600" placeholder="Notes, next steps or feedback">'+esc(local[id]?.note||'')+'</textarea></label></article>').join('')+'</div><form id="ownerIdea"><h3>Add an idea</h3><input name="title" maxlength="80" required placeholder="Idea name" aria-label="Idea name"><textarea name="text" maxlength="600" required placeholder="What would make it fun?" aria-label="Idea details"></textarea><button class="primary">Add idea</button></form>'+button('Copy roadmap notes','cmdExport'),'cmdPanel')
}
function cmdMetric(label,n,note=''){return '<article class="cmdMetric"><span>'+esc(label)+'</span><strong>'+metric(n)+'</strong><small>'+esc(note)+'</small></article>'}
function bars(rows,empty='No data recorded yet',label=x=>x.k){
 rows=arr(rows).slice(0,12);const max=Math.max(1,...rows.map(x=>val(x.n)));
 return rows.length?'<div class="cmdBars">'+rows.map(x=>'<div class="cmdBar"><div><b>'+esc(label(x)||'Direct / unknown')+'</b><span>'+metric(x.n)+'</span></div><div class="cmdTrack"><i style="width:'+Math.min(100,100*val(x.n)/max)+'%"></i></div></div>').join('')+'</div>':'<p class="cmdEmpty">'+esc(empty)+'</p>'
}
function trend(rows,series,desc){
 rows=arr(rows).slice(-30);if(!rows.length)return '<p class="cmdEmpty">No report available.</p>';
 const max=Math.max(1,...rows.flatMap(x=>series.map(([k])=>val(x[k])))),width=640,height=174;
 const x=i=>18+i*(width-36)/Math.max(1,rows.length-1), y=n=>height-23-val(n)/max*(height-46);
 return '<div class="cmdChart"><svg role="img" aria-label="'+esc(desc)+'" viewBox="0 0 '+width+' '+height+'"><title>'+esc(desc)+'</title>'+[0,.25,.5,.75,1].map(t=>'<path d="M18 '+y(max*t)+'H622" stroke="#69657f55" stroke-dasharray="3 6"/><text x="3" y="'+(y(max*t)-4)+'" fill="#a8a2c3" font-size="10">'+Math.round(max*t)+'</text>').join('')+series.map(([key,label,color])=>'<polyline fill="none" stroke="'+color+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="'+rows.map((p,i)=>x(i)+','+y(p[key])).join(' ')+'"/>'+rows.map((p,i)=>'<circle cx="'+x(i)+'" cy="'+y(p[key])+'" r="3" fill="'+color+'"><title>'+esc(p.d+' · '+label+' '+metric(p[key]))+'</title></circle>').join('')).join('')+'<text x="18" y="172" fill="#aaa4c7" font-size="12">'+esc(rows[0].d||'')+'</text><text x="622" y="172" fill="#aaa4c7" font-size="12" text-anchor="end">'+esc(rows.at(-1).d||'')+'</text></svg><div class="cmdLegend">'+series.map(([k,label,color])=>'<span><i style="background:'+color+'"></i>'+esc(label)+'</span>').join('')+'</div><details><summary>View data table</summary><div class="cmdTable"><table><thead><tr><th>Date</th>'+series.map(x=>'<th>'+esc(x[1])+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.d)+'</td>'+series.map(([k])=>'<td>'+metric(r[k])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details></div>'
}
function cmdError(key,label){return commandErrors[key]?'<p class="cmdError">'+esc(label)+' unavailable. Refresh to retry.</p>':''}
function cmdOverview(){
 const r=roster||{},t=commandStats?.totals||{},p=report||{};
 return '<div class="cmdMetrics">'+[cmdMetric('Site visitors today',t.visitors_today,'Distinct browsers · UTC'),cmdMetric('Views today',t.views_today,'Page loads · UTC'),cmdMetric('Total accounts',r.users,'Includes legacy accounts'),cmdMetric('Archive cloud saves',r.saves,'New game'),cmdMetric('Active saves · 24h',r.active,'Updated cloud saves'),cmdMetric('Active saves · 7d',p.active7,'New game'),cmdMetric('Finished duels',r.duels,'Server recorded'),cmdMetric('Live duels',p.dueling,'Server recorded')].join('')+'</div>'+
 box('<div class="cmdHead"><h2>Traffic pulse</h2>'+button('All traffic','cmdTab','traffic','link')+'</div>'+cmdError('traffic','Traffic report')+trend(commandStats?.days,[['visitors','Visitors','#78e5c8'],['views','Page views','#e2b96f']],'Thirty days of site traffic')+'<div class="cmdMetrics mini">'+cmdMetric('Visitors · 7d',t.visitors_7d,'Distinct browsers')+cmdMetric('Page views · 7d',t.views_7d,'UTC')+'</div>','cmdPanel')+
 '<div class="cmdCols">'+box('<h2>Signup trend</h2>'+trend(commandStats?.days,[['signups','All account signups','#bca2ff']],'Thirty days of account creation'),'cmdPanel')+box('<h2>Campaign progress</h2>'+cmdError('support','Game report')+bars(arr(report?.chapters).map(x=>({k:x.n+' chapters cleared',n:x.players})))+'<p class="cmdNote">Cloud-saved solo progression; some values are device-reported.</p>','cmdPanel')+'</div>';
}
function cmdTraffic(){
 const t=commandStats?.totals||{},geo=commandGeo;
 const countryName=c=>{try{return new Intl.DisplayNames(['en'],{type:'region'}).of(c)||c}catch{return c}};
 return '<div class="cmdMetrics">'+[cmdMetric('Visitors today',t.visitors_today,'Distinct browsers'),cmdMetric('Views today',t.views_today,'UTC'),cmdMetric('Visitors · 7d',t.visitors_7d,'Distinct browsers'),cmdMetric('Views · 7d',t.views_7d,'UTC')].join('')+'</div>'+
 box('<div class="cmdHead"><div><h2>World signal</h2><p class="cmdNote">First-party site counter · approximate city/region from the connection, last 30 UTC days.</p></div><span class="cmdPill">'+(geo?metric(geo.located)+' located browsers':'Awaiting report')+'</span></div>'+cmdError('geo','Location report')+'<div class="cmdGeo" id="commandGeo" aria-label="Map of approximate visitor locations"></div><p class="cmdNote">'+(geo?metric(geo.unknown)+' unlocated browsers · '+arr(geo.countries).length+' countries or territories':'Location unavailable')+'. Gold pings replay recent recorded visits, not live GPS.</p>'+bars(arr(geo?.countries).map(c=>({k:countryName(c.country),n:c.visitors})),'No located visits recorded yet'),'cmdPanel')+
 '<div class="cmdCols">'+box('<h2>Top pages · 7 days</h2>'+bars(commandStats?.paths),'cmdPanel')+box('<h2>Referral hosts · 7 days</h2>'+bars(commandStats?.refs),'cmdPanel')+'</div>'+
 box('<h2>Traffic history</h2>'+cmdError('traffic','Traffic report')+trend(commandStats?.days,[['visitors','Visitors','#78e5c8'],['views','Views','#e2b96f'],['signups','Signups','#bca2ff']],'Thirty days of traffic and signups'),'cmdPanel')+cmdGoogle();
}
function cmdGoogle(){
 const g=commandGA,connected=g?.status==='ready';
 let details;
 if(connected){
  const gT=g.totals||{};
  details='<div class="cmdMetrics">'+cmdMetric('Active users',gT.activeUsers,'GA4 · 30 days')+cmdMetric('Sessions',gT.sessions,'GA4 · 30 days')+cmdMetric('Page / screen views',gT.screenPageViews,'GA4 · 30 days')+cmdMetric('Engaged sessions',gT.engagedSessions,'GA4 · 30 days')+'</div>'+
  trend(g.daily,[['sessions','Sessions','#78e5c8'],['views','Views','#e2b96f']],'Google Analytics thirty day traffic')+'<div class="cmdCols"><div><h3>Countries (active users)</h3>'+bars(g.countries)+'</div><div><h3>Acquisition (sessions)</h3>'+bars(g.channels)+'</div><div><h3>Devices (sessions)</h3>'+bars(g.devices)+'</div></div><p class="cmdNote">Google reports may be delayed or privacy-thresholded; these figures are separate from the first-party counter.</p>';
 }else details='<p class="cmdNote">'+esc(commandGABusy?'Requesting authorized Google Analytics report…':g?.status==='not_configured'?'Tracker detected; Google report access still needs a read-only service account and the numeric GA4 property ID.':g?.status==='unavailable'?'Google report unavailable. Check the property access and API configuration.':'The tracker is installed. Request a report to check whether Google reporting is connected.')+'</p><details><summary>Connect Google reporting</summary><ol><li>Enable Google Analytics Data API in your Google Cloud project.</li><li>Grant a service account Viewer access to the OverSummoned GA4 property.</li><li>Set GA4_PROPERTY_ID (numeric), GA4_CLIENT_EMAIL and GA4_PRIVATE_KEY in Vercel production environment variables; redeploy. Never paste the private key into a browser or chat.</li></ol></details>';
 return box('<div class="cmdHead"><div><div class="eyebrow">Separate data source</div><h2>Google Analytics 4</h2></div><span class="cmdPill '+(connected?'ok':'')+'">'+(connected?'Connected report':'Tracker G-R4C4V95HD5')+'</span></div>'+details+'<div class="cmdActions">'+button(commandGABusy?'Loading…':'Refresh Google report','cmdGA')+'<a class="cmdLink" href="https://analytics.google.com/analytics/" target="_blank" rel="noopener noreferrer">Open Google Analytics ↗</a><a class="cmdLink" href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer">Search Console ↗</a></div>','cmdPanel')
}
function cmdPlayers(){
 const r=roster;if(!r)return box(cmdError('players','Player directory')+'<p>Player directory has not loaded.</p>','cmdPanel');
 return box('<h2>Player directory</h2><form id="find" class="cmdSearch"><input placeholder="Email, username or ID" value="'+esc(query)+'" aria-label="Search accounts"><button>Find accounts</button></form><p class="cmdNote">Showing '+r.accounts.length+' from position '+(offset+1)+'. Solo stats are device-reported. Duel results are server-recorded.</p>'+r.accounts.map((x,i)=>button('<strong>'+esc(x.username||x.email||x.id)+'</strong><small>'+(x.paused?'Paused · ':'')+arr(x.state?.owned).length+' heroes · '+val(x.won)+' duel wins · '+esc((x.updated||x.last_sign_in_at||x.created_at||'').slice(0,10))+'</small>','user',i,'entry')).join('')+(!r.accounts.length?'<p class="cmdEmpty">No matching accounts.</p>':'')+(offset?button('Previous','page',-100):'')+(r.accounts.length===100?button('Next','page',100):''),'cmdPanel')
}
function cmdProgress(){
 const r=roster||{},p=report||{},accounts=arr(r.accounts),saves=accounts.filter(x=>x.state&&typeof x.state==='object'),owned=Array(H.length).fill(0);
 let wins=0,battles=0,clears=0,ink=0,gold=0,expeditions=0,disasterToday=0,showcases=0,encounters=0,seasonal=0;
 for(const {state:s} of saves){if(Array.isArray(s.showcase?.ids)&&s.showcase.ids.length===3)showcases++;if(s.bonds&&typeof s.bonds==='object'&&!Array.isArray(s.bonds))encounters+=Object.values(s.bonds).filter(n=>n===0||n===1).length;if(Array.isArray(s.seasonClears))seasonal+=new Set(s.seasonClears.filter(k=>['neon','mask','star','gods'].includes(k))).size;if(s.disaster?.day===day()&&typeof disasterFor==='function'&&disasterFor()?.id===s.disaster.id&&Number.isInteger(s.disaster.choice)&&disasterFor().choices[s.disaster.choice])disasterToday++;wins+=val(s.wins);battles+=val(s.played);clears+=val(s.runWins);ink+=val(s.ink);gold+=val(s.gold);expeditions+=Object.values(s.storyLog&&typeof s.storyLog==='object'?s.storyLog:{}).reduce((n,a)=>n+Math.min(3,arr(a).length),0);for(const i of new Set(arr(s.owned)))if(playable.includes(i))owned[i]++}
 const heroes=playable.map(i=>({k:H[i].name,n:owned[i]})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
 return box('<div class="cmdHead"><h2>Community &amp; live matching</h2><span class="cmdPill">Server verified</span></div>'+cmdError('social','Social report')+'<div class="cmdMetrics">'+cmdMetric('Weekly breach seals',commandSocial?.seals)+cmdMetric('Contributors',commandSocial?.contributors)+cmdMetric('Earned community badges',commandSocial?.badges)+cmdMetric('Waiting in queue',commandSocial?.waiting)+cmdMetric('Active matched duels',commandSocial?.matched)+'</div>','cmdPanel')+box('<div class="cmdHead"><h2>Campaign and competitive play</h2><span class="cmdPill">Server reports</span></div>'+cmdError('support','Game report')+'<div class="cmdMetrics mini">'+cmdMetric('Active cloud saves · 7d',p.active7)+cmdMetric('Live duels',p.dueling)+cmdMetric('Finished duels',r.duels)+'</div>'+bars(arr(p.chapters).map(x=>({k:x.n+' chapters cleared',n:x.players})))+'<h3>Duel leaders</h3>'+(!arr(p.leaders).length?'<p class="cmdEmpty">No duel results yet.</p>':p.leaders.map(x=>button(esc(x.uid)+' · '+metric(x.won)+' / '+metric(x.played)+' wins','lookup',x.uid,'entry')).join('')),'cmdPanel')+
 box('<div class="cmdHead"><h2>Current directory sample</h2><span class="cmdPill">'+saves.length+' saved profiles</span></div><p class="cmdNote">Counts below summarize the currently loaded directory page (up to 100 accounts), not site-wide totals. Clear the player search for an unfiltered sample. Solo stats are device-reported.</p><div class="cmdMetrics">'+cmdMetric('Solo wins',roster?wins:null)+cmdMetric('Solo battles',roster?battles:null)+cmdMetric('Rift clears',roster?clears:null)+cmdMetric('Shared-ready displays',roster?showcases:null,'Loaded profiles')+cmdMetric('Hero encounters',roster?encounters:null,'Loaded profiles')+cmdMetric('Season themes earned',roster?seasonal:null,'Loaded profiles')+cmdMetric('Disasters solved today',roster?disasterToday:null,'UTC · loaded profiles')+cmdMetric('Expedition discoveries',roster?expeditions:null)+cmdMetric('Ink balances',roster?ink:null)+cmdMetric('Gold balances',roster?gold:null)+'</div><h3>Most collected heroes in this sample</h3>'+bars(heroes,'No collected heroes in this sample'),'cmdPanel')
}
function cmdOperations(){
 return box('<h2>Operations</h2><label>Announcement<input id="announcement" maxlength="180" value="'+esc(notice)+'" placeholder="Announcement for all players"></label><label><input type="checkbox" id="enable" '+(news?'checked':'')+'> Allow new friend duels</label>'+button('Publish changes','publish','','primary')+'<div class="cmdActions"><a class="cmdLink" href="/classic-admin">Original beta controls ↗</a><a class="cmdLink" href="/gm">Legacy game manager ↗</a></div>','cmdPanel')+
 box('<h2>Support inbox</h2>'+cmdError('support','Support inbox')+(arr(report?.tickets).length?report.tickets.map(t=>'<article class="left"><strong>#'+esc(t.id)+' · '+esc(t.category)+' · '+esc(t.created.slice(0,10))+'</strong><p>'+esc(t.note)+'</p>'+button('View player','lookup',t.uid)+button(t.closed?'Reopen':'Resolve','resolve',t.id)+'</article>').join(''):'<p class="cmdEmpty">'+(report?'No reports yet.':'Report not loaded.')+'</p>'),'cmdPanel')+
 box('<h2>Recent owner actions</h2>'+arr(roster?.recent).map(x=>'<p>'+esc(x.at)+' · '+esc(x.action)+' '+esc(x.subject)+'</p>').join('')+(!arr(roster?.recent).length?'<p class="cmdEmpty">No recent actions loaded.</p>':''),'cmdPanel')
}
function cmdCatalog(){return box('<div class="cmdHead"><h2>Live hero catalog</h2><span class="cmdPill">'+playable.length+' playable · '+(H.length-playable.length)+' bosses</span></div><div class="cmdHeroGrid">'+H.map((h,i)=>button('<img loading="lazy" alt="" src="'+img(i)+'"><span><b>'+esc(h.name)+'</b><small>'+esc(h.rarity)+' · '+h.stats.slice(0,2).join('/')+'</small><small>'+esc(h.move)+'</small></span>','detail',i,'cmdHero')).join('')+'</div>','cmdPanel')}
function commandCenter(){
 if(!session||!owner)return title('Owner access','Sign in as owner')+go('Account','account','primary');
 if(!commandStamp&&!commandLoading)loadAdmin();
 const content={overview:cmdOverview,traffic:cmdTraffic,players:cmdPlayers,progress:cmdProgress,ideas:roadView,operations:cmdOperations,catalog:cmdCatalog};
 return '<div class="cmdBanner"><div><div class="eyebrow">OverSummoned · Owner only</div><h1>Archive Command Center</h1><p>Game health, traffic, player progress and launch roadmap.</p></div><div><span class="cmdPill">Open beta</span><small>'+esc(commandLoading?'Refreshing…':'Snapshot: '+stampText())+'</small>'+button('Refresh data','refresh','','primary')+go('Return to game','home','link')+'</div></div><div class="cmdNav" role="group" aria-label="Owner dashboard sections">'+commandTabs.map(([id,label])=>'<button data-op="cmdTab" data-arg="'+id+'" aria-pressed="'+(id===commandTab)+'">'+esc(label)+'</button>').join('')+'</div>'+content[commandTab]();
}
function stopCommandMap(){if(commandMapHost?._geo)commandMapHost._geo.stop();commandMapHost=null}
function mountCommandMap(){
 if(screen!=='admin'||!session||!owner||commandTab!=='traffic'||!commandGeo)return;
 const host=$('#commandGeo');if(!host)return;
 const mount=()=>{if(screen!=='admin'||commandTab!=='traffic'||$('#commandGeo')!==host)return;commandMapHost=host;window.GeoMap.mount(host,commandGeo)};
 if(window.GeoMap)return mount();
 if(!commandMap)commandMap=new Promise((resolve,reject)=>{let s=document.createElement('script');s.src='/js/geomap.js?v=2';s.onload=resolve;s.onerror=reject;document.head.append(s)}).catch(()=>{commandMap=null;throw Error('Map unavailable')});
 commandMap.then(mount).catch(()=>{if($('#commandGeo')===host)host.textContent='Map unavailable. Country totals remain below.'})
}
async function readCommandReport(name,p={}){
 const {data,error}=await client.rpc(name,p);if(error)throw Error(error.message);return data
}
async function commandLoad(){
 if(!owner||!session)return;commandLoading=true;
 const q=query,o=offset,version=++commandVersion;
 const reports=await Promise.allSettled([rpc('players',{offset:o,q}),rpc('report',{},'archive_support'),readCommandReport('os2_admin_stats'),readCommandReport('os2_admin_geo',{p_days:30}),readCommandReport('archive_social_report')]);
 if(version!==commandVersion)return;commandLoading=false;
 if(!owner||!session)return;
 commandErrors={}; for(const [i,k] of ['players','support','traffic','geo','social'].entries())if(reports[i].status==='rejected')commandErrors[k]=true;
 roster=reports[0].status==='fulfilled'?reports[0].value:null;report=reports[1].status==='fulfilled'?reports[1].value:null;
 commandStats=reports[2].status==='fulfilled'?reports[2].value:null;commandGeo=reports[3].status==='fulfilled'?reports[3].value:null;
 commandSocial=reports[4].status==='fulfilled'?reports[4].value:null;commandStamp=Date.now();if(screen==='admin')render();
}
async function commandGoogle(){
 if(!owner||!session||commandGABusy)return;commandGABusy=true;render();
 try{
  const info=await client.auth.getSession(),current=info.data.session;
  if(!current||current.user.id!==session.user.id)throw Error('Sign in again');
  const response=await fetch('/api/archive-ga',{headers:{Authorization:'Bearer '+current.access_token},cache:'no-store'});
  const g=await response.json();commandGA=response.ok?g:{status:'unavailable'}
 }catch{commandGA={status:'unavailable'}}
 finally{commandGABusy=false;if(screen==='admin'&&owner)render()}
}
function commandEdit(e){
 if(!session||!owner||screen!=='admin')return;
 const t=e.target,id=t.dataset.roadStatus||t.dataset.roadNote;if(!id||!/^([a-z]+|idea\d{1,2})$/.test(id))return;
 const local=readRoad();local[id]={...local[id],[t.dataset.roadStatus?'status':'note']:String(t.value).slice(0,600)};write(roadKey(),local);
 if(t.dataset.roadStatus)render()
}
function commandAdd(e){
 if(e.target.id!=='ownerIdea'||screen!=='admin'||!owner||!session)return;
 e.preventDefault();const local=readRoad(),title=e.target.querySelector('[name=title]').value.trim(),desc=e.target.querySelector('[name=text]').value.trim();
 if(!title||!desc)return;local.ideas=arr(local.ideas).slice(0,40);if(local.ideas.length>=40)return toast('Idea limit reached. Copy notes before making more.');
 local.ideas.push({title:title.slice(0,80),text:desc.slice(0,600)});write(roadKey(),local);toast('Idea saved on this device');render()
}
document.addEventListener('change',commandEdit);document.addEventListener('submit',commandAdd);
