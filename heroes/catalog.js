'use strict';
(() => {
// Suppress native image/link menus on the game surface, without blocking copy or edit controls.
const canSelect=target=>target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),.copyable,#shared');
document.addEventListener('contextmenu',e=>{if(!canSelect(e.target))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(!canSelect(e.target))e.preventDefault()});

 const el=id=>document.getElementById(id);
 const query=el('query');
 if(query){
  const filters=document.querySelectorAll('[data-filter]');
  const entries=Array.from(document.querySelectorAll('.entryCard'),a=>({
   a,text:[a.getAttribute('aria-label'),a.dataset.trait,a.dataset.set].join(' ').toLowerCase()
  }));
  let set='all';
  function update(){
   let n=0;
   const terms=query.value.toLowerCase().trim().split(/\s+/);
   for(const {a,text} of entries){
    a.hidden=(set!=='all'&&a.dataset.set!==set)||!terms.every(word=>text.includes(word));
    if(!a.hidden)n++;
   }
   for(const f of filters)f.setAttribute('aria-pressed',String(f.dataset.filter===set));
   el('count').textContent=n+' '+(n===1?'hero':'heroes');
   el('empty').hidden=n>0;
  }
  for(const f of filters)f.onclick=()=>{set=f.dataset.filter;update()};
  el('reset').onclick=()=>{query.value='';set='all';update();query.focus()};
  query.addEventListener('input',update);
  document.querySelector('.tools').hidden=false;
  update();
  return;
 }
 const url=document.querySelector('link[rel=canonical]').href;
 const result=el('shared');
 async function copy(){
  try{await navigator.clipboard.writeText(url);result.textContent='Link copied.'}
  catch{result.textContent=url}
 }
 el('copy').hidden=false;
 el('copy').onclick=copy;
 if(navigator.share){
  el('send').hidden=false;
  el('send').onclick=async()=>{
   try{await navigator.share({title:document.title,url})}
   catch(e){if(e.name!=='AbortError')await copy()}
  };
 }
})();
