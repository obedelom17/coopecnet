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
  <div class="x-ops" aria-label="Opérateurs mobile money">${'<p>Flooz <i>·</i> Mixx by Yas <i>·</i> MTN MoMo <i>·</i> Orange Money <i>·</i> Moov Money <i>·</i> Wave <i>·</i></p>'.repeat(2)}</div>
  <section class="a2" data-a="2"><div class="a2-obj"><img src="img/a2.webp" alt=""><button class="hold">Maintenez pour déposer</button></div><div class="a2-text">${[['Un cercle.','Des membres réunis par un code d’invitation, avec un montant et un rythme fixés d’avance.'],['Une parole tenue.','Chaque cotisation est datée. Un retard déclenche un rappel dans l’application.'],['Un capital qui revient à chacun.','À la date prévue, la part de chacun part vers son numéro mobile money.']].map(([t,p])=>`<article><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></section>
  <section class="a3 x-sec" data-a="3" id="formules">${title('Deux façons d’avancer','III')}
    <div class="x-split"><div class="a3-wheel" data-obj="astro" data-k=".95"><img src="img/a3.webp" alt=""></div>
    <div class="x-cards">${[['09','Tontine tournante','À chaque tour, un membre reçoit la cagnotte du groupe, jusqu’à ce que tous soient servis.',['Ordre des tours connu','Groupe limité au nombre d’échéances']],['06','Tontine épargne','Vous cotisez chaque semaine ou chaque mois, puis récupérez vos cotisations à l’échéance.',['Date de reversement fixée','Frais affichés avant de rejoindre']]].map(([n,t,p,l])=>`<article><img src="img/${n}.webp" alt=""><div><h3>${t}</h3><p>${p}</p><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div></article>`).join('')}</div></div></section>
  <section class="a4" data-a="4" id="atouts"><div class="a4-hall"><img src="img/a4.webp" alt=""><div>${['Un héritage d’entraide.','Des règles connues de tous.','Une trace pour chaque franc.'].map(t=>`<p>${t}</p>`).join('')}</div></div>
    <div class="x-rail"><div class="x-track">${rail.map(([t,p],i)=>`<article><small>0${i+1}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${['M7 3h10v18H7zM11 18h2M9 9l2 2 4-4', 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', 'M12 3v12M7 10l5 5 5-5M4 20h16', 'M12 15V3M7 8l5-5 5 5M4 14v6h16v-6'][i]}"/></svg><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></div>
    <div class="x-sec" id="etapes">${title('Quatre gestes','IV')}<div class="x-fan">${[['Inscrivez-vous','Nom, e-mail et numéro.'],['Entrez le code','Reçu de votre organisateur.'],['Cotisez','Chaque semaine ou chaque mois.'],['Recevez','Sur votre numéro mobile money.']].map(([t,p],i)=>`<article tabindex="0"><div class="x-flip"><div><img src="img/0${[4,5,2,7][i]}.webp" alt=""><h3>${t}</h3></div><div><b>${i+1}</b><p>${p}</p></div></div></article>`).join('')}</div></div></section>
  <section class="a5 x-sec" data-a="5" id="organisateur">${title('Tout reste lisible','V')}
    <div class="x-split"><img class="a5-drop" src="img/a5.webp" alt=""><div class="x-two">${[['Pour le membre',['Payer depuis son téléphone','Voir son échéancier','Recevoir des rappels','Garder ses reçus','Masquer les montants à l’écran']],['Pour l’organisateur',['Créer une tontine et partager le code','Suivre les cotisations et les retards','Noter les paiements en espèces','Lancer ou relancer les reversements','Envoyer une annonce au groupe']]].map(([t,l])=>`<article><h3>${t}</h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></article>`).join('')}</div></div></section>
  <section class="x-sec">${title('Au plus près des membres','V')}<div class="x-mosaic">${[['04','En réunion'],['05','En boutique'],['08','Au bureau'],['02','Entre proches'],['07','À la remise'],['09','Sur le terrain']].map(([n,t])=>`<figure><img src="img/${n}.webp" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('')}</div></section>
  <section class="x-sec" id="application"><h2>Emportez-la partout</h2><div class="x-get">${where.map(([k,t,p,btn])=>`<article><h3>${t}</h3><p>${p}</p>${btn}</article>`).join('')}</div></section>
  <section class="x-sec x-faq" id="questions"><h2>Vos questions</h2>${[['Qui détient l’argent ?','L’organisateur, sur son compte SasPay.'],['Les autres voient-ils mes montants ?','Non. L’organisateur voit tout, les membres seulement les noms.'],['Puis-je payer en espèces ?','Oui. L’organisateur enregistre la cotisation.'],['Un reversement peut-il échouer ?','Oui. Il apparaît comme échoué et peut être relancé.']].map(([q,a])=>`<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
  <section class="a6" data-a="6"><img src="img/a6.webp" alt="Pavillon au-dessus des nuages"><div><h2 class="x-h">${words('Votre tour arrive.')}</h2><a class="btn main" href="#${go}">${cta}</a></div></section>
  <footer><img src="img/logo-t.png" alt="COOPEC-NET"><p>Coopérative d’épargne. Lomé, Togo.</p><a href="#register">Créer un compte</a><a href="#login">Se connecter</a></footer></div>`;

  addScenes(view,still);
  const q=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
  const toAct=n=>{let e=q(`[data-a="${n}"]`);if(e.parentElement.classList.contains('pin-spacer'))e=e.parentElement;lenis?lenis.scrollTo(e,{duration:1.6}):e.scrollIntoView()};
  all('[data-act]').forEach(b=>b.onclick=()=>toAct(b.dataset.act));

  all('.x-fan article').forEach(c=>c.onclick=()=>c.classList.toggle('flip'));
  all('.x-track article').forEach(c=>{c.onpointermove=e=>{if(still)return;const r=c.getBoundingClientRect();gsap.to(c,{rotateY:(e.clientX-r.left-r.width/2)/r.width*16,rotateX:-(e.clientY-r.top-r.height/2)/r.height*16,transformPerspective:900,duration:.5})};c.onpointerleave=()=>gsap.to(c,{rotateX:0,rotateY:0,duration:.8})});
  const end=q('.a6 .btn');end.onpointermove=e=>{if(still)return;const r=end.getBoundingClientRect();gsap.to(end,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.35,duration:.4})};end.onpointerleave=()=>gsap.to(end,{x:0,y:0});
  if(still)return;
  world=window.THREE?scene3d(view):null;
  homeCalabash(view);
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
    all('.a2 article,.x-cards article,.x-two article,.x-mosaic figure').forEach((el,i)=>gsap.fromTo(el,{rotateX:14,y:70,opacity:0,transformPerspective:1000},{rotateX:0,y:0,opacity:1,ease:'none',scrollTrigger:{trigger:el,start:'top 96%',end:'top 70%',scrub:true}}));
    gsap.to('.x-ops p',{xPercent:-100,duration:30,repeat:-1,ease:'none'});
    all('.x-mosaic img').forEach(el=>gsap.fromTo(el,{yPercent:-7,scale:1.16},{yPercent:7,scale:1.16,ease:'none',scrollTrigger:{trigger:el,start:'top bottom',end:'bottom top',scrub:true}}));
    gsap.fromTo('.a4-hall img',{yPercent:-12},{yPercent:12,ease:'none',scrollTrigger:{trigger:'.a4-hall',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.fromTo('.a4-hall p',{clipPath:'inset(0 100% 0 0)',y:30},{clipPath:'inset(0 0% 0 0)',y:0,stagger:.5,scrollTrigger:{trigger:'.a4-hall',start:'top 60%',end:'center 35%',scrub:true}});
    gsap.from('.x-track article',{rotateY:-55,z:-400,opacity:0,transformPerspective:1100,stagger:.12,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:'.x-rail',start:'top 75%'}});
    all('.x-track article path').forEach(x=>gsap.fromTo(x,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.6,delay:.4,scrollTrigger:{trigger:'.x-rail',start:'top 60%'}}));
    all('.x-head,.x-get,.x-faq').forEach(el=>gsap.fromTo(el,{rotateX:18,y:90,opacity:0,transformPerspective:1000},{rotateX:0,y:0,opacity:1,ease:'none',scrollTrigger:{trigger:el,start:'top 98%',end:'top 68%',scrub:true}}));
    const track=q('.x-track');
    gsap.matchMedia().add('(min-width:861px)',()=>{gsap.to(track,{x:()=>-(track.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'.x-rail',pin:true,scrub:.6,start:'top top',end:()=>'+='+(track.scrollWidth-innerWidth),invalidateOnRefresh:true}})});
    all('h2.x-h').forEach(h=>h.closest('.a1')||gsap.from(h.querySelectorAll('.w>span'),{yPercent:110,stagger:.08,duration:1,ease:'expo.out',scrollTrigger:on(h)}));
    gsap.from('.x-fan article',{y:80,opacity:0,stagger:.12,duration:1,ease:'expo.out',scrollTrigger:on('.x-fan')});
    gsap.fromTo('.a6>img',{scale:1.14},{scale:1,ease:'none',scrollTrigger:{trigger:'.a6',start:'top bottom',end:'bottom bottom',scrub:true}});
    all('[data-a]').forEach(s=>ScrollTrigger.create({trigger:s,refreshPriority:-1,start:'top 50%',end:'bottom 50%',onToggle:t=>t.isActive&&all('[data-act]').forEach(b=>b.classList.toggle('on',b.dataset.act===s.dataset.a))}));
    animateScenes(view,still);
  },view);
  const refresh=()=>view.querySelector('.x')&&ScrollTrigger.refresh();
  document.fonts.ready.then(refresh);Promise.all([...view.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(refresh);
}
