'use client';
import {motion,useMotionValue,useSpring,AnimatePresence} from 'motion/react';
import {useEffect,useState} from 'react';
export const ease=[.16,1,.3,1] as const;
export function Magnetic({children}:{children:React.ReactNode}){
  const x=useMotionValue(0),y=useMotionValue(0),sx=useSpring(x,{stiffness:200,damping:14}),sy=useSpring(y,{stiffness:200,damping:14});
  return <motion.span style={{x:sx,y:sy,display:'inline-block'}} onPointerMove={e=>{if(e.pointerType!=='mouse')return;const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.x-r.width/2)*.25);y.set((e.clientY-r.y-r.height/2)*.35)}} onPointerLeave={()=>{x.set(0);y.set(0)}}>{children}</motion.span>;
}
export function Words({text,className}:{text:string;className?:string}){
  return <h1 className={className} aria-label={text}>{text.split(' ').map((w,i)=><span key={i} className="mask" aria-hidden><motion.span initial={{y:'110%',rotate:6}} animate={{y:0,rotate:0}} transition={{delay:.08*i,duration:1,ease}}>{w}&nbsp;</motion.span></span>)}</h1>;
}
const N=['Ama','Afi','Essi','Adjo','Akua','Yawa','Enyo','Abla'];
export function Wheel(){
  const[t,setT]=useState(0);
  useEffect(()=>{const id=setTimeout(()=>setT(t+1),2200);return()=>clearTimeout(id)},[t]);
  const on=t%8;
  return <div className="wheel">
    <motion.div className="orbit" animate={{rotate:360}} transition={{duration:60,repeat:Infinity,ease:'linear'}}/>
    <motion.div className="hand" animate={{rotate:t*45}} transition={{type:'spring',stiffness:70,damping:14}}><i/></motion.div>
    {N.map((n,i)=>{const a=(i*45-90)*Math.PI/180;return <motion.button key={n} className={'seat'+(i===on?' on':'')} style={{left:`${50+41*Math.cos(a)}%`,top:`${50+41*Math.sin(a)}%`}} initial={{scale:0}} animate={{scale:i===on?1.22:1}} transition={{type:'spring',delay:t?0:.4+i*.08}} onClick={()=>setT(t-on+i)} aria-label={'Tour de '+n}>{n}</motion.button>})}
    <div className="hub" aria-live="off"><small>Tour {on+1} sur 8</small><b>40 000 F</b><AnimatePresence mode="wait"><motion.span key={on} initial={{y:14,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-14,opacity:0}}>pour {N[on]}</motion.span></AnimatePresence></div>
  </div>;
}
