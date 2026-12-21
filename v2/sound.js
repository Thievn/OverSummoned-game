/* Rift Radio. Decode on demand and keep sound preferences across upgrades. */
(function(){
 const bank=
{"hit": [0.0, 0.599], "guard": [0.699, 0.999], "summon": [1.798, 1.759], "rare": [3.657, 1.359], "stamp": [5.116, 0.599], "flip": [5.815, 0.479], "raid_ram": [6.394, 0.999], "raid_roar": [7.493, 1.679], "raid_claw": [9.272, 0.999], "splash": [10.371, 0.999], "win": [11.47, 2.559], "coin": [14.129, 0.799]} ;
 const cues={click:[780,1040],tab:[520,780,1040],back:[680,450],confirm:[660,988],haul:[520,780,1040,1318],lock:[220,160],dig:[100,65],levelup:[440,660,880,1108,1320],toast:[740,988],deny:[230,174],raid_rise:[220,330,494,659,988],raid_ko:[196,147,98,65],raid_volley:[990,740,494],raid_bossdie:[165,98,82,55],defeat:[330,294,247,196],ready:[660,988,1320]};
 const layers={crate:['coin',.8],raid_ko:['hit',.64],raid_rise:['summon',1.36],raid_volley:['raid_claw',1.48],raid_bossdie:['raid_roar',.64],haul:['coin',1.14],levelup:['rare',1.18],defeat:['splash',.76]};
 const names={home:'The Great Misprint',vault:'Midnight Market',rift:'Break the Rift',boss:'Crown of Ash'};
 const options={sfx:true,music:true,vol:.8,mvol:.35};
 try{Object.assign(options,JSON.parse(localStorage.getItem('os_sound')))}catch{}
 let ctx,fx,mix,playing,want=null;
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
  if(options.sfx)load('foley');
  // A radio tap explicitly chooses its own track in the click handler.
  if(!playing&&want&&options.music&&!event?.target?.closest?.('[data-op="radio"]'))music(want);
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
  if(cues[key])notes(cues[key],rate,gain,cues[key].length>3);
  let [file,speed]=layers[key]||[key,1];if(!bank[file])return;
  if(['summon','raid_ram','win','defeat','raid_roar'].includes(key)){
   mix.gain.cancelScheduledValues(time);mix.gain.setTargetAtTime(options.mvol*.46,time,.035);mix.gain.setTargetAtTime(options.mvol,time+.42,.26)
  }
  load('foley').then(buf=>{
   if(!buf||!options.sfx||document.hidden||ctx.currentTime-time>.65)return;
   let [at,length]=bank[file],src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buf;
   const pitch=rate*speed*(['hit','stamp','flip','raid_claw'].includes(file)?.94+Math.random()*.12:1);
   src.playbackRate.value=pitch;const now=ctx.currentTime;
   g.gain.value=(layers[key]?.4:file==='win'?.78:.63)*gain;
   g.gain.setValueAtTime(g.gain.value,now+Math.max(0,length/pitch-.045));g.gain.linearRampToValueAtTime(0,now+length/pitch);
   src.connect(g);g.connect(fx);src.start(now,at,length)
  })
 }
 function music(track){
  if(Array.isArray(track))track=track[0];
  if(track&&!names[track])track=/^b_|raid/.test(track)?'boss':/^d_|battle/.test(track)?'rift':'vault';
  want=track;if(!ctx)return;
  if(!options.music)track=null;
  if(playing?.track===track)return;
  const t=ctx.currentTime;
  if(playing?.src){
   const {src,g}=playing;
   g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.14);src.stop(t+.78)
  }
  playing=null;
  if(!track)return;
  const token=playing={track};
  load(track).then(buf=>{
   if(playing!==token)return;
   if(!buf){playing=null;window.dispatchEvent(new Event('os-track'));return}
   const src=token.src=ctx.createBufferSource(),g=token.g=ctx.createGain();
   src.buffer=buf;src.loop=true;g.gain.value=0;g.gain.linearRampToValueAtTime(1,ctx.currentTime+.42);
   src.connect(g);g.connect(mix);src.start();window.dispatchEvent(new Event('os-track'))
  })
 }
 function config(patch){
  if(patch){
   Object.assign(options,patch);
   try{localStorage.setItem('os_sound',JSON.stringify(options))}catch{}
   if(ctx){
    fx.gain.setTargetAtTime(options.sfx?options.vol:0,ctx.currentTime,.01);
    mix.gain.cancelScheduledValues(ctx.currentTime);mix.gain.setTargetAtTime(options.mvol,ctx.currentTime,.02);
    music(want)
   }
  }
  return {...options}
 }
 for(let type of ['pointerdown','keydown','touchend','click'])addEventListener(type,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})});
 addEventListener('click',e=>{
  const b=e.target.closest('button,a,[data-snd]');if(!b||b.disabled)return;
  let op=b.dataset.op;if(['gift','pull','starter','pack','inspect','flip','collect','move','audio','radio'].includes(op))return;
  play(b.dataset.snd||({go:'tab',close:'back',start:'raid_rise',filter:'tab',swap:'confirm',lead:'confirm',wear:'levelup'}[op]||'click'))
 },true);
 const api={play,music,config,unlock,names,current:()=>playing?.track||null};
 window.OSSound=api;(typeof OS!=='undefined'?OS:(window.OS=window.OS||{})).Sound=api;
})();
