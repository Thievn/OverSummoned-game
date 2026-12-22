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
 ,{id:'post',name:'The Dead Letter Office',world:'The Archive after midnight',cover:2,loan:[2,17,37],special:[17,37,52],
 intro:'Marco has a delivery for the last person alive. Someone in the mailroom just signed for it.',
 scenes:[
 {title:'Return to sender',art:2,text:'A small hand slips a tip under the mailroom door. The coin bears your face, dated 600 years from now.',options:[['mercy','Slide the coin back','A voice asks if you can stay a while.'],['cunning','Take a rubbing of the coin','Your portrait winks and points to a hidden latch.'],['bold','Pay the door its own toll','The frame coughs up the key.']],crew:['cunning','Read the postmark backwards','The address is a time, not a place.']},
 {title:'A city in an envelope',art:37,text:'Behind the door, a child folds a paper city. A tiny streetlight flickers each time she breathes.',options:[['mercy','Help her fold a hospital','A tiny ambulance sounds its horn.'],['cunning','Check the street names','Every road leads to your house.'],['bold','Unfold the horizon','A paper sun rolls onto the floor.']],crew:['mercy','Make room for one more house','A new family lights the windows.']},
 {title:'Postage due',art:52,text:'The child is the last person in her world. She asks you to mail it somewhere safe.',options:[['mercy','Offer a shelf in the Archive','She asks for a window seat.'],['cunning','Address it to yesterday','The city gets a second chance.'],['bold','Stamp the whole sky','The ceiling tears open along the perforations.']],crew:['bold','Deliver it by hand','A million tiny hands reach back.']}
 ],endings:{mercy:['The Smallest Neighbors','Smudge reads them the weather every morning through a magnifying glass.'],cunning:['No Such Address','You find a thank-you note in your childhood handwriting.'],bold:['A Paper Constellation','A new city lights up the night sky. Marco has to deliver there on Tuesdays.']}}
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
 return '<section class="storyTease"><div><div class="eyebrow">New · Interactive storytelling</div><h2>Rift Expeditions</h2><p>Send a crew into strange worlds. Your choices determine what survives the rift. No combat required.</p><small>'+(fullAccess()?n+' / '+(journeys.length*3)+' endings discovered':'Try the missing moon story for free')+'</small></div>'+go('Explore a rift','stories','primary')+'</section>'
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

