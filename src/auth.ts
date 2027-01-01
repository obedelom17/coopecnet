import type {Env} from './types';
// Neon Auth (Better Auth géré), appelé uniquement depuis le Worker.
// Le jeton remis au client est la session Neon (cookie encodé).
const enc=s=>btoa(s),dec=s=>{try{return atob(s)}catch{return''}};

export async function neonAuth(env:Env,origin:string,path:string,{body,token,method}:{body?:unknown;token?:string;method?:string}={}):Promise<any>{
  const r=await fetch(env.NEON_AUTH_URL.replace(/\/$/,'')+path,{
    method:method||(body?'POST':'GET'),signal:AbortSignal.timeout(15000),
    headers:{Origin:origin,...(body?{'Content-Type':'application/json'}:{}),...(token?{Cookie:dec(token)}:{})},
    body:body?JSON.stringify(body):undefined});
  const data=await r.json().catch(()=>null);
  const cookies=r.headers.getSetCookie().map(c=>c.split(';')[0]).filter(c=>!c.endsWith('='));
  return{ok:r.ok,status:r.status,data,token:cookies.length?enc(cookies.join('; ')):null};
}
export async function sessionUser(env,origin,token){
  if(!token||!dec(token))return null;
  const r=await neonAuth(env,origin,'/get-session',{token});
  return r.ok?r.data?.user||null:null;
}
