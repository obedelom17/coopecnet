// Effets inspirés des références : mot géant, coupe 3D, porte, onglets, globe, avant/après, téléphones.
const CITIES=[['Lomé',6.1,1.2],['Cotonou',6.4,2.4],['Abidjan',5.3,-4],['Dakar',14.7,-17.4],['Ouagadougou',12.4,-1.5],['Bamako',12.6,-8],['Douala',4,9.7]];
const head2=(k,t)=>`<div class="x-head"><small>${k}</small><h2 class="x-h">${words(t)}</h2></div>`;
function addScenes(view,calm){
  const q=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
  q('.a1').insertAdjacentHTML('beforeend','<b class="giant" aria-hidden="true">TONTINE</b><svg class="x-badge" viewBox="0 0 120 120" aria-hidden="true"><path id="bp" d="M60 12a48 48 0 1 1-.1 0"/><text><textPath href="#bp" textLength="298">COOPEC-NET · ÉPARGNER ENSEMBLE ·</textPath></text></svg>');
  q('#formules').insertAdjacentHTML('beforebegin','<section class="cut" data-a="2"><div class="cut-pin" data-c="0"><b class="giant" aria-hidden="true"></b><div class="cut-obj" data-obj="stack" data-k=".8" data-p="0"></div><div class="cut-copy"><small></small><h2></h2><p></p><div class="cut-num"><strong>0</strong><span></span></div></div></div></section>');
  q('#organisateur').insertAdjacentHTML('afterend',`<section class="tabs x-sec">${head2('Dans la vraie vie','Trois moments clés')}<div class="tabs-stage">${[['05','Le membre','Il paie depuis sa boutique.'],['08','L’organisateur','Il voit qui a payé.'],['07','Le reversement','La part arrive à la date prévue.']].map(([n,t,p],i)=>`<figure class="${i?'':'on'}"><img src="img/${n}.webp" alt="${t}"><figcaption><h3>${t}</h3><p>${p}</p></figcaption></figure>`).join('')}<div class="tabs-bar">${['Le membre','L’organisateur','Le reversement'].map((t,i)=>`<button class="${i?'':'on'}">${t}<i></i></button>`).join('')}</div><button class="night" aria-pressed="false">Ambiance nuit</button></div></section>
  <section class="globe x-sec">${head2('Zone franc','Parti de Lomé')}<div class="globe-grid"><div class="globe-obj" data-obj="globe" data-k=".92" data-lat="6.1" data-lon="1.2" aria-label="Globe de l’Afrique, faites glisser"></div><div><p>Les pays pris en charge à l’inscription. Faites glisser le globe ou choisissez une ville.</p><div class="x-chips">${CITIES.map((c,i)=>`<button class="${i?'':'on'}" data-city="${i}">${c[0]}</button>`).join('')}</div></div></div></section>`);
  q('#application').insertAdjacentHTML('beforebegin',`<section class="ba x-sec">${head2('Avant, après','Fini le cahier')}<div class="ba-box" style="--s:50%"><div class="ba-new"><strong>Mon échéancier</strong>${['Semaine 1','Semaine 2','Semaine 3','Semaine 4'].map((t,i)=>`<span>${t}<em class="${i<3?'ok':''}">${i<3?'Payée':'À venir'}</em></span>`).join('')}</div><div class="ba-old"><strong>Cahier de tontine</strong>${['Ama …… payé ?','Koffi … rature','Afi …… page perdue','Yao …… « demain »'].map(t=>`<span>${t}</span>`).join('')}</div><input type="range" min="0" max="100" value="50" aria-label="Comparer avant et après"></div></section>
  <section class="phones x-sec">${head2('Pensé pour le mobile','Tout tient dans la main')}<div class="trio">${['s2','s1','s3'].map(n=>`<div class="ph"><img src="img/${n}.webp" alt="Écran de l’application" loading="lazy"></div>`).join('')}</div><small>Aperçus avec données d’exemple</small></section>`);
  q('.a6').insertAdjacentHTML('beforebegin',`<section class="door">${['06','02','04'].map((n,i)=>`<img src="img/${n}.webp" alt="" style="z-index:${i}">`).join('')}${['Poussez la porte.','Prenez place.','Vous êtes du cercle.'].map(t=>`<p>${t}</p>`).join('')}<span class="pill">Visite en cours</span></section>`);
  // interactions
  const figs=all('.tabs figure'),btns=all('.tabs-bar button');let cur=0,timer;
  const tab=i=>{cur=i;figs.forEach((f,j)=>f.classList.toggle('on',i===j));btns.forEach((b,j)=>b.classList.toggle('on',i===j));clearTimeout(timer);if(!calm)timer=setTimeout(()=>q('.tabs')&&tab((i+1)%3),5000)};
  btns.forEach((b,i)=>b.onclick=()=>tab(i));tab(0);
  q('.night').onclick=e=>e.target.setAttribute('aria-pressed',q('.tabs-stage').classList.toggle('dark'));
  const g=q('.globe-obj'),go=i=>{g.dataset.lat=CITIES[i][1];g.dataset.lon=CITIES[i][2];all('[data-city]').forEach(b=>b.classList.toggle('on',+b.dataset.city===i))};
  all('[data-city]').forEach(b=>b.onclick=()=>go(+b.dataset.city));
  let drag;g.onpointerdown=e=>{drag=[e.clientX,e.clientY];g.setPointerCapture(e.pointerId)};g.onpointerup=()=>drag=null;
  g.onpointermove=e=>{if(!drag)return;g.dataset.lon=+g.dataset.lon-(e.clientX-drag[0])*.4;g.dataset.lat=Math.max(-40,Math.min(40,+g.dataset.lat+(e.clientY-drag[1])*.3));drag=[e.clientX,e.clientY]};
  addMore(view,calm);
  q('.ba input').oninput=e=>q('.ba-box').style.setProperty('--s',e.target.value+'%');
}
function animateScenes(view,calm){
  const all=s=>[...view.querySelectorAll(s)],q=s=>view.querySelector(s);
  gsap.fromTo('.a1 .giant',{xPercent:8},{xPercent:-22,ease:'none',scrollTrigger:{start:0,end:1400,scrub:true}});
  gsap.to('.x-badge',{rotate:360,transformOrigin:'50% 50%',duration:18,repeat:-1,ease:'none'});
  const CH=[['COTISER','01','Un montant, un rythme','L’organisateur les fixe à la création du groupe.',104,'échéances au maximum'],['SUIVRE','02','Chaque versement daté','Payé, à venir ou en retard : tout se lit.',100,'F : cotisation minimale'],['RECEVOIR','03','La part à la date prévue','Les frais du groupe sont affichés avant de rejoindre.',20,'% de frais au maximum']];
  let ch=-1;const pin=q('.cut-pin'),chapter=i=>{if(i===ch)return;ch=i;const[w,n,h,p,v,u]=CH[i];pin.dataset.c=i;q('.cut .giant').textContent=w;q('.cut-copy small').textContent=n;q('.cut-copy h2').textContent=h;q('.cut-copy p').textContent=p;q('.cut-num span').textContent=u;const o={v:0};gsap.to(o,{v,duration:calm?0:1.2,onUpdate:()=>q('.cut-num strong').textContent=Math.round(o.v)});if(!calm)gsap.fromTo('.cut-copy>*',{y:50,opacity:0},{y:0,opacity:1,stagger:.07,duration:.7,ease:'expo.out',overwrite:true});ding()};
  chapter(0);
  ScrollTrigger.create({trigger:'.cut',start:'top top',end:'bottom bottom',onUpdate:t=>{const x=Math.min(2.999,t.progress*3);q('.cut-obj').dataset.p=Math.sin((x%1)*Math.PI)*.63;q('.cut-obj').dataset.turn=x;chapter(x|0)}});
  animateMore(view);
  gsap.fromTo('.cut .giant',{xPercent:20},{xPercent:-30,ease:'none',scrollTrigger:{trigger:'.cut',start:'top bottom',end:'bottom top',scrub:true}});
  const d=gsap.timeline({scrollTrigger:{trigger:'.door',pin:true,scrub:.6,start:'top top',end:'+=2200'}}),imgs=all('.door img'),ps=all('.door p');
  imgs.forEach((im,i)=>{if(i)d.fromTo(im,{clipPath:'inset(30% 46% 30% 46% round 300px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1,ease:'power2.inOut'});d.fromTo(im,{scale:1},{scale:1.35,duration:1.4,ease:'none'},'<').fromTo(ps[i],{opacity:0,y:40},{opacity:1,y:0,duration:.4},'<.3');if(i<2)d.to(ps[i],{opacity:0,y:-40,duration:.3})});
  gsap.from('.ph',{y:180,rotateY:i=>[35,0,-35][i],rotateZ:i=>[-10,0,10][i],opacity:0,transformPerspective:1200,stagger:.15,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'.trio',start:'top 80%'}});
  gsap.to('.ph',{y:i=>[30,-30,30][i],ease:'none',scrollTrigger:{trigger:'.phones',start:'top bottom',end:'bottom top',scrub:true}});
  gsap.fromTo('.ba-box',{'--s':'95%'},{'--s':'30%',ease:'none',scrollTrigger:{trigger:'.ba-box',start:'top 80%',end:'center 40%',scrub:true}});
  // Fond ivoire qui se fond au passage
  all('.ba,.phones').forEach(s=>ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 45%',toggleClass:'lit'}));
  all('[data-go]').length;all('section[id]').forEach(s=>ScrollTrigger.create({trigger:s,start:'top 50%',end:'bottom 50%',onToggle:t=>document.querySelector(`[data-go="${s.id}"]`)?.classList.toggle('on',t.isActive)}));
}
// Application : écran d’ouverture, passage vers l’espace, en-tête qui se replie
addEventListener('DOMContentLoaded',()=>{
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)return;
  const layer=(cls,html)=>{const d=document.createElement('div');d.className=cls;d.setAttribute('aria-hidden','true');d.innerHTML=html;document.body.append(d);return d};
  if(location.hash&&!sessionStorage.splash){sessionStorage.splash=1;const s=layer('splash','<i></i><i></i><img src="img/icon-192.png" alt="">');setTimeout(()=>s.remove(),1900)}
  let prev=location.hash;addEventListener('hashchange',()=>{if(/#(login|register)/.test(prev)&&location.hash==='#space'){const w=layer('wipe','');setTimeout(()=>w.remove(),1100)}prev=location.hash});
  addEventListener('scroll',()=>document.documentElement.style.setProperty('--fold',Math.min(1,scrollY/240)),{passive:true});
  addEventListener('pointermove',e=>{const c=e.target.closest?.('.app .kpis .card,.app .tcard');if(!c||e.pointerType!=='mouse')return;const r=c.getBoundingClientRect();gsap.to(c,{rotateY:(e.clientX-r.left-r.width/2)/r.width*10,rotateX:-(e.clientY-r.top-r.height/2)/r.height*10,transformPerspective:800,duration:.3});c.onpointerleave=()=>gsap.to(c,{rotateX:0,rotateY:0})},{passive:true});
});
