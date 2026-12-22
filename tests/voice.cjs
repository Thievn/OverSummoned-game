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
  createBufferSource(){const src={buffer:null,loop:false,connect:no,playbackRate:{},start(t){this.started=t;sources.push(this)},stop(t){this.stopped=t??0}};return src}
  decodeAudioData(a){return {file:a,duration:['moonlit','voyager','storm'].includes(a)?100:32}}
  resume(){this.state='running';return Promise.resolve()}
  suspend(){this.state='suspended';return Promise.resolve()}
 }
 const sandbox=vm.createContext({AudioContext,Event:class{constructor(type){this.type=type}},fetch:async url=>{let id=url.split('/').pop().split('.')[0];fetched.push(id);return {ok:!blocked.includes(id),arrayBuffer:async()=>id}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>{storage[k]=v}},document:{hidden:false,addEventListener:(k,f)=>listeners[k]=f},addEventListener:(k,f)=>listeners[k]=f,dispatchEvent:e=>events.push(e.type),setTimeout:(f,delay)=>{timers.set(++count,{f,delay});return count},clearTimeout:id=>timers.delete(id)});
 vm.runInContext('window=this;'+code,sandbox);const api=sandbox.OSSound;
 return {api,sources,timers,events,storage,listeners,fetched,sandbox,ctx:()=>context,settle:()=>new Promise(r=>setImmediate(r)),current:()=>sources.filter(s=>s.started!==undefined&&s.buffer?.file!=='foley').at(-1)};
}
(async()=>{
 const t=setup({settings:{music:false}}),a=t.api;
 a.unlock();await t.settle();
 a.say('kevin','intro');await t.settle();
 assert.equal(t.sources.length,1);assert.equal(t.sources[0].buffer.file,'voices0');
 a.say('marco','intro');await t.settle();assert.equal(t.sources.length,1);
 a.config({voices:false});assert.equal(t.sources[0].stopped,0);
 t.ctx().currentTime=8;a.say('kevin','specialA');await t.settle();assert.equal(t.sources.length,1);
 a.config({voices:true,banter:false});a.say(null,null,'smudge.13.overflow');await t.settle();assert.equal(t.sources.length,1);
 a.say('kevin','win');a.stopSpeech();await t.settle();assert.equal(t.sources.length,1);
 a.play('seal');await t.settle();assert.equal(t.sources.at(-1).buffer.file,'events0');
 const u=setup({settings:{music:false},blocked:['events0']});u.api.unlock();await u.settle();u.api.play('seal');await u.settle();assert.equal(u.sources.at(-1).buffer.file,'seals');
 assert(!code.includes('smudge.01.legendary'));
 console.log('PASS voice controls, overlap prevention, navigation cancellation, downloaded effects and offline fallback');
})()
