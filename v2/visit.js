// Restore the original page-view counter for the new game. No GPS, IP, query
// string, email, invitation token, or player identifier is sent by this counter.
function archiveVisit(){
 if(!['oversummoned.com','www.oversummoned.com'].includes(location.hostname)||!['/','/play','/login'].includes(location.pathname)||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!navigator.onLine)return;
 let sid;try{sid=localStorage.getItem('os_sid');if(!sid){sid=crypto.randomUUID();localStorage.setItem('os_sid',sid)}}catch{return}
 let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:'';if(ref===location.hostname||['oversummoned.com','www.oversummoned.com'].includes(ref))ref=''}catch{}
 const send=g=>fetch(endpoint+'/rest/v1/rpc/os2_track_geo',{method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},body:JSON.stringify({p_path:location.pathname,p_ref:ref.slice(0,120),p_sid:sid.slice(0,40),p_country:g.country||null,p_region:g.region||null,p_city:g.city||null,p_lat:g.lat==null?null:g.lat,p_lon:g.lon==null?null:g.lon}),keepalive:true}).catch(()=>{});
 fetch('/api/geo',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(send,()=>send({}))
}
