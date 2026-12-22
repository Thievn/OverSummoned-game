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
 const t=setup({settings:{music:false}}), a=t.api;
 a.unlock();await t.settle();
 const names=["seal","overflow","kevin","nyx","crab","mouth","angel","legend","epic","tag","ready","ko","page","relic","boss","defeat"];
 for(const key of names)a.play(key,{raw:true});
 await t.settle();
 assert.equal(t.sources.filter(s=>s.buffer.file==='seals').length,16);
 assert.equal(t.fetched.filter(s=>s==='seals').length,1);
 assert.equal(a.signature({id:'nyx-belladonna'}),'nyx');
 a.config({sfx:false});t.ctx().currentTime=4;a.play('seal');await t.settle();assert.equal(t.sources.length,16);
 console.log('PASS 16 effects, signature, cache, mute');
})()
