'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.resolve(__dirname,'../v2/sound.js'),code=fs.readFileSync(file,'utf8');
function setup({blocked=[],settings={}}={}){
 const sources=[],timers=new Map(),listeners={},events=[],storage={os_sound:JSON.stringify(settings)},fetched=[],no=()=>{};
 let count=0,context;
 class AudioContext{
  constructor(){this.currentTime=0;this.state='running';context=this}
  createDynamicsCompressor(){return {threshold:{},ratio:{},connect:no}}
  createGain(){return {gain:{value:1,setTargetAtTime:no,cancelScheduledValues:no,setValueAtTime:no,linearRampToValueAtTime:no,exponentialRampToValueAtTime:no},connect:no}}
  createBufferSource(){const src={buffer:null,loop:false,connect:no,playbackRate:{},start(t){this.started=t;sources.push(this)},stop(t){this.stopped=t}};return src}
  decodeAudioData(a){return {file:a,duration:['moonlit','voyager','storm'].includes(a)?100:32}}
  resume(){this.state='running';return Promise.resolve()}
  suspend(){this.state='suspended';return Promise.resolve()}
 }
 const sandbox=vm.createContext({AudioContext,Event:class{constructor(type){this.type=type}},fetch:async url=>{let id=url.split('/').pop().split('.')[0];fetched.push(id);return {ok:!blocked.includes(id),arrayBuffer:async()=>id}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>{storage[k]=v}},document:{hidden:false,addEventListener:(k,f)=>listeners[k]=f},addEventListener:(k,f)=>listeners[k]=f,dispatchEvent:e=>events.push(e.type),setTimeout:(f,delay)=>{timers.set(++count,{f,delay});return count},clearTimeout:id=>timers.delete(id)});
 vm.runInContext('window=this;'+code,sandbox);const api=sandbox.OSSound;
 return {api,sources,timers,events,storage,listeners,fetched,sandbox,ctx:()=>context,settle:()=>new Promise(r=>setImmediate(r)),current:()=>sources.filter(s=>s.started!==undefined&&s.buffer?.file!=='foley').at(-1)};
}
(async()=>{
 let t=setup();let a=t.api;
 a.music('home');assert.equal(a.current(),null);a.unlock();await t.settle();assert.equal(a.current(),'home');
 const first=t.current();assert.equal(first.loop,false);assert.equal(t.timers.size,1);
 // Audio-clock crossfade starts near end, not after a permanent loop.
 const oldTimer=[...t.timers.values()][0];t.ctx().currentTime=31;oldTimer.f();await t.settle();assert.equal(a.current(),'moonlit');assert(first.stopped>31);assert.equal(t.current().loop,false);
 const second=a.current();assert([...t.timers.values()].some(x=>x.delay>=98000));first.onended();await t.settle();assert.equal(a.current(),second);
 a.music('home');await t.settle();assert.equal(a.current(),second);
 a.config({mvol:.5});await t.settle();assert.equal(a.current(),second);
 a.music('rift');await t.settle();assert.equal(a.current(),'rift');
 a.music('boss');await t.settle();assert.equal(a.current(),'boss'); // boss fights get their own mood
 a.next();await t.settle();assert.equal(a.current(),'storm');assert.equal(t.current().loop,false);
 a.choose('home');await t.settle();assert.equal(a.current(),'home');
 a.choose('home');await t.settle();assert.equal(a.current(),null);assert.equal(a.config().music,false);
 a.music('rift');await t.settle();assert.equal(a.current(),null);
 a.choose('rift');await t.settle();assert.equal(a.current(),'rift');assert.equal(a.config().music,true);
 a.config({music:false});assert.equal(JSON.parse(t.storage.os_sound).music,false);
 a.config({music:true});await t.settle();assert.equal(a.current(),'rift');
 // Background audio pauses and the transition clock is preserved.
 t.sandbox.document.hidden=true;t.listeners.visibilitychange();await t.settle();assert.equal(t.ctx().state,'suspended');assert.equal(t.timers.size,0);
 t.sandbox.document.hidden=false;t.listeners.visibilitychange();await t.settle();assert.equal(t.ctx().state,'running');assert(t.timers.size>0);
 // With no gesture and mute preferences, no music starts.
 t=setup({settings:{music:false}});a=t.api;a.music('home');a.unlock();await t.settle();assert.equal(a.current(),null);
 // Decode failure must fall back to the next available recording, without looping errors.
 t=setup({blocked:['home']});a=t.api;a.music('home');a.unlock();await t.settle();assert(a.current()&&a.current()!=='home');
 // All unavailable tracks: no recursive runaway.
 t=setup({blocked:['home','vault','moonlit','voyager','storm','rift','boss',...["score415", "score416", "score417", "score418", "score419", "score420", "score421", "score422"]]});a=t.api;a.music('home');a.unlock();await t.settle();assert.equal(a.current(),null);assert(t.fetched.length<10);
 for(const id of ['moonlit','voyager','storm'])assert(fs.existsSync(path.resolve(__dirname,'../v2/'+id+'.mp3')));
 console.log('PASS: gesture, contextual rotation, crossfade, no track restart, manual skip & mute, stored preferences, background resume, offline fallback and bounded retries.')
})().catch(e=>{console.error(e);process.exitCode=1});
