// Server-side read-only GA4 reporting. The player's bearer token is checked by
// the same Supabase owner predicate that protects the existing admin RPCs.
const crypto=require('node:crypto');
const endpoint='https://eresamyqxarlrdgudgrw.supabase.co';
const apikey='sb_publishable_VZn5RjVsoRhLhYW87TJY3Q_CrgicMQF';
let cached=null;
const timeout=()=>AbortSignal.timeout(8000);
const digits=v=>/^\d{1,20}$/.test(String(v||''));
const num=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
const row=(r,n)=>r?.metricValues?.[n]?.value;
const dim=(r,n)=>String(r?.dimensionValues?.[n]?.value??'').slice(0,100);
const rows=r=>Array.isArray(r?.rows)?r.rows:[];
const json64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
async function accessToken(email,key){
 const now=Math.floor(Date.now()/1000),url='https://oauth2.googleapis.com/token';
 const unsigned=json64({alg:'RS256',typ:'JWT'})+'.'+json64({iss:email,scope:'https://www.googleapis.com/auth/analytics.readonly',aud:url,iat:now,exp:now+900});
 const jwt=unsigned+'.'+crypto.sign('RSA-SHA256',Buffer.from(unsigned),key.replace(/\\n/g,'\n')).toString('base64url');
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jwt}),signal:timeout()});
 if(!r.ok)throw Error('Token request failed');
 const j=await r.json();if(typeof j.access_token!=='string')throw Error('No token');return j.access_token
}
function credentials(){
 const raw=process.env.GA4_SERVICE_ACCOUNT_JSON||process.env.GA_SERVICE_ACCOUNT_JSON;
 const property=(process.env.GA4_PROPERTY_ID||process.env.GA_PROPERTY_ID||'').trim().replace(/^properties\//,'');
 if(!raw)return {property,email:process.env.GA4_CLIENT_EMAIL,key:process.env.GA4_PRIVATE_KEY};
 try{
  const parsed=JSON.parse(raw.trim().startsWith('{')?raw:Buffer.from(raw,'base64').toString('utf8'));
  if(parsed.type==='service_account'&&typeof parsed.client_email==='string'&&typeof parsed.private_key==='string')return {property,email:parsed.client_email,key:parsed.private_key}
 }catch{}
 return {}
}
function queries(){
 const dateRanges=[{startDate:'29daysAgo',endDate:'today'}];
 const make=(dimensions,metrics,limit='100')=>({dateRanges,dimensionFilter:{filter:{fieldName:'hostName',inListFilter:{values:['oversummoned.com','www.oversummoned.com'],caseSensitive:false}}},dimensions:dimensions.map(name=>({name})),metrics:metrics.map(name=>({name})),limit});
 return [
  make([],['activeUsers','sessions','screenPageViews','engagedSessions'],'1'),
  {...make(['date'],['sessions','screenPageViews'],'30'),orderBys:[{dimension:{dimensionName:'date'}}]},
  {...make(['country'],['activeUsers'],'15'),orderBys:[{metric:{metricName:'activeUsers'},desc:true}]},
  {...make(['sessionDefaultChannelGroup'],['sessions'],'15'),orderBys:[{metric:{metricName:'sessions'},desc:true}]},
  {...make(['deviceCategory'],['sessions'],'10'),orderBys:[{metric:{metricName:'sessions'},desc:true}]}
 ];
}
function normalize(reports){
 if(!Array.isArray(reports)||reports.length!==5)throw Error('Invalid GA4 response');
 const total=rows(reports[0])[0];
 return {status:'ready',totals:{activeUsers:num(row(total,0)),sessions:num(row(total,1)),screenPageViews:num(row(total,2)),engagedSessions:num(row(total,3))},
 daily:rows(reports[1]).slice(0,30).map(r=>({d:dim(r,0).replace(/^(\d{4})(\d{2})(\d{2})$/,'$1-$2-$3'),sessions:num(row(r,0)),views:num(row(r,1))})),
 ...Object.fromEntries([['countries',2],['channels',3],['devices',4]].map(([k,i])=>[k,rows(reports[i]).slice(0,15).map(r=>({k:dim(r,0),n:num(row(r,0))}))])),
 fetchedAt:new Date().toISOString()};
}
async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Authorization');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET')return res.status(405).json({status:'method_not_allowed'});
 const token=req.headers.authorization;
 if(typeof token!=='string'||!/^Bearer [A-Za-z0-9_.-]{20,8000}$/.test(token))return res.status(401).json({status:'unauthorized'});
 try{
  const check=await fetch(endpoint+'/rest/v1/rpc/os2_is_admin',{method:'POST',headers:{apikey,Authorization:token,'Content-Type':'application/json'},body:'{}',signal:timeout()});
  if(!check.ok||await check.json()!==true)return res.status(403).json({status:'forbidden'});
 }catch{return res.status(503).json({status:'unavailable'})}
 const {property,email,key}=credentials();
 if(!digits(property)||!email||!key)return res.status(200).json({status:'not_configured'});
 try{
  if(cached&&Date.now()-cached.time<60000)return res.status(200).json(cached.data);
  const access=await accessToken(email,key);
  const r=await fetch('https://analyticsdata.googleapis.com/v1beta/properties/'+property+':batchRunReports',{method:'POST',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({requests:queries()}),signal:timeout()});
  if(!r.ok)throw Error('GA4 request failed');
  const data=normalize((await r.json()).reports);cached={data,time:Date.now()};return res.status(200).json(data);
 }catch{return res.status(502).json({status:'unavailable'})}
}
module.exports=handler;
