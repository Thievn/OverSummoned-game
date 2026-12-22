// Rift Expeditions: a self-contained story mode. Does not touch battle rules,
// jobs, the five-gate Rift Run, or any hero's stats. Member saves are additive.
const journeys=[
 {id:'moon',name:'The Moon Is Missing',world:'The starless observatory',art:'/v2/field3.webp',cover:39,loan:[39,17,52],special:[39,17,52,43],
 intro:'Smudge has filed a missing-person report for the moon. The observatory politely insists it was never here.',
 scenes:[
  {title:'The door has an alibi',art:17,text:'A brass door with a detective’s hat refuses to open until someone explains the moon’s whereabouts.',options:[['mercy','Tell it the truth','The door appreciates an honest report and lets you in.'],['cunning','Invent an official moon inspection','It stamps the forged paperwork with alarming enthusiasm.'],['bold','Knock three times with cosmic authority','The door opens out of sheer embarrassment.']],crew:['cunning','Let a specialist examine the hinges','Your specialist finds a tiny recording: someone asked the moon to take a break.']},
  {title:'The lunar lost-and-found',art:52,text:'A shelf of missing objects floats in the dark. Among umbrellas and socks is a suspiciously enormous silver crescent.',options:[['mercy','Ask why the moon left','It admits it has not had a vacation in several billion years.'],['cunning','Follow the trail of tiny stars','The stars lead to a receipt for one very large holiday.'],['bold','Pull the crescent free','It rings like a bell. Something ancient wakes up.']],crew:['cunning','Ask your specialist to decode the receipt','It reveals an impossible return address: tomorrow.']},
  {title:'An unreasonable request',art:43,text:'A voice from beyond the glass says it can put the moon back—if the Archive promises never to schedule another meeting during an eclipse.',options:[['mercy','Give the moon a vacation schedule','The voice agrees and a tiny silver window opens.'],['cunning','Rewrite the cosmic appointment book','Tomorrow agrees to deliver the moon by yesterday.'],['bold','Challenge the voice to a staring contest','It blinks first. Which eye is unclear.']],crew:['bold','Let your specialist negotiate with the void','The void recognizes the crew and settles for a signed apology.']}
 ],endings:{mercy:['A Moon on Holiday','The moon returns, with an annual week off. Smudge is now legally responsible for the night sky.'],cunning:['The Lunar Loophole','The moon returns early, late and exactly on time. The receipt becomes an impossible exhibit.'],bold:['The Eclipse Stared Back','The observatory erupts in applause. Nobody dares ask what was watching.']}},
 {id:'mask',name:'Masquerade of the Hollow Crown',world:'The midnight ballroom',art:'/v2/field1.webp',cover:40,loan:[40,22,42],special:[40,22,11,42,35,44],
 intro:'All guests are wearing masks. The one wearing the crown is definitely not the monarch, and the crown is definitely alive.',
 scenes:[
  {title:'A suspicious invitation',art:22,text:'An elegantly dressed usher insists that only the guests who can tell the saddest lie may enter the ballroom.',options:[['mercy','Tell an honest, embarrassing story','The usher laughs and waves you through.'],['cunning','Trade masks with a reflection','Your reflection bows and distracts the usher.'],['bold','Announce your own royal entrance','The musicians improvise a fanfare while the usher panics.']],crew:['cunning','Let your glamorous specialist negotiate','The usher recognizes a celebrity and gives the crew a private table.']},
  {title:'The crown whispers',art:42,text:'The crown asks for someone to wear it. The person on the throne is actually a stack of very nervous chairs.',options:[['mercy','Ask the crown what it wants','It says it misses having friends, not subjects.'],['cunning','Inspect its silver lining','A tiny contract reveals a clause hiding in the velvet.'],['bold','Challenge it to a ballroom dance','It agrees. An entire chandelier gasps.']],crew:['mercy','Invite your royal or magical specialist to speak','The specialist explains that a crown is not a personality. The crown appears scandalized.']},
  {title:'The last dance',art:40,text:'At midnight the ballroom begins to dissolve. One guest must choose what becomes of the crown.',options:[['mercy','Let it become a guest instead of a ruler','The chairs turn back into furniture. The crown takes a seat.'],['cunning','Use the contract to release everyone','The contract folds itself into a tiny silver bird.'],['bold','Declare the ballroom a free kingdom','Every guest votes. The crown gets one vote, just like everyone else.']],crew:['cunning','Let your specialist perform a dramatic binding ritual','The crown becomes a harmless glowing party decoration.']}
 ],endings:{mercy:['The Crown’s First Friend','The living crown finally gets invited to sit beside somebody instead of on them.'],cunning:['The Silver Contract','The curse is broken. The ballroom opens whenever someone says the correct ridiculous password.'],bold:['Midnight Revolution','The kingdom becomes a dance floor. Tomorrow the crown is standing for election.']}},
 {id:'station',name:'Platform Zero',world:'The last orbital station',art:'/v2/field2.webp',cover:47,loan:[28,44,47],special:[28,44,47,24,13,31,52],
 intro:'The transmission repeats every night: the last train is arriving. There are no rails in space.',
 scenes:[
  {title:'The station without passengers',art:47,text:'A terminal announces an approaching train. A row of empty spacesuits is queued politely at the airlock.',options:[['mercy','Hail the passengers by radio','A childlike station voice asks whether this is its final stop.'],['cunning','Read the maintenance logs','Someone kept the station running for passengers who never arrived.'],['bold','Follow the ghost train’s signal','Outside the window, a headlight flashes from a dead star.']],crew:['cunning','Let your technical specialist inspect the terminal','They uncover a route the station has been trying to complete for centuries.']},
  {title:'A ticket for nowhere',art:28,text:'The station prints a ticket with no destination. The conductor is an old, exhausted machine.',options:[['mercy','Offer the conductor a new destination','It asks if the Archive has room for one more oddity.'],['cunning','Patch the navigation table','A lost route lights up, pointing back to the Archive.'],['bold','Board the train before it disappears','The seats rearrange into a command deck.']],crew:['mercy','Ask your specialist to speak to the machine','They convince the conductor it no longer needs to wait alone.']},
  {title:'The final departure',art:44,text:'An enormous rift opens at the end of the platform. There is enough time to make one last decision.',options:[['mercy','Guide the station to a safe orbit','The old conductor finally turns off the announcement.'],['cunning','Save the route in the Archive charts','The impossible railway becomes a harmless recurring passage.'],['bold','Ride the last train through the rift','Smudge boards at the other end. He demands a refund for a ticket he never purchased.']],crew:['bold','Let your specialist pilot through the rift','The whole station arrives safely, making the Archive’s first official spaceport.']}
 ],endings:{mercy:['Last Stop: Home','The conductor becomes a welcome new resident of the Archive.'],cunning:['The Impossible Timetable','The ghost railway is now on the map. Its departure times are complete nonsense.'],bold:['Ride Beyond the Stars','Your crew returns aboard a train that traveled farther than the universe permits.']}}
];
const journeyStyles=['mercy','cunning','bold'];
let guestJourney=null;
const storyOf=id=>journeys.find(x=>x.id===id);
function journeyCrew(story){return validDraft(S.team)?S.team.slice():story.loan.slice()}
function journeyOptions(story,index,crew){
 const scene=story.scenes[index],base=scene.options.map((x,i)=>({id:i,style:x[0],label:x[1],result:x[2]}));
 const hero=crew.find(i=>story.special.includes(i));if(hero!=null)base.push({id:3,style:scene.crew[0],label:scene.crew[1]+' · '+H[hero].name,result:scene.crew[2]});
 return base
}
function getJourney(){
 const s=fullAccess()?S.storyJourney:guestJourney,story=storyOf(s?.id);
 if(!story||!validDraft(s.crew)||!Array.isArray(s.choices)||s.choices.length>story.scenes.length)return null;
 if(!fullAccess()&&story.id!=='moon')return null;
 if(s.choices.some((n,i)=>!Number.isInteger(n)||!journeyOptions(story,i,s.crew).some(x=>x.id===n)))return null;
 return s
}
function storyRecords(){
 const log=S.storyLog&&typeof S.storyLog==='object'&&!Array.isArray(S.storyLog)?S.storyLog:{};
 return Object.fromEntries(journeys.filter(s=>Array.isArray(log[s.id])).map(s=>[s.id,[...new Set(log[s.id].filter(x=>journeyStyles.includes(x)))]]).filter(([,v])=>v.length))
}
function endingFor(s){
 const story=storyOf(s.id),counts=Object.fromEntries(journeyStyles.map(k=>[k,0]));let last='mercy';
 s.choices.forEach((n,i)=>{last=journeyOptions(story,i,s.crew).find(x=>x.id===n).style;counts[last]++});
 const max=Math.max(...Object.values(counts));return counts[last]===max?last:journeyStyles.find(x=>counts[x]===max)
}
function setJourney(s){if(fullAccess()){if(s)S.storyJourney=s;else delete S.storyJourney;save()}else guestJourney=s}
function beginJourney(id){
 const s=storyOf(id);if(!s)return;if(!fullAccess()&&s.id!=='moon')return unlock('The Moon Is Missing is the free expedition preview. Create a free account to explore every story and keep discoveries.');
 if(getJourney()&&getJourney().choices.length<storyOf(getJourney().id).scenes.length)return toast('Finish or leave your current expedition first.');
 setJourney({id:s.id,crew:journeyCrew(s),choices:[]});sound?.play('summon');track('expedition_start',{story:id});nav('stories')
}
function chooseJourney(n){
 const s=getJourney(),story=storyOf(s?.id);if(!s||s.choices.length>=story.scenes.length)return;
 const option=journeyOptions(story,s.choices.length,s.crew).find(x=>x.id===n);if(!option)return;
 const next={...s,choices:[...s.choices,n]};
 if(next.choices.length===story.scenes.length){
  const ending=endingFor(next);
  if(fullAccess()){
   const log=storyRecords(),old=log[story.id]||[];
   if(!old.length)S.ink+=50;
   log[story.id]=[...new Set([...old,ending])];S.storyLog=log
  }
  track('expedition_complete',{story:story.id,ending});sound?.play('rare')
 }else sound?.play('flip');
 setJourney(next);render()
}
function storyTease(){
 const logs=fullAccess()?storyRecords():{},n=Object.values(logs).reduce((sum,a)=>sum+a.length,0);
 return '<section class="storyTease"><div><div class="eyebrow">New · Interactive storytelling</div><h2>Rift Expeditions</h2><p>Send a crew into strange worlds. Your choices determine what survives the rift. No combat required.</p><small>'+(fullAccess()?n+' / 9 endings discovered':'Try the missing moon story for free')+'</small></div>'+go('Explore a rift','stories','primary')+'</section>'
}
function storyJourney(){
 const s=getJourney(),log=fullAccess()?storyRecords():{};
 if(!s)return title('Explore the strange worlds beyond the Archive','Rift Expeditions')+'<p>Three decisions, three possible endings. Certain heroes offer special solutions. Discover a story for the first time for 50 ink on a free account. Replay to uncover the other endings.</p><div class="storyGrid">'+journeys.map((j,i)=>'<article class="storyCard"><div class="storyCover"><img src="'+img(j.cover)+'" alt="'+esc(H[j.cover].name)+'"><div><div class="eyebrow">'+esc(j.world)+'</div><h2>'+esc(j.name)+'</h2></div></div><p>'+esc(j.intro)+'</p><div class="storyCrew">'+journeyCrew(j).map(i=>pic(i)).join('')+'</div><small>'+(fullAccess()?(log[j.id]?.length||0)+' / 3 endings discovered':i===0?'Free preview · no permanent reward':'Full account · free')+'</small>'+(!fullAccess()&&i>0?go('Unlock with free account','account'):button('Enter expedition','storyBegin',j.id,'primary'))+'</article>').join('')+'</div>'+go('Back to Archive','home','link');
 const j=storyOf(s.id),at=s.choices.length;
 const history=s.choices.map((n,i)=>journeyOptions(j,i,s.crew).find(x=>x.id===n));
 if(at===j.scenes.length){
  const outcome=j.endings[endingFor(s)];
  return title('Expedition complete',esc(outcome[0]))+'<section class="storyScene"><div class="storySceneArt"><img src="'+img(j.cover)+'" alt="'+esc(H[j.cover].name)+'"></div><div><div class="eyebrow">'+esc(j.name)+'</div><h2>'+esc(outcome[0])+'</h2><p>'+esc(outcome[1])+'</p><p>'+esc(history.at(-1)?.result||'')+'</p><p class="storyResult">'+(fullAccess()?'Discovery saved · '+(log[j.id]?.length||0)+' / 3 endings unlocked. First clear reward: 50 ink.':'Preview complete. Create a free account to save discoveries and unlock all stories.')+'</p>'+(!fullAccess()?go('Create a free account','account','primary'):'')+button('Explore another ending','storyExit','','primary')+'</div></section>'
 }
 const scene=j.scenes[at],previous=history.at(-1);
 return title(esc(j.name)+' · Decision '+(at+1)+' of '+j.scenes.length,esc(scene.title))+'<section class="storyScene"><div class="storySceneArt"><img src="'+img(scene.art)+'" alt="'+esc(H[scene.art].name)+'"><div class="storyCrew">'+s.crew.map(i=>pic(i)).join('')+'</div></div><div>'+(previous?'<p class="storyResult">'+esc(previous.result)+'</p>':'')+'<p>'+esc(scene.text)+'</p><div class="storyDecisions">'+journeyOptions(j,at,s.crew).map(x=>button('<b>'+esc(x.label)+'</b>'+(x.id===3?'<small>✦ Crew solution</small>':''),'storyChoose',x.id,x.id===3?'storySpecial':'')).join('')+'</div></div></section><div class="storyFooter">'+go('Return to Archive','home','link')+button('Leave expedition','storyLeave')+'</div>'
}
