'use client';
import {motion,AnimatePresence,MotionConfig} from 'motion/react';
import {useEffect,useState} from 'react';
import {NETS} from '../nets';
type Mode='login'|'register'|'forgot'|'reset';
const TITLE={login:'Content de vous revoir',register:'Ouvrez votre compte',forgot:'Mot de passe oublié',reset:'Nouveau mot de passe'},ACTION={login:'Se connecter',register:'Créer mon compte',forgot:'Recevoir le lien',reset:'Enregistrer'};
export default function Connexion(){
  const[mode,setMode]=useState<Mode>('login'),[f,setF]=useState<Record<string,string>>({network:'orange_gn'}),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[see,setSee]=useState(false),[step,setStep]=useState(0);
  useEffect(()=>{const q=new URLSearchParams(location.search),token=q.get('token');if(token){setF(x=>({...x,token}));setMode('reset')}else if(localStorage.getItem('token'))location.replace('/app/');else if(q.has('creer'))setMode('register')},[]);
  const change=(m:Mode)=>{setMode(m);setMsg('');setStep(0)};
  const input=(k:string,label:string,type='text',auto='off')=><label className="field"><input type={type==='password'&&see?'text':type} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})} placeholder=" " autoComplete={auto} required minLength={type==='password'&&mode!=='login'?8:undefined}/><span>{label}</span></label>;
  async function photo(file?:File){
    if(!file)return;
    try{const img=await createImageBitmap(file),side=Math.min(img.width,img.height),c=document.createElement('canvas');c.width=c.height=240;
      c.getContext('2d')!.drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,240,240);setF(x=>({...x,photo:c.toDataURL('image/jpeg',.7)}));setMsg('')}catch{setMsg('Image illisible, choisissez un JPEG ou PNG')}
  }
  async function send(e:React.FormEvent){
    e.preventDefault();if(mode==='register'&&step===0){if(!f.photo)return setMsg('Ajoutez votre photo');setMsg('');return setStep(1)}
    setBusy(true);setMsg('');
    try{const r=await fetch('/api/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)}),d=await r.json().catch(()=>({error:'Réseau indisponible'}));
      if(!r.ok)throw Error(d.error);
      if(d.token){localStorage.setItem('token',d.token);return location.assign('/app/')}
      if(mode==='reset'){history.replaceState(null,'','/connexion/');change('login');setMsg('Mot de passe changé. Connectez-vous.')}else setMsg('Si le compte existe, un e-mail arrive.');
    }catch(x){setMsg((x as Error).message||'Réseau indisponible')}finally{setBusy(false)}
  }
  const strength=[/.{8,}/,/[A-Z]/,/\d/,/[^\w]/].filter(r=>r.test(f.password||'')).length;
  return <MotionConfig reducedMotion="user"><main className="auth">
    <aside><img className="photo" src="/img/marche.webp" alt=""/><a className="logo" href="/"><img src="/img/icon.png" alt=""/>COOPEC-NET</a></aside>
    <div className="panel"><a className="back" href="/">Retour au site</a>
      <AnimatePresence mode="wait"><motion.form key={mode+step} onSubmit={send} initial={{opacity:0,x:40}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-40}} transition={{duration:.28}}>
        <h1>{TITLE[mode]}</h1>{mode==='register'&&<div className="dots"><i className="on"/><i className={step?'on':''}/></div>}
        {mode==='register'&&step===0&&<>{input('name','Nom complet','text','name')}<label className="avatar">{f.photo?<img src={f.photo} alt="Votre photo"/>:<i>+</i>}<span>Ma photo (visible par le groupe)</span><input type="file" accept="image/*" onChange={e=>photo(e.target.files?.[0])}/></label><label className="select">Opérateur<select value={f.network} onChange={e=>setF({...f,network:e.target.value})}>{NETS.GN.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>{input('phone','Téléphone (+224…)','tel','tel')}</>}
        {(mode==='login'||mode==='forgot'||(mode==='register'&&step===1))&&input('email','E-mail','email','email')}
        {(mode==='login'||mode==='reset'||(mode==='register'&&step===1))&&<>{input('password','Mot de passe','password',mode==='login'?'current-password':'new-password')}<button type="button" className="link" onClick={()=>setSee(!see)}>{see?'Masquer':'Afficher'} le mot de passe</button></>}
        {mode!=='login'&&mode!=='forgot'&&(step===1||mode==='reset')&&<div className="meter" aria-label={`Solidité ${strength} sur 4`}>{[0,1,2,3].map(i=><i key={i} className={i<strength?'on':''}/>)}</div>}
        <button className="btn" disabled={busy}>{busy?'Patientez…':mode==='register'&&step===0?'Continuer':ACTION[mode]}</button>
        {msg&&<p role="alert" className="msg">{msg}</p>}
        <div className="links">{step===1&&<button type="button" className="link" onClick={()=>setStep(0)}>Revenir</button>}{mode==='login'?<><button type="button" className="link" onClick={()=>change('register')}>Créer un compte</button><button type="button" className="link" onClick={()=>change('forgot')}>Mot de passe oublié</button></>:<button type="button" className="link" onClick={()=>change('login')}>J’ai déjà un compte</button>}</div>
      </motion.form></AnimatePresence></div>
  </main></MotionConfig>;
}
