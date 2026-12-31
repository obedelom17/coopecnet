// Accueil : un geste = une section. Défilement lent et pesant, rien n’est sauté.
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let busy=false,queued=0,last=0,y0=null,py=null;
  const on=()=>document.body.classList.contains('land')&&!document.querySelector('dialog[open],header.open');
  const acts=()=>[...document.querySelectorAll('.act')];
  const top=e=>Math.round(e.getBoundingClientRect().top+scrollY);
  const current=()=>{const a=acts(),mid=scrollY+innerHeight/2;let i=a.findIndex(e=>top(e)+e.offsetHeight>mid);return{a,i:i<0?a.length-1:i}};
  const glide=(to,dur=1150)=>{busy=true;const from=scrollY,d=to-from,t0=performance.now();
    const step=t=>{const k=Math.min(1,(t-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,from+d*e);if(k<1)return requestAnimationFrame(step);busy=false;const q=queued;queued=0;if(q&&on())move(q,innerHeight*.7,650)};requestAnimationFrame(step)};
  // Section plus haute que l’écran : on la lit avant de passer à la suivante
  const move=(dir,amount,dur)=>{const{a,i}=current(),el=a[i];if(!el)return;const start=top(el),end=start+el.offsetHeight-innerHeight;
    if(dir>0&&scrollY<end-8)return glide(Math.min(end,scrollY+amount),dur);
    if(dir<0&&scrollY>start+8)return glide(Math.max(start,scrollY-amount),dur);
    const n=a[i+dir];if(n)glide(dir>0?top(n):Math.max(top(n),top(n)+n.offsetHeight-innerHeight),dur)};
  addEventListener('wheel',e=>{if(!on()||e.ctrlKey)return;e.preventDefault();const now=e.timeStamp,fresh=now-last>180;last=now;
    // L’élan du pavé tactile ne doit pas enchaîner deux sections
    if(!busy&&fresh&&Math.abs(e.deltaY)>3)move(Math.sign(e.deltaY),innerHeight*.7)},{passive:false});
  addEventListener('touchstart',e=>{y0=py=e.touches[0].clientY},{passive:true});
  addEventListener('touchmove',e=>{if(on()&&e.touches.length===1&&e.cancelable)e.preventDefault()},{passive:false});
  addEventListener('touchend',e=>{if(!on()||y0===null)return;const d=y0-e.changedTouches[0].clientY;y0=null;if(Math.abs(d)<=24)return;
    // Geste pendant l’animation : mémorisé, jamais perdu
    if(busy)queued=Math.sign(d);else move(Math.sign(d),innerHeight*.7,650)},{passive:true});
  addEventListener('touchcancel',()=>{y0=null},{passive:true});
  addEventListener('keydown',e=>{if(!on()||e.target.closest('input,select,textarea,summary,button,a'))return;const dir={ArrowDown:1,PageDown:1,' ':1,ArrowUp:-1,PageUp:-1}[e.key];if(dir){e.preventDefault();if(!busy)move(dir,innerHeight*.7)}});
})();
