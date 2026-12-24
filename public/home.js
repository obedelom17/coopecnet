// Accueil en six actes. Les montants affichés sont des exemples.
let hctx,world,lenis,tick;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const leave=()=>{hctx?.revert();hctx=null;world?.destroy();world=null;if(lenis){gsap.ticker.remove(tick);lenis.destroy();lenis=null}};
addEventListener('hashchange',leave);
const words=t=>t.split(' ').map(w=>`<span class="w"><span>${w}</span></span>`).join(' ');
const title=(t,n)=>`<div class="x-head"><small>Acte ${n}</small><h2 class="x-h">${words(t)}</h2></div>`;
function renderHome({go,cta,hero,where}){
  leave();
  const rail=[['Payer','Validez la cotisation sur votre téléphone.'],['Suivre','Échéances payées, à venir ou en retard.'],['Protéger','Les membres voient les noms, pas les montants.'],['Recevoir','Reversement automatique après configuration, ou manuel.'],['Exporter','Reçus à partager, historique en CSV.']];
  view.innerHTML=`<div class="x"><i class="x-bar"></i>
  <nav class="x-acts" aria-label="Actes">${['I','II','III','IV','V','VI'].map((r,i)=>`<button data-act="${i+1}" aria-label="Acte ${r}">${r}</button>`).join('')}</nav>
  <section class="a1" data-a="1"><div class="a1-cam"><img src="img/a1.webp" alt=""><i class="a1-light"></i></div><div class="a1-copy"><h1 class="x-h">${words('L’épargne est un monument.')}</h1><p>La tontine COOPEC-NET : mobile money, échéances claires, reversement à la date prévue.</p><div>${hero}</div></div><figure class="a1-phone"><img src="img/main.webp" alt="Aperçu illustratif de l’application sur téléphone"><figcaption>Aperçu illustratif</figcaption></figure></section>
  <section class="a2" data-a="2" data-obj="mobius" data-k=".72"><img src="img/a2.webp" alt="">${['Un cercle.','Une parole tenue.','Un capital qui revient à chacun.'].map(t=>`<p>${t}</p>`).join('')}</section>
  <section class="a3 x-sec" data-a="3" id="formules">${title('L’astrolabe des tours','III')}<p>Tontine tournante, exemple à 10 membres. Touchez un tour.</p>
    <div class="x-chips">${[5000,10000,25000,50000].map(a=>`<button data-m="${a}">${F(a)}</button>`).join('')}<button data-f="7">Hebdo</button><button data-f="30">Mensuel</button></div>
    <div class="a3-wheel" data-obj="astro" data-k=".8"><img src="img/a3.webp" alt="Astrolabe de cuivre et d’or"><div class="a3-orbit">${Array.from({length:10},(_,i)=>`<span style="--a:${i*36}deg"><button data-s="${i}" aria-label="Tour ${i+1}">${i+1}</button></span>`).join('')}</div></div>
    <div class="x-ticket" aria-live="polite"><div><small>Tour, sur 10 membres</small><b id="tk-n"></b></div><div><small>Date estimée</small><b id="tk-d"></b></div><div><small>Montant, hors frais</small><b id="tk-a"></b></div><button id="rc">Voir un reçu</button></div></section>
  <section class="a4" data-a="4" id="atouts"><div class="a4-hall"><img src="img/a4.webp" alt=""><div>${['Un héritage d’entraide.','Des règles connues de tous.','Une trace pour chaque franc.'].map(t=>`<p>${t}</p>`).join('')}</div></div>
    <div class="x-rail"><div class="x-track">${rail.map(([t,p],i)=>`<article><small>0${i+1}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${['M7 3h10v18H7zM11 18h2M9 9l2 2 4-4', 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', 'M12 3v12M7 10l5 5 5-5M4 20h16', 'M12 15V3M7 8l5-5 5 5M4 14v6h16v-6'][i]}"/></svg><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></div>
    <div class="x-sec" id="etapes">${title('Quatre gestes','IV')}<div class="x-fan">${[['Inscrivez-vous','Nom, e-mail et numéro.'],['Entrez le code','Reçu de votre organisateur.'],['Cotisez','Chaque semaine ou chaque mois.'],['Recevez','Sur votre numéro mobile money.']].map(([t,p],i)=>`<article tabindex="0"><div class="x-flip"><div><img src="img/0${[4,5,2,7][i]}.webp" alt=""><h3>${t}</h3></div><div><b>${i+1}</b><p>${p}</p></div></div></article>`).join('')}</div></div></section>
  <section class="a5 x-sec" data-a="5" id="simulateur">${title('L’onde d’épargne','V')}<p>Tontine épargne : vous récupérez vos cotisations.</p>
    <div class="a5-drop"><img src="img/a5.webp" alt=""><svg viewBox="0 0 200 100" aria-hidden="true">${'<ellipse cx="100" cy="58" rx="20" ry="6"/>'.repeat(3)}</svg></div>
    <div class="x-sim"><div><label>Cotisation <b id="va"></b><input type="range" id="sa" min="1000" max="100000" step="500" value="10000"></label><label>Échéances <b id="vn"></b><input type="range" id="sn" min="2" max="24" value="12"></label><label>Cycles <b id="vc"></b><input type="range" id="sc" min="1" max="5" value="1"></label><label>Votre objectif, en F<input type="number" id="goal" min="1000" placeholder="500000"></label><p id="need" aria-live="polite"></p><a class="btn" id="wa" target="_blank" rel="noopener">Partager sur WhatsApp</a></div>
    <div><small>Total épargné, hors frais</small><strong id="total"></strong><svg class="x-graph" viewBox="0 0 400 160" preserveAspectRatio="none" role="img" aria-label="Croissance de l’épargne"><path pathLength="1"/></svg></div></div></section>
  <section class="x-sec" id="application"><h2>Emportez-la partout</h2><div class="x-get">${where.map(([k,t,p,btn])=>`<article><h3>${t}</h3><p>${p}</p>${btn}</article>`).join('')}</div></section>
  <section class="x-sec x-faq" id="questions"><h2>Vos questions</h2>${[['Qui détient l’argent ?','L’organisateur, sur son compte SasPay.'],['Les autres voient-ils mes montants ?','Non. L’organisateur voit tout, les membres seulement les noms.'],['Puis-je payer en espèces ?','Oui. L’organisateur enregistre la cotisation.'],['Un reversement peut-il échouer ?','Oui. Il apparaît comme échoué et peut être relancé.']].map(([q,a])=>`<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
  <section class="a6" data-a="6"><img src="img/a6.webp" alt="Pavillon au-dessus des nuages"><div><h2 class="x-h">${words('Votre tour arrive.')}</h2><a class="btn main" href="#${go}">${cta}</a></div></section>
  <footer><img src="img/logo-t.png" alt="COOPEC-NET"><p>Coopérative d’épargne. Lomé, Togo.</p><a href="#register">Créer un compte</a><a href="#login">Se connecter</a></footer></div>`;

  const q=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
  const toAct=n=>{let e=q(`[data-a="${n}"]`);if(e.parentElement.classList.contains('pin-spacer'))e=e.parentElement;lenis?lenis.scrollTo(e,{duration:1.6}):e.scrollIntoView()};
  all('[data-act]').forEach(b=>b.onclick=()=>toAct(b.dataset.act));

  let amount=10000,freq=7,cur=0;
  const shown={v:100000},pot=()=>q('#tk-a').textContent=F(Math.round(shown.v));
  const seat=(i,move)=>{cur=i;all('[data-s]').forEach(b=>b.classList.toggle('on',+b.dataset.s===i));all('[data-m],[data-f]').forEach(b=>b.classList.toggle('on',+b.dataset.m===amount||+b.dataset.f===freq));
    const d=new Date();freq===7?d.setDate(d.getDate()+7*(i+1)):d.setMonth(d.getMonth()+i+1);q('#tk-n').textContent=i+1;q('#tk-d').textContent=D(d);
    world?.spin();if(!move||still){shown.v=amount*10;pot();q('.a3-orbit').style.setProperty('--r',`${-i*36}deg`);return}
    gsap.to(shown,{v:amount*10,duration:.8,onUpdate:pot,overwrite:true});gsap.to(q('.a3-orbit'),{'--r':`${-i*36}deg`,duration:1.4,ease:'power3.inOut',overwrite:true});
    gsap.fromTo(q('.a3-wheel>img'),{scale:1},{scale:1.08,duration:.7,yoyo:true,repeat:1,ease:'power3.inOut',overwrite:true});gsap.fromTo(q('.x-ticket'),{rotateX:-80,transformPerspective:900},{rotateX:0,duration:1,ease:'expo.out'})};
  all('[data-s]').forEach(b=>b.onclick=()=>seat(+b.dataset.s,true));all('[data-m]').forEach(b=>b.onclick=()=>{amount=+b.dataset.m;seat(cur,true)});all('[data-f]').forEach(b=>b.onclick=()=>{freq=+b.dataset.f;seat(cur,true)});seat(0);
  q('#rc').onclick=()=>receipt({kind:'Cotisation',id:'SPECIMEN',amount,name:'Exemple (spécimen sans valeur)',created_at:new Date(),status:'paid',method:'Flooz'});

  const sim=move=>{const a=+q('#sa').value,n=+q('#sn').value,c=+q('#sc').value,m=n*c;q('#va').textContent=F(a);q('#vn').textContent=n;q('#vc').textContent=c;q('#total').textContent=F(a*m);
    q('.x-graph path').setAttribute('d','M0 155 '+Array.from({length:m},(_,i)=>`H${i*400/m} V${155-(i+1)/m*140}`).join(' ')+' H400');
    const g=+q('#goal').value;q('#need').textContent=g>0?`Pour ${F(g)} : ${F(Math.ceil(g/m/100)*100)} par échéance, ${m} fois.`:'';
    q('#wa').href='https://wa.me/?text='+encodeURIComponent(`COOPEC-NET\n${m} cotisations de ${a.toLocaleString('fr-FR')} F\nTotal : ${(a*m).toLocaleString('fr-FR')} F, hors frais\n${location.origin}`);
    if(move&&!still){gsap.fromTo(q('.x-graph path'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.9,overwrite:true});gsap.fromTo(all('.a5-drop ellipse'),{scale:.4,opacity:.9,transformOrigin:'50% 50%'},{scale:4.5,opacity:0,duration:1.6,stagger:.2,ease:'power2.out',overwrite:true})}};
  ['#sa','#sn','#sc','#goal'].forEach(s=>q(s).oninput=()=>sim(true));sim();
  all('.x-fan article').forEach(c=>c.onclick=()=>c.classList.toggle('flip'));
  all('.x-track article').forEach(c=>{c.onpointermove=e=>{if(still)return;const r=c.getBoundingClientRect();gsap.to(c,{rotateY:(e.clientX-r.left-r.width/2)/r.width*16,rotateX:-(e.clientY-r.top-r.height/2)/r.height*16,transformPerspective:900,duration:.5})};c.onpointerleave=()=>gsap.to(c,{rotateX:0,rotateY:0,duration:.8})});
  const end=q('.a6 .btn');end.onpointermove=e=>{if(still)return;const r=end.getBoundingClientRect();gsap.to(end,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.35,duration:.4})};end.onpointerleave=()=>gsap.to(end,{x:0,y:0});
  if(still)return;
  world=window.THREE?scene3d(view):null;
  if(window.Lenis){lenis=new Lenis({lerp:.085});lenis.on('scroll',ScrollTrigger.update);tick=t=>lenis.raf(t*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0)}

  if(!sessionStorage.intro){sessionStorage.intro=1;document.body.insertAdjacentHTML('beforeend','<div class="x-load" aria-hidden="true"><i></i><i></i><img src="img/logo-t.png" alt=""></div>');const l=document.body.lastElementChild,[x,y,logo]=l.children;gsap.timeline({onComplete:()=>l.remove()}).from(logo,{opacity:0,y:20,duration:.7,ease:'expo.out'}).to(logo,{opacity:0,duration:.3},'+=.3').to(x,{clipPath:'inset(0 100% 0 0)',duration:1,ease:'expo.inOut'}).to(y,{clipPath:'inset(0 0 0 100%)',duration:1,ease:'expo.inOut'},'<')}
  q('.a1').onpointermove=e=>{if(e.pointerType!=='mouse')return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;gsap.to(q('.a1-cam'),{rotateY:x*3,rotateX:-y*3,transformPerspective:1200,duration:1});gsap.to(q('.a1-light'),{x:x*innerWidth*.6,y:y*innerHeight*.4,duration:1.2})};

  hctx=gsap.context(()=>{
    const on=t=>({trigger:t,start:'top 82%'});
    gsap.from('.a1-copy .w>span',{yPercent:110,stagger:.1,duration:1.3,delay:.3,ease:'expo.out'});
    gsap.from('.a1-copy p,.a1-copy>div',{clipPath:'inset(0 100% 0 0)',stagger:.15,duration:1,delay:1,ease:'power3.inOut'});
    gsap.to('.x-bar',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
    gsap.from('.a1-phone',{y:120,opacity:0,duration:1.4,delay:.5,ease:'expo.out'});
    gsap.matchMedia().add('(min-width:861px)',()=>{gsap.timeline({scrollTrigger:{trigger:'.a1',pin:true,scrub:.6,start:'top top',end:'+=1100'}}).to('.a1-cam img',{scale:1.3,ease:'none',duration:1},0).to('.a1-copy',{yPercent:-12,opacity:0,duration:.35},.65).to('.a1-phone',{x:()=>-(innerWidth/2-document.querySelector('.a1-phone').offsetWidth/2-(innerWidth-document.querySelector('.a1-phone').offsetLeft-document.querySelector('.a1-phone').offsetWidth)),scale:1.05,transformOrigin:'50% 100%',ease:'power2.inOut',duration:.6},.4)});
    const t2=gsap.timeline({scrollTrigger:{trigger:'.a2',pin:true,scrub:.6,start:'top top',end:'+=1600'}});
    all('.a2 p').forEach((p,i)=>{t2.fromTo(p,{opacity:0,y:40},{opacity:1,y:0,duration:.6});if(i<2)t2.to(p,{opacity:0,y:-40,duration:.6},'+=.3')});
    t2.fromTo('.a2 img',{rotate:0,scale:.92},{rotate:180,scale:1.18,ease:'none',duration:t2.duration()},0);
    gsap.fromTo('.a4-hall img',{yPercent:-12},{yPercent:12,ease:'none',scrollTrigger:{trigger:'.a4-hall',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.fromTo('.a4-hall p',{clipPath:'inset(0 100% 0 0)',y:30},{clipPath:'inset(0 0% 0 0)',y:0,stagger:.5,scrollTrigger:{trigger:'.a4-hall',start:'top 60%',end:'center 35%',scrub:true}});
    gsap.from('.x-track article',{rotateY:-55,z:-400,opacity:0,transformPerspective:1100,stagger:.12,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:'.x-rail',start:'top 75%'}});
    all('.x-track article path').forEach(x=>gsap.fromTo(x,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.6,delay:.4,scrollTrigger:{trigger:'.x-rail',start:'top 60%'}}));
    all('.x-head,.x-sim,.x-get,.x-faq,.x-ticket').forEach(el=>gsap.fromTo(el,{rotateX:18,y:90,opacity:0,transformPerspective:1000},{rotateX:0,y:0,opacity:1,ease:'none',scrollTrigger:{trigger:el,start:'top 98%',end:'top 68%',scrub:true}}));
    const track=q('.x-track');
    gsap.matchMedia().add('(min-width:861px)',()=>{gsap.to(track,{x:()=>-(track.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'.x-rail',pin:true,scrub:.6,start:'top top',end:()=>'+='+(track.scrollWidth-innerWidth),invalidateOnRefresh:true}})});
    all('h2.x-h').forEach(h=>h.closest('.a1')||gsap.from(h.querySelectorAll('.w>span'),{yPercent:110,stagger:.08,duration:1,ease:'expo.out',scrollTrigger:on(h)}));
    gsap.from('.x-fan article',{y:80,opacity:0,stagger:.12,duration:1,ease:'expo.out',scrollTrigger:on('.x-fan')});
    gsap.fromTo('.a6>img',{scale:1.14},{scale:1,ease:'none',scrollTrigger:{trigger:'.a6',start:'top bottom',end:'bottom bottom',scrub:true}});
    all('[data-a]').forEach(s=>ScrollTrigger.create({trigger:s,refreshPriority:-1,start:'top 50%',end:'bottom 50%',onToggle:t=>t.isActive&&all('[data-act]').forEach(b=>b.classList.toggle('on',b.dataset.act===s.dataset.a))}));
  },view);
  const refresh=()=>view.querySelector('.x')&&ScrollTrigger.refresh();
  document.fonts.ready.then(refresh);Promise.all([...view.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(refresh);
}
