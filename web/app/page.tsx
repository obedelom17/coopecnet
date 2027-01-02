'use client';
import {motion,useScroll,useTransform,useSpring,MotionConfig,AnimatePresence} from 'motion/react';
import {useEffect,useRef,useState} from 'react';
import {Magnetic,Words,Wheel,ease} from './ui';
const STEPS=[['Rejoignez','Créez votre compte avec votre numéro mobile money, puis rejoignez la tontine.','amis'],['Cotisez','Validez le paiement sur votre téléphone. Chaque versement garde un reçu.','boutique'],['Recevez','À la date prévue, le reversement part vers votre numéro.','atelier']];
const FAQ=[['Qui garde l’argent ?','Les cotisations arrivent sur le compte SasPay de l’organisateur.'],['Les autres voient-ils mes montants ?','Non. Seuls vous et l’organisateur les voyez.'],['Puis-je payer en espèces ?','Oui. L’organisateur l’enregistre dans l’application.'],['Et si un reversement échoue ?','Il s’affiche en échec et peut être relancé.']];
const F=(n:number)=>n.toLocaleString('fr-FR')+' F';
function Simulator(){
  const[m,setM]=useState(8),[a,setA]=useState(5000),[week,setW]=useState(true);
  return <div className="sim">
    <div><h2>Calculez votre tour</h2><label>Membres <b>{m}</b><input type="range" min={2} max={30} value={m} onChange={e=>setM(+e.target.value)}/></label>
      <label>Cotisation <b>{F(a)}</b><input type="range" min={500} max={100000} step={500} value={a} onChange={e=>setA(+e.target.value)}/></label>
      <div className="seg">{[true,false].map(w=><button key={String(w)} onClick={()=>setW(w)} aria-pressed={week===w}>{week===w&&<motion.i layoutId="pill"/>}<span>{w?'Chaque semaine':'Chaque mois'}</span></button>)}</div></div>
    <div className="result"><small>Vous recevez à votre tour</small><motion.strong key={m*a} initial={{scale:.85,opacity:.4}} animate={{scale:1,opacity:1}}>{F(m*a)}</motion.strong><p>La ronde complète dure {m} {week?'semaines':'mois'}. Hors frais éventuels.</p>
      <div className="bars">{Array.from({length:m},(_,i)=><motion.i key={i} layout initial={{scaleY:0}} animate={{scaleY:1}} style={{height:`${20+80*(i+1)/m}%`}}/>)}</div></div>
  </div>;
}
export default function Page(){
  const[step,setStep]=useState(0),[open,setOpen]=useState(0),[logged,setLogged]=useState(false);
  const{scrollYProgress}=useScroll(),bar=useSpring(scrollYProgress,{stiffness:120,damping:24});
  const hero=useRef<HTMLElement>(null),{scrollYProgress:h}=useScroll({target:hero,offset:['start start','end start']}),y=useTransform(h,[0,1],[0,140]),fade=useTransform(h,[0,.9],[1,0]);
  useEffect(()=>{if(location.search.includes('token='))location.replace('/connexion/'+location.search);setLogged(!!localStorage.getItem('token'))},[]);
  const go=logged?'/app/':'/connexion/?creer';
  return <MotionConfig reducedMotion="user">
    <motion.div className="progress" style={{scaleX:bar}}/>
    <nav><a className="logo" href="/"><img src="/img/icon.png" alt=""/>COOPEC-NET</a><div><a href="#etapes">Fonctionnement</a><a href="#simulateur">Simulateur</a><a href="#questions">Questions</a></div><a className="btn ghost" href={logged?'/app/':'/connexion/'}>{logged?'Mon espace':'Se connecter'}</a></nav>
    <header ref={hero}>
      <motion.div className="pitch" style={{opacity:fade}}><Words text="L’épargne collective, élevée."/><motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.5,ease}}>La tontine de votre cercle, par mobile money. Vous savez quand payer et quand votre tour arrive.</motion.p>
        <div className="actions"><Magnetic><a className="btn" href={go}>{logged?'Ouvrir mon espace':'Créer mon compte'}</a></Magnetic><a href="#etapes">Découvrir →</a></div></motion.div>
      <div className="portrait"><motion.img style={{y}} src="/img/marche.webp" alt="Commerçante souriante devant ses tissus" initial={{scale:1.25}} animate={{scale:1.08}} transition={{duration:2,ease}}/></div>
    </header>
    <div className="strip">{[['ecole','Scolarité','Préparer la rentrée'],['amis','Communauté','Avancer ensemble']].map(([i,t,d])=><motion.a key={i} href="#simulateur" whileHover={{y:-6}}><img src={`/img/${i}.webp`} alt=""/><span><b>{t}</b><small>{d}</small></span></motion.a>)}<div><strong>Un reçu</strong><small>pour chaque versement confirmé</small></div></div>
    <section className="ronde"><div><h2>Chacun son tour</h2><p>Chaque membre cotise. À chaque échéance, un membre reçoit. Touchez un prénom.</p></div><Wheel/></section>
    <section id="etapes" className="steps">
      <div className="visual"><AnimatePresence initial={false}><motion.img key={step} src={`/img/${STEPS[step][2]}.webp`} alt="" initial={{clipPath:'inset(100% 0 0 0)',scale:1.25}} animate={{clipPath:'inset(0% 0 0 0)',scale:1}} exit={{opacity:.99}} transition={{duration:.9,ease}}/></AnimatePresence></div>
      <div>{STEPS.map(([t,d],i)=><motion.article key={t} onViewportEnter={()=>setStep(i)} viewport={{amount:.7}} animate={{opacity:step===i?1:.28,x:step===i?0:-8}}><h2>{i+1}. {t}</h2><p>{d}</p></motion.article>)}</div>
    </section>
    <section id="simulateur"><Simulator/></section>
    <section className="bento">{[['boutique','Cercle commerce','wide'],['atelier','Des projets qui avancent',''],['bureau','Un organisateur qui suit tout','']].map(([i,t,c])=><motion.figure key={i} className={c} whileHover="h" initial={{clipPath:'inset(12% 12% 12% 12% round 28px)'}} whileInView={{clipPath:'inset(0% 0% 0% 0% round 28px)'}} viewport={{once:true}} transition={{duration:1.1,ease}}><motion.img src={`/img/${i}.webp`} alt="" variants={{h:{scale:1.08}}} transition={{duration:.8,ease}}/><figcaption>{t}</figcaption></motion.figure>)}</section>
    <section id="questions" className="faq"><h2>Avant de confier votre argent</h2>{FAQ.map(([q,r],i)=><div key={q}><button aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}>{q}<motion.span animate={{rotate:open===i?45:0}}>+</motion.span></button><AnimatePresence initial={false}>{open===i&&<motion.p initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}>{r}</motion.p>}</AnimatePresence></div>)}</section>
    <footer><h2>Votre place dans la ronde vous attend</h2><Magnetic><a className="btn" href={go}>{logged?'Ouvrir mon espace':'Créer mon compte'}</a></Magnetic><p>COOPEC-NET, coopérative d’épargne, Lomé</p></footer>
  </MotionConfig>;
}
