/* Rift Radio. Decode on demand and keep sound preferences across upgrades. */
(function(){
 const bank=
{"hit": [0.0, 0.599], "guard": [0.699, 0.999], "summon": [1.798, 1.759], "rare": [3.657, 1.359], "stamp": [5.116, 0.599], "flip": [5.815, 0.479], "raid_ram": [6.394, 0.999], "raid_roar": [7.493, 1.679], "raid_claw": [9.272, 0.999], "splash": [10.371, 0.999], "win": [11.47, 2.559], "coin": [14.129, 0.799]} ;
 const seals={"seal": [0.0, 0.67], "overflow": [0.77, 1.5], "kevin": [2.37, 1], "nyx": [3.47, 1.55], "crab": [5.12, 1.6], "mouth": [6.82, 1.6], "angel": [8.52, 1.5], "legend": [10.12, 1.55], "epic": [11.77, 1.1], "tag": [12.97, 0.65], "ready": [13.72, 0.85], "ko": [14.67, 0.95], "page": [15.72, 0.5], "relic": [16.32, 1.35], "boss": [17.77, 1.9], "defeat": [19.77, 1.5]};
 const cues={click:[780,1040],tab:[520,780,1040],back:[680,450],confirm:[660,988],haul:[520,780,1040,1318],lock:[220,160],dig:[100,65],levelup:[440,660,880,1108,1320],toast:[740,988],deny:[230,174],raid_rise:[220,330,494,659,988],raid_ko:[196,147,98,65],raid_volley:[990,740,494],raid_bossdie:[165,98,82,55],defeat:[330,294,247,196],ready:[660,988,1320]};
 const layers={crate:['coin',.8],raid_ko:['hit',.64],raid_rise:['summon',1.36],raid_volley:['raid_claw',1.48],raid_bossdie:['raid_roar',.64],haul:['coin',1.14],levelup:['rare',1.18],defeat:['splash',.76]};
 const names={home:'The Great Misprint',vault:'Midnight Market',rift:'Break the Rift',boss:'Crown of Ash',moonlit:'Moonlit Archive',voyager:'The Voyager’s Map',storm:'Storm of Worlds'};
 const playlists={home:['home','moonlit','voyager','vault'],vault:['vault','voyager','moonlit','home'],rift:['rift','storm','boss'],boss:['boss','storm','rift']};
 const options={sfx:true,music:true,vol:.8,mvol:.35};
 try{Object.assign(options,JSON.parse(localStorage.getItem('os_sound')))}catch{}
 let ctx,fx,mix,playing,pending,want='home',selected=null;
 const cache={},last={};
 function load(file){
  return cache[file]??=fetch('/v2/'+file+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(a=>ctx.decodeAudioData(a)).catch(()=>{delete cache[file];return null})
 }
 function unlock(event){
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   ctx=new AC();
   let compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-6;compressor.ratio.value=6;compressor.connect(ctx.destination);
   fx=ctx.createGain();fx.gain.value=options.sfx?options.vol:0;fx.connect(compressor);
   mix=ctx.createGain();mix.gain.value=options.mvol;mix.connect(compressor);
  }
  if(ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{});
  if(options.sfx){load('foley');load('seals')}
  // A radio tap explicitly chooses its own track in the click handler.
  if(!playing&&!pending&&options.music&&!event?.target?.closest?.('[data-op="radio"],[data-op="radioNext"]'))startTrack(selected||playlists[want][0]);
 }
 function notes(seq,rate,gain,slow){
  seq.forEach((pitch,i)=>{
   let start=ctx.currentTime+i*(slow?.105:.034),o=ctx.createOscillator(),g=ctx.createGain();
   o.type=i%2?'sine':'triangle';o.frequency.value=pitch*rate;
   g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(.105*gain,start+.006);g.gain.exponentialRampToValueAtTime(.0001,start+(slow?.6:.16));
   o.connect(g);g.connect(fx);o.start(start);o.stop(start+.65)
  })
 }
 function play(key,opt={}){
  if(!ctx||!options.sfx||document.hidden)return;
  let time=ctx.currentTime;if(time-(last[key]??-1)<(bank[key]?.12:.04))return;last[key]=time;
  const gain=opt.vol??1,rate=opt.rate||1;
  if(!seals[key]&&cues[key])notes(cues[key],rate,gain,cues[key].length>3);
  const special=seals[key];
  let [file,speed]=(!special&&layers[key])||[key,1];if(!special&&!bank[file])return;
  if(['summon','raid_ram','win','defeat','raid_roar'].includes(key)){
   mix.gain.cancelScheduledValues(time);mix.gain.setTargetAtTime(options.mvol*.46,time,.035);mix.gain.setTargetAtTime(options.mvol,time+.42,.26)
  }
  load(special?'seals':'foley').then(buf=>{
   if(!buf||!options.sfx||document.hidden||ctx.currentTime-time>.65)return;
   let [at,length]=special||bank[file],src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buf;
   const pitch=rate*speed*(['hit','stamp','flip','raid_claw'].includes(file)?.94+Math.random()*.12:1);
   src.playbackRate.value=pitch;const now=ctx.currentTime;
   g.gain.value=(special?.56:layers[key]?.4:file==='win'?.78:.63)*gain;
   g.gain.setValueAtTime(g.gain.value,now+Math.max(0,length/pitch-.045));g.gain.linearRampToValueAtTime(0,now+length/pitch);
   src.connect(g);g.connect(fx);src.start(now,at,length)
  })
 }
 // Play each recording once, and rotate by game context rather than looping.
 const fade=1.25;
 const broadcast=()=>window.dispatchEvent(new Event('os-track'));
 function nextTrack(from,excluded=new Set()){
  const pool=playlists[want],at=pool.indexOf(from);
  return Array.from({length:pool.length},(_,i)=>pool[(at+1+i)%pool.length]).find(id=>id!==from&&!excluded.has(id))||
   pool.find(id=>!excluded.has(id));
 }
 function retire(token){
  if(!token)return;
  clearTimeout(token.timer);
  if(token.ended)return;
  const t=ctx.currentTime;
  try{token.g.gain.cancelScheduledValues(t);token.g.gain.setTargetAtTime(0,t,.22);token.src.stop(t+fade)}catch{}
 }
 function planNext(token){
  clearTimeout(token.timer);
  if(playing!==token||pending||!options.music)return;
  const wait=Math.max(0,token.endAt-ctx.currentTime-fade);
  token.timer=setTimeout(()=>{
   if(playing!==token||pending||!options.music)return;
   // Audio time pauses in the background; don't change the song on a wall-clock timer.
   if(document.hidden||ctx.state!=='running')return;
   if(token.endAt-ctx.currentTime>fade+.15)return planNext(token);
   startTrack(nextTrack(token.track)||token.track);
  },wait*1000);
 }
 function trimCache(keep){
  for(const id of Object.keys(cache))if(id!=='foley'&&id!=='seals'&&!keep.includes(id))delete cache[id];
 }
 function startTrack(id,tried=new Set()){
  if(!ctx||!options.music||!names[id])return;
  if(pending?.track===id)return;
  const request=pending={track:id};
  load(id).then(buf=>{
   if(pending!==request||!options.music)return;
   pending=null;
   if(!buf){
    tried.add(id);
    const alternative=nextTrack(id,new Set([...tried,playing?.track]));
    // Offline PWA may only have the original soundtrack cached.
    if(alternative&&alternative!==playing?.track)return startTrack(alternative,tried);
    if(playing?.ended)playing=null;
    broadcast();return
   }
   const old=playing,src=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime;
   const duration=Number.isFinite(buf.duration)&&buf.duration>0?buf.duration:32;
   const token=playing={track:id,src,g,endAt:t+duration,ended:false,timer:null};
   src.buffer=buf;src.loop=false;g.gain.value=0;g.gain.linearRampToValueAtTime(1,t+Math.min(fade,duration/3));
   src.connect(g);g.connect(mix);
   src.onended=()=>{
    token.ended=true;clearTimeout(token.timer);
    if(playing!==token)return;
    playing=null;
    if(!pending&&options.music)startTrack(nextTrack(token.track)||token.track);
    broadcast()
   };
   src.start(t);retire(old);
   const upcoming=nextTrack(id);
   trimCache([id,upcoming]);
   if(upcoming&&upcoming!==id)load(upcoming); // warm the next decoded buffer without downloading the whole radio.
   planNext(token);broadcast()
  })
 }
 function music(track){
  if(Array.isArray(track))track=track[0];
  if(!playlists[track])track=/^b_|raid/.test(track||'')?'boss':/^d_|battle/.test(track||'')?'rift':'vault';
  const changed=want!==track;want=track;
  if(changed)selected=null;
  if(changed&&track==='boss')play('boss');
  if(!ctx||!options.music)return;
  // Same screen family or a shared recording: don't restart playback.
  if(!changed&&(playing||pending))return;
  if(playing&&!playing.ended&&playlists[want].includes(playing.track)&&(want!=='boss'||['boss','storm'].includes(playing.track))){
   pending=null;planNext(playing);return
  }
  startTrack(selected||playlists[want][0])
 }
 function choose(id){
  if(!names[id])return;
  if(options.music&&playing?.track===id){config({music:false});return}
  selected=id;
  if(!options.music)config({music:true});
  else startTrack(id)
 }
 function next(){
  const id=nextTrack(pending?.track||playing?.track||selected);
  if(!id)return;
  selected=id;
  if(!options.music)config({music:true});
  else startTrack(id)
 }
 function config(patch){
  if(patch){
   const wasMusic=options.music;
   Object.assign(options,patch);
   try{localStorage.setItem('os_sound',JSON.stringify(options))}catch{}
   if(ctx){
    fx.gain.setTargetAtTime(options.sfx?options.vol:0,ctx.currentTime,.01);
    mix.gain.cancelScheduledValues(ctx.currentTime);mix.gain.setTargetAtTime(options.mvol,ctx.currentTime,.02);
    if(wasMusic&&!options.music){pending=null;retire(playing);playing=null;broadcast()}
    else if(!wasMusic&&options.music&&!playing&&!pending)startTrack(selected||playlists[want][0])
   }
  }
  return {...options}
 }
 for(let type of ['pointerdown','keydown','touchend','click'])addEventListener(type,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){clearTimeout(playing?.timer);ctx.suspend().catch(()=>{})}else ctx.resume().then(()=>{if(playing)planNext(playing);else if(!pending&&options.music)startTrack(selected||playlists[want][0])}).catch(()=>{})});
 addEventListener('click',e=>{
  const b=e.target.closest('button,a,[data-snd]');if(!b||b.disabled)return;
  let op=b.dataset.op;if(['gift','pull','starter','pack','inspect','flip','collect','move','audio','radio','radioNext'].includes(op))return;
  play(b.dataset.snd||({go:'tab',close:'back',start:'raid_rise',filter:'tab',swap:'confirm',lead:'confirm',wear:'levelup'}[op]||'click'))
 },true);
 function signature(hero){
  return ({kevin:'kevin','nyx-belladonna':'nyx','sir-crabbington':'crab','ninth-mouth':'mouth','archangel-malakai':'angel'})[hero?.id]
 }
 const api={signature,play,music,choose,next,config,unlock,names,current:()=>playing?.track||null};
 window.OSSound=api;(typeof OS!=='undefined'?OS:(window.OS=window.OS||{})).Sound=api;
})();
