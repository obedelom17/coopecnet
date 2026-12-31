// Accueil : un geste = une section. Défilement lent et pesant, rien n’est sauté.
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let busy=false,last=0,y0=null,py=null;
  const on=()=>document.body.classList.contains('land')&&!document.querySelector('dialog[open],header.open');
  const acts=()=>[...document.querySelectorAll('.act')];
  const top=e=>Math.round(e.getBoundingClientRect().top+scrollY);
  const current=()=>{const a=acts(),mid=scrollY+innerHeight/2;let i=a.findIndex(e=>top(e)+e.offsetHeight>mid);return{a,i:i<0?a.length-1:i}};
  const glide=to=>{busy=true;const from=scrollY,d=to-from,t0=performance.now(),dur=1150;
    const step=t=>{const k=Math.min(1,(t-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,from+d*e);k<1?requestAnimationFrame(step):busy=false};requestAnimationFrame(step)};
  // Section plus haute que l’écran : on la lit avant de passer à la suivante
  const move=(dir,amount)=>{const{a,i}=current(),el=a[i];if(!el)return;const start=top(el),end=start+el.offsetHeight-innerHeight;
    if(dir>0&&scrollY<end-8)return glide(Math.min(end,scrollY+amount));
    if(dir<0&&scrollY>start+8)return glide(Math.max(start,scrollY-amount));
    const n=a[i+dir];if(n)glide(dir>0?top(n):Math.max(top(n),top(n)+n.offsetHeight-innerHeight))};
  addEventListener('wheel',e=>{if(!on()||e.ctrlKey)return;e.preventDefault();const now=e.timeStamp,fresh=now-last>180;last=now;
    // L’élan du pavé tactile ne doit pas enchaîner deux sections
    if(!busy&&fresh&&Math.abs(e.deltaY)>3)move(Math.sign(e.deltaY),innerHeight*.7)},{passive:false});
  addEventListener('touchstart',e=>{y0=py=e.touches[0].clientY},{passive:true});
  addEventListener('touchmove',e=>{if(on()&&e.touches.length===1&&e.cancelable)e.preventDefault()},{passive:false});
  addEventListener('touchend',e=>{if(!on()||busy||y0===null)return;const d=y0-e.changedTouches[0].clientY;y0=null;if(Math.abs(d)>40)move(Math.sign(d),innerHeight*.7)},{passive:true});
  addEventListener('keydown',e=>{if(!on()||e.target.closest('input,select,textarea,summary,button,a'))return;const dir={ArrowDown:1,PageDown:1,' ':1,ArrowUp:-1,PageUp:-1}[e.key];if(dir){e.preventDefault();if(!busy)move(dir,innerHeight*.7)}});
})();
