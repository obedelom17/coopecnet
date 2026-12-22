const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export const hmac=async(secret,msg)=>hex(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']),enc.encode(msg)));
export const same=(a,b)=>{if(!a||!b||a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0};
export async function hashPass(p,salt=hex(crypto.getRandomValues(new Uint8Array(16)))){
  const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits']);
  return salt+':'+hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},k,256));
}
export const sign=async(env,id)=>{const body=`${id}.${Date.now()+7*864e5}`;return body+'.'+await hmac(env.JWT_SECRET,body)};
export async function readToken(env,t=''){const[id,exp,s]=t.split('.');return s&&+exp>Date.now()&&same(s,await hmac(env.JWT_SECRET,`${id}.${exp}`))?+id:null}
export async function saspay(env,path,body,key){
  const base=(path.startsWith('/payouts')&&env.SASPAY_PAYOUT_URL)||env.SASPAY_URL;
  const r=await fetch(base+path,{method:body?'POST':'GET',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+env.SASPAY_API_KEY,'Content-Type':'application/json',...(key&&{'Idempotency-Key':key})},body:body&&JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.success===false)throw Object.assign(new Error(j.error?.error?.message||j.error?.message||j.message||'SasPay '+r.status),{status:r.status});
  return j.data??j;
}
