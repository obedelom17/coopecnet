const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export const hmac=async(secret,msg)=>hex(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']),enc.encode(msg)));
export const same=(a,b)=>{if(!a||!b||a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0};
export async function saspay(env,path,body,key){
  const base=(path.startsWith('/payouts')&&env.SASPAY_PAYOUT_URL)||env.SASPAY_URL;
  const r=await fetch(base+path,{method:body?'POST':'GET',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+env.SASPAY_API_KEY,'Content-Type':'application/json',...(key&&{'Idempotency-Key':key})},body:body&&JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.success===false)throw Object.assign(new Error(j.error?.error?.message||j.error?.message||j.message||'SasPay '+r.status),{status:r.status});
  return j.data??j;
}
