const VERSION='os-archive-2-24';
const shell=['/','/play','/login','/site.webmanifest','/v2/gates.webp','/v2/rift.webp','/v2/archive.webp','/v2/arena.webp','/v2/site.css','/v2/cards.css','/v2/otter192.png','/v2/otter512.png',...['public','sound','cards','game','battle','stories','features','command','visit','keeper'].map(x=>'/v2/'+x+'.js')];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 let c=await caches.open(VERSION);await c.addAll(shell);
 await Promise.allSettled([...Array.from({length:4},(_,i)=>'/v2/field'+i+'.webp'),...Array.from({length:57},(_,i)=>'/v2/h'+i+'.webp'),...Array.from({length:15},(_,i)=>'/v2/actors'+i+'.webp'),...['home','vault','rift','boss','foley','seals'].map(x=>'/v2/'+x+'.mp3')].map(x=>c.add(x)));await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==VERSION&&/^os[-_]|^oversummoned/i.test(k))await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{
 let r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||(!shell.includes(u.pathname)&&!u.pathname.startsWith('/v2/')))return;
 e.respondWith((async()=>{
  let c,cached;
  try{c=await caches.open(VERSION);cached=await c.match(u.pathname)}catch{}
  if(cached&&/\.(webp|png|mp3)$/.test(u.pathname))return cached;
  let fresh;
  try{fresh=await fetch(r)}catch{return cached||Response.error()}
  if(cached&&fresh.status>=500)return cached;
  // Quota or storage restrictions must never discard a successful network load.
  if(c&&fresh.status===200&&!u.search){
   try{await c.put(r,fresh.clone())}catch{}
  }
  return fresh
 })())
})