// Smudge's Daily Disaster: seven self-contained illustrated absurdities.
// All choices are legitimate solutions; one small member reward per UTC date.
const disasters=[
 {id:'printer',hero:23,title:'The printer has become a god',brief:'The Archive printer has achieved immortality. It demands one hundred offerings of toner and refuses to print Smudge’s grocery list.',choices:[
  [23,'Audit its divine expense report','Doug discovers that immortality is not on the approved budget. The printer agrees to become a regular employee.'],
  [24,'Install a firmware exorcism','B33-P resets the printer to factory settings. It now worships paperclips instead.'],
  [48,'Challenge its divine authority','Malakai wins the theological debate. The printer issues him a receipt for one miracle.']]},
 {id:'crab',hero:42,title:'The royal crab has declared Tuesday illegal',brief:'Sir Crabbington has outlawed the concept of Tuesday after losing a chess match to a calendar.',choices:[
  [52,'Negotiate with the timeline','Professor Timewell creates a tiny honorary Tuesday just for the crab. The rest of the week survives.'],
  [17,'Investigate the calendar','Hootsworth discovers the losing move was illegal. The calendar apologizes and retires from competitive chess.'],
  [39,'Turn Tuesday into a holiday','Pip throws an interdimensional parade. Crabbington approves a new national holiday, Claw Day.']]},
 {id:'ghost',hero:47,title:'The elevator is haunted by a password',brief:'Every elevator button asks for a cryptic password. A spectral receptionist swears the ground floor never existed.',choices:[
  [13,'Debug the elevator','Pixel Pam fixes a typo in reality. The elevator now only asks whether passengers are enjoying their day.'],
  [47,'Ask the ghost to clock out','The 404 Saint negotiates paid time off for the receptionist. The elevator quietly returns to work.'],
  [1,'Ignore every instruction','Cleocatra sits on the control panel. The elevator surrenders all passwords and opens the doors.']]},
 {id:'dragon',hero:34,title:'The ice dragon orders a hot latte',brief:'A frozen rift has turned the Archive café into an ice sculpture. Rimehorn insists the latte was only mildly warm.',choices:[
  [34,'Let Rimehorn chill out','The dragon builds a magnificent ice café outside. Smudge names the signature drink the Absolute Zero.'],
  [16,'Dig up an ancient recipe','Tutankhamoose provides a recipe for eternal hot chocolate. The café becomes the most popular stall in the Archive.'],
  [30,'Deliver it at impossible speed','Roxy Redline arrives before the drink can cool. Rimehorn finally gives the café five stars.']]},
 {id:'mirror',hero:40,title:'The mirror has a better social life',brief:'Smudge catches his reflection sneaking out to a midnight party. Worse, the reflection has been invited to three more parties than he has.',choices:[
  [40,'Get an invitation from Nyx','Nyx opens a velvet portal to the party. Both Smudges arrive, and nobody can agree who invited whom.'],
  [22,'Make a deal with the reflection','Selene persuades the reflection to share its guest list. Smudge is horrified to find the printer on it.'],
  [37,'Fold the mirror sideways','Fold collapses the reflection into a tiny party hat. It still gets more invitations than Smudge.']]},
 {id:'delivery',hero:19,title:'A package arrives from tomorrow',brief:'A parcel is addressed to Smudge, marked urgent yesterday. Something inside keeps asking for a signature in a language that does not exist yet.',choices:[
  [19,'Return to sender at lightspeed','Stella Comet finds tomorrow’s delivery depot. Smudge receives a refund in a currency not yet invented.'],
  [12,'Ask Zorp to translate','Zorp explains the box contains tomorrow’s lunch. Unfortunately, it is still alive and demands a menu.'],
  [46,'Open it under captain’s orders','Asha Vane opens the parcel with naval precision. It contains a miniature ocean and an apology from next week.']]},
 {id:'moon',hero:43,title:'Something ate the moon’s receipt',brief:'The Ninth Mouth has swallowed a valuable cosmic receipt. Smudge must retrieve proof of purchase before the stars can be returned.',choices:[
  [43,'Ask the Ninth Mouth politely','The void returns the receipt, along with a missing sock and three centuries of paperwork.'],
  [6,'Invent a receipt detector','Dr. Quackenstein’s device detects the receipt inside the space between two atoms. It also detects lunch.'],
  [7,'Use a completely ordinary explanation','Florida Man claims he has seen worse. The void becomes so confused that it returns everything.']]}
];
let guestDisaster=null;
function disasterFor(date=day()){
 const n=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
 return disasters[((n%disasters.length)+disasters.length)%disasters.length]
}
function disasterResult(){
 const d=fullAccess()?S.disaster:guestDisaster, today=disasterFor();
 return d?.day===day()&&d.id===today.id&&Number.isInteger(d.choice)&&today.choices[d.choice]?d:null
}
function chooseDisaster(choice,caseId=disasterFor().id,date=day()){
 const d=disasterFor();if(caseId!==d.id||date!==day()){render();return toast("A new daily case has arrived.")}if(!Number.isInteger(choice)||!d.choices[choice]||disasterResult())return;
 const outcome={day:day(),id:d.id,choice};
 // Keep the earlier completion watermark in the event of a rolled-back clock.
 if(fullAccess()){
  if(typeof S.disaster?.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(S.disaster.day)&&S.disaster.day>=outcome.day)return toast('Today’s reward is already recorded.');
  S.disaster=outcome;S.ink+=25;save()
 }else guestDisaster=outcome;
 sound?.play('rare');track('disaster_complete',{disaster:d.id,choice,member:fullAccess()});render()
}
function disasterTease(){
 const d=disasterFor();
 return '<section class="storyTease disasterTease"><div><div class="eyebrow">Daily · 30-second mystery</div><h2>Smudge’s Daily Disaster</h2><p>'+esc(d.title)+'. Pick a hero to fix it, then see what happens.</p><small>'+(disasterResult()?'Today’s case solved':fullAccess()?'25 ink for any solution · New case at 00:00 UTC':'Free preview · Account rewards')+'</small></div>'+go(disasterResult()?'Read outcome':'Investigate','disaster','primary')+'</section>'
}
function disasterScene(){
 const d=disasterFor(),result=disasterResult(),solved=result&&d.choices[result.choice];
 return title('Daily mystery · '+day()+' UTC','Smudge’s Daily Disaster')+'<section class="storyScene disasterScene"><div class="storySceneArt"><img src="'+img(solved?solved[0]:d.hero)+'" alt="'+esc(H[solved?solved[0]:d.hero].name)+'"></div><div><div class="eyebrow">'+(solved?'Case closed':'An entirely avoidable emergency')+'</div><h2>'+esc(d.title)+'</h2><p>'+esc(d.brief)+'</p>'+(solved?'<p class="storyResult">'+esc(solved[2])+'</p><p>'+(fullAccess()?'✦ 25 ink earned · Your decision is saved. New case at 00:00 UTC.':'Guest preview complete. A free account keeps daily rewards and progress.')+'</p><div class="unlockActions">'+(!fullAccess()?go('Create free account','account','primary'):'')+button('Share today’s disaster','disasterShare')+'</div>':'<p>Who should handle this? Every solution has its own ending.</p><div class="disasterChoices">'+d.choices.map(([i,label],n)=>button(pic(i)+'<span><b>'+esc(H[i].name)+'</b><small>'+esc(label)+'</small></span>','disasterChoose',d.id+':'+day()+':'+n)).join('')+'</div><small>'+(fullAccess()?'Any solution earns 25 ink once per day.':'Try with loaner heroes. No permanent reward for guests.')+'</small>')+'</div></section>'+go('Back to Archive','home','link')
}
