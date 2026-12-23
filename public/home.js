// Page d’accueil animée. Les montants affichés sont des exemples.
let hctx;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const leave=()=>{hctx?.revert();hctx=null};
addEventListener('hashchange',leave);
const words=t=>t.split(' ').map(w=>`<span class="w"><span>${w}</span></span>`).join(' ');
const title=t=>`<h2 class="x-h">${words(t)}</h2>`;
function renderHome({go,cta,hero,where}){
  leave();
  const ops='Flooz • Mixx by Yas • MTN MoMo • Orange Money • Moov Money • Wave • ';
  view.innerHTML=`<div class="x">
  <i class="x-bar"></i>
  <section class="x-hero hx"><canvas></canvas>
    <div class="x-copy"><h1 class="x-h">${words('Épargnez ensemble. Recevez à votre tour.')}</h1><p>Cotisez par mobile money et suivez chaque échéance de votre tontine.</p><div>${hero}</div></div>
    <div class="x-phone"><img src="img/main.webp" alt="Application COOPEC-NET sur téléphone"><p class="x-pop a">Cotisation confirmée<b>+ 15 000 F</b></p><p class="x-pop b">Prochaine échéance<b>Vendredi</b></p></div>
  </section>
  <div class="x-tapes">${[1,-1].map(d=>`<div data-d="${d}"><span>${ops.repeat(4)}</span></div>`).join('')}</div>
  <section class="x-read"><p>${words('Plus de cahier perdu. Plus de calcul contesté. Chaque franc versé laisse une trace, chaque membre connaît sa date, chaque reçu reste dans votre poche.')}</p></section>
  <section class="x-table" id="formules">${title('Choisissez votre tour')}<p>Touchez un siège. Exemple : 10 membres, 10 000 F par semaine.</p>
    <div class="x-scene"><div class="x-tilt"><div class="x-ring"><div class="x-pot"><small>Cagnotte</small><b>100 000 F</b></div>${Array.from({length:10},(_,i)=>`<button style="--a:${i*36}deg" data-s="${i}" aria-label="Tour ${i+1}">${i+1}</button>`).join('')}</div></div></div>
    <div class="x-ticket" aria-live="polite"><div><small>Votre tour</small><b id="tk-n"></b></div><div><small>Date estimée</small><b id="tk-d"></b></div><div><small>Vous recevez, hors frais</small><b>100 000 F</b></div></div></section>
  <section class="x-rail" id="atouts"><div class="x-track"><div class="x-intro">${title('Tout se passe dans votre poche')}<p>Faites défiler.</p></div>
    ${[['Payer','Validez la cotisation sur votre téléphone.','<i>10 000 F</i><i>Flooz</i><i class="on">Confirmé</i>'],['Suivre','Voyez les échéances payées, à venir ou en retard.',Array.from({length:12},(_,i)=>`<i class="${i<7?'on':''}">${i+1}</i>`).join('')],['Protéger','Les membres voient les noms, pas les montants.','<i>Ama</i><i>•••••</i><i>Kossi</i><i>•••••</i>'],['Recevoir','Reversement automatique après configuration, ou manuel.','<i class="on">100 000 F</i><i>Vers votre numéro</i>'],['Exporter','Reçus à partager et historique en CSV.','<i>Reçu</i><i>CSV</i><i>WhatsApp</i>']].map(([t,p,u],i)=>`<article><div class="x-ui u${i}">${u}</div><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></section>
  <section class="x-sec">${title('Calculez votre épargne')}
    <div class="x-sim"><div><label>Cotisation <b id="va"></b><input type="range" id="sa" min="1000" max="100000" step="1000" value="10000"></label><label>Nombre d’échéances <b id="vn"></b><input type="range" id="sn" min="2" max="24" value="12"></label><a class="btn" id="wa" target="_blank" rel="noopener">Partager sur WhatsApp</a></div><div><small>Total épargné, hors frais</small><strong id="total"></strong><div class="x-graph"></div></div></div></section>
  <section class="x-sec" id="etapes">${title('Quatre gestes, c’est tout')}<div class="x-fan">${[['Inscrivez-vous','Nom, numéro et opérateur.'],['Entrez le code','Reçu de votre organisateur.'],['Cotisez','Chaque semaine ou chaque mois.'],['Recevez','Sur votre numéro mobile money.']].map(([t,p],i)=>`<article><b>${i+1}</b><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></section>
  <section class="x-sec" id="application">${title('Emportez-la partout')}<div class="x-get">${where.map(([k,t,p,btn])=>`<article><h3>${t}</h3><p>${p}</p>${btn}</article>`).join('')}</div></section>
  <section class="x-sec x-faq" id="questions">${title('Vos questions')}${[['Qui détient l’argent ?','L’organisateur, sur son compte SasPay.'],['Les autres voient-ils mes montants ?','Non. L’organisateur voit tout, les membres seulement les noms.'],['Puis-je payer en espèces ?','Oui. L’organisateur enregistre la cotisation.'],['Un reversement peut-il échouer ?','Oui. Il apparaît comme échoué et peut être relancé.']].map(([q,a])=>`<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
  <section class="x-end">${title('Votre tour arrive')}<a class="btn main" href="#${go}">${cta}</a></section>
  <footer><img src="img/logo-t.png" alt="COOPEC-NET"><p>Coopérative d’épargne. Lomé, Togo.</p><a href="#register">Créer un compte</a><a href="#login">Se connecter</a></footer></div>`;

  const q=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
  const sim=()=>{const a=+q('#sa').value,n=+q('#sn').value;q('#va').textContent=F(a);q('#vn').textContent=n;q('#total').textContent=F(a*n);q('.x-graph').innerHTML=Array.from({length:n},(_,i)=>`<i style="height:${(i+1)/n*100}%" title="${F(a*(i+1))}"></i>`).join('');q('#wa').href='https://wa.me/?text='+encodeURIComponent(`Ma tontine : ${n} cotisations de ${F(a)}, soit ${F(a*n)} hors frais. ${location.origin}`)};
  q('#sa').oninput=q('#sn').oninput=sim;sim();
  const ring=q('.x-ring');
  const seat=(i,move)=>{all('[data-s]').forEach(b=>b.classList.toggle('on',+b.dataset.s===i));const d=new Date();d.setDate(d.getDate()+7*(i+1));q('#tk-n').textContent=`${i+1} sur 10`;q('#tk-d').textContent=D(d);if(move){gsap.to(ring,{'--r':`${180-i*36}deg`,duration:still?0:1.2,ease:'power3.inOut',overwrite:true});if(!still){gsap.fromTo(q('.x-scene'),{scale:1},{scale:1.16,duration:.7,yoyo:true,repeat:1,ease:'power2.inOut'});gsap.fromTo(q('.x-ticket'),{rotateX:-90},{rotateX:0,duration:.9,delay:.5,ease:'back.out(1.6)'})}}};
  all('[data-s]').forEach(b=>b.onclick=()=>seat(+b.dataset.s,true));seat(0);
  if(still)return;
  if(!sessionStorage.intro){sessionStorage.intro=1;document.body.insertAdjacentHTML('beforeend','<div class="x-load" aria-hidden="true"><img src="img/logo-t.png" alt=""></div>');const l=document.body.lastElementChild;gsap.timeline({onComplete:()=>l.remove()}).from(l.firstChild,{scale:.4,opacity:0,duration:.6,ease:'back.out(2)'}).to(l,{yPercent:-100,duration:.8,ease:'expo.inOut'},'+=.3')}

  // Particules dorées reliées, réactives à la souris.
  const c=q('canvas'),g=c.getContext('2d'),m={x:-999,y:-999};
  const size=()=>{c.width=c.offsetWidth;c.height=c.offsetHeight};size();
  const dots=Array.from({length:innerWidth<700?30:70},()=>({x:Math.random()*c.width,y:Math.random()*c.height,a:Math.random()-.5,b:Math.random()-.5}));
  const draw=()=>{if(!c.isConnected)return;g.clearRect(0,0,c.width,c.height);g.fillStyle='#d5ad4f';dots.forEach((p,i)=>{p.x=(p.x+p.a*.5+c.width)%c.width;p.y=(p.y+p.b*.5+c.height)%c.height;g.fillRect(p.x,p.y,2,2);for(const o of [...dots.slice(i+1),m]){const l=Math.hypot(p.x-o.x,p.y-o.y);if(l<120){g.strokeStyle=`rgba(213,173,79,${.35*(1-l/120)})`;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(o.x,o.y);g.stroke()}}});requestAnimationFrame(draw)};draw();
  q('.x-hero').onpointermove=e=>{const r=c.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top;gsap.to(q('.x-phone'),{rotateY:(e.clientX/innerWidth-.5)*16,rotateX:(.5-e.clientY/innerHeight)*10,duration:.8})};

  hctx=gsap.context(()=>{
    const on=(t,x={})=>({trigger:t,start:'top 85%',...x});
    gsap.timeline().from('.x-copy .w>span',{yPercent:120,rotate:8,stagger:.07,duration:1,ease:'expo.out'}).from('.x-copy p,.x-copy>div',{y:30,opacity:0,stagger:.12},'-=.6').from('.x-phone>img',{y:400,rotate:12,duration:1.4,ease:'expo.out'},.2).from('.x-pop',{scale:0,stagger:.25,ease:'back.out(2)'},'-=.4');
    gsap.to('.x-pop',{y:-12,duration:2,yoyo:true,repeat:-1,stagger:.7,ease:'sine.inOut'});
    gsap.to('.x-bar',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
    all('.x-tapes>div').forEach(t=>gsap.fromTo(t.firstChild,{xPercent:t.dataset.d>0?-30:0},{xPercent:t.dataset.d>0?0:-30,ease:'none',scrollTrigger:{trigger:'.x-tapes',start:'top bottom',end:'+=1400',scrub:.5}}));
    gsap.fromTo('.x-read .w>span',{opacity:.12},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'.x-read',start:'top 75%',end:'bottom 60%',scrub:true}});
    all('h2.x-h').forEach(h=>gsap.from(h.querySelectorAll('.w>span'),{yPercent:120,rotate:8,stagger:.06,duration:.9,ease:'expo.out',scrollTrigger:on(h)}));
    gsap.fromTo(ring,{'--r':'-200deg',scale:.5},{'--r':'180deg',scale:1,ease:'power2.out',duration:2,scrollTrigger:on('.x-scene')});
    const rail=q('.x-track');
    gsap.matchMedia().add('(min-width:861px)',()=>{gsap.to(rail,{x:()=>-(rail.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'.x-rail',pin:true,scrub:.6,start:'top top',end:()=>'+='+(rail.scrollWidth-innerWidth),invalidateOnRefresh:true}})});
    all('.x-ui').forEach(u=>gsap.to(u.children,{y:-8,scale:1.05,stagger:{each:.18,repeat:-1,yoyo:true},duration:.6,ease:'sine.inOut'}));
    gsap.from('.x-sim>div',{x:i=>i?120:-120,opacity:0,duration:1,ease:'expo.out',scrollTrigger:on('.x-sim')});
    gsap.from('.x-fan article',{x:i=>(1.5-i)*260,rotate:i=>(i-1.5)*14,rotateY:180,duration:1.3,stagger:.12,ease:'expo.out',scrollTrigger:on('.x-fan')});
    ['.x-get article','.x-faq details'].forEach(s=>gsap.from(s,{y:80,rotateX:-40,opacity:0,stagger:.12,duration:.9,ease:'power3.out',scrollTrigger:on(q(s))}));
    gsap.from('.x-end .btn,footer>*',{scale:.6,opacity:0,stagger:.08,ease:'back.out(2)',scrollTrigger:on('.x-end .btn',{start:'top 95%'})});
  },view);
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
}
