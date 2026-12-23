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
  <section class="x-hero hx"><div class="x-bg"></div>
    <div class="x-copy"><h1 class="x-h">${words('Épargnez ensemble. Recevez à votre tour.')}</h1><p>Cotisez par mobile money et suivez chaque échéance de votre tontine.</p><div>${hero}</div></div>
    <div class="x-phone"><img src="img/main.webp" alt="Application COOPEC-NET sur téléphone"><p class="x-pop a">Cotisation confirmée<b>+ 15 000 F</b></p><p class="x-pop b">Prochaine échéance<b>Vendredi</b></p></div>
  </section>
  <div class="x-tapes">${[1,-1].map(d=>`<div data-d="${d}"><span>${ops.repeat(4)}</span></div>`).join('')}</div>
  <section class="x-read"><p>${words('Plus de cahier perdu. Plus de calcul contesté. Chaque franc versé laisse une trace, chaque membre connaît sa date, chaque reçu reste dans votre poche.')}</p></section>
  <section class="x-iris"><img src="img/iris.webp" alt="">${['Cotisez en 10 secondes.','Chaque franc est horodaté.','Votre tour est planifié.'].map(t=>`<p>${t}</p>`).join('')}</section>
  <section class="x-table" id="formules">${title('Choisissez votre tour')}<p>Touchez un fauteuil. Exemple à 10 membres.</p>
    <div class="x-chips">${[5000,10000,25000,50000].map(a=>`<button data-a="${a}">${F(a)}</button>`).join('')}<button data-f="7">Hebdo</button><button data-f="30">Mensuel</button></div>
    <div class="x-scene"><div class="x-cam"><img src="img/table.webp" alt="Table ronde à dix fauteuils">${[[44.4,10.9],[59.3,16.3],[71.6,30.4],[74.9,52.2],[64.4,75.0],[44.6,81.5],[24.3,75.0],[13.8,52.2],[17.5,30.9],[29.6,16.7]].map(([x,y],i)=>`<button style="left:${x}%;top:${y}%" data-s="${i}" aria-label="Tour ${i+1}">${i+1}</button>`).join('')}<div class="x-pot"><small>Cagnotte</small><b id="pot"></b></div></div></div>
    <div class="x-ticket" aria-live="polite"><div><small>Votre tour</small><b id="tk-n"></b></div><div><small>Date estimée</small><b id="tk-d"></b></div><div><small>Montant, hors frais</small><b id="tk-a"></b></div><button id="rc">Voir un reçu</button></div></section>
  <section class="x-rail" id="atouts"><div class="x-track"><div class="x-intro">${title('Tout se passe dans votre poche')}<p>Faites défiler.</p></div>
    ${[['Payer','Validez la cotisation sur votre téléphone.','<i>10 000 F</i><i>Flooz</i><i class="on">Confirmé</i>'],['Suivre','Voyez les échéances payées, à venir ou en retard.',Array.from({length:12},(_,i)=>`<i class="${i<7?'on':''}">${i+1}</i>`).join('')],['Protéger','Les membres voient les noms, pas les montants.','<i>Ama</i><i>•••••</i><i>Kossi</i><i>•••••</i>'],['Recevoir','Reversement automatique après configuration, ou manuel.','<i class="on">100 000 F</i><i>Vers votre numéro</i>'],['Exporter','Reçus à partager et historique en CSV.','<i>Reçu</i><i>CSV</i><i>WhatsApp</i>']].map(([t,p,u],i)=>`<article>${i===2?'<img class="x-meca" src="img/meca.webp" alt="Mécanisme de sécurité">':''}<div class="x-ui u${i}">${u}</div><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></section>
  <section class="x-sec x-simw" id="simulateur">${title('Calculez votre épargne')}
    <div class="x-sim"><div><label>Cotisation <b id="va"></b><input type="range" id="sa" min="1000" max="100000" step="500" value="10000"></label><label>Échéances par cycle <b id="vn"></b><input type="range" id="sn" min="2" max="24" value="12"></label><label>Cycles <b id="vc"></b><input type="range" id="sc" min="1" max="5" value="1"></label><label>Quel montant voulez-vous atteindre ?<input type="number" id="goal" min="1000" placeholder="500000"></label><p id="need" aria-live="polite"></p><a class="btn" id="wa" target="_blank" rel="noopener">Partager sur WhatsApp</a></div>
    <div><small>Total épargné, hors frais</small><strong id="total"></strong><svg class="x-graph" viewBox="0 0 400 160" preserveAspectRatio="none" role="img" aria-label="Croissance de l’épargne"></svg><table><tr><th></th><th>Cash</th><th>COOPEC-NET</th></tr>${[['Trace datée','Cahier','Automatique'],['Reçu','Papier','Numérique'],['Montants','Visibles','Privés']].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div></div></section>
  <section class="x-sec" id="etapes">${title('Quatre gestes, c’est tout')}<div class="x-fan">${[['Inscrivez-vous','Nom, numéro et opérateur.'],['Entrez le code','Reçu de votre organisateur.'],['Cotisez','Chaque semaine ou chaque mois.'],['Recevez','Sur votre numéro mobile money.']].map(([t,p],i)=>`<article tabindex="0"><div class="x-flip"><div><img src="img/0${[4,5,2,7][i]}.webp" alt=""><h3>${t}</h3></div><div><b>${i+1}</b><p>${p}</p></div></div></article>`).join('')}</div></section>
  <section class="x-sec" id="application">${title('Emportez-la partout')}<div class="x-get">${where.map(([k,t,p,btn])=>`<article><h3>${t}</h3><p>${p}</p>${btn}</article>`).join('')}</div></section>
  <section class="x-sec x-faq" id="questions">${title('Vos questions')}${[['Qui détient l’argent ?','L’organisateur, sur son compte SasPay.'],['Les autres voient-ils mes montants ?','Non. L’organisateur voit tout, les membres seulement les noms.'],['Puis-je payer en espèces ?','Oui. L’organisateur enregistre la cotisation.'],['Un reversement peut-il échouer ?','Oui. Il apparaît comme échoué et peut être relancé.']].map(([q,a])=>`<details name="faq"><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
  <section class="x-end"><img src="img/baobab.webp" alt="">${title('Votre tour arrive')}<a class="btn main" href="#${go}">${cta}</a></section>
  <footer><img src="img/logo-t.png" alt="COOPEC-NET"><p>Coopérative d’épargne. Lomé, Togo.</p><a href="#register">Créer un compte</a><a href="#login">Se connecter</a></footer></div>`;

  const q=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
  const sim=()=>{const a=+q('#sa').value,n=+q('#sn').value,c=+q('#sc').value,m=n*c;q('#va').textContent=F(a);q('#vn').textContent=n;q('#vc').textContent=c;q('#total').textContent=F(a*m);
    const w=400/m,pts=Array.from({length:m},(_,i)=>[(i+.5)*w,150-(i+1)/m*135]);
    q('.x-graph').innerHTML=pts.map(([x,y])=>`<rect x="${x-w*.3}" y="${y}" width="${w*.6}" height="${160-y}"/>`).join('')+`<path d="M${pts.join(' L')}" pathLength="1"/>`;
    const g=+q('#goal').value;q('#need').textContent=g>0?`Cotisation conseillée : ${F(Math.ceil(g/m/100)*100)} sur ${m} échéances.`:'';
    q('#wa').href='https://wa.me/?text='+encodeURIComponent(`COOPEC-NET\n${m} cotisations de ${a.toLocaleString('fr-FR')} F\nTotal : ${(a*m).toLocaleString('fr-FR')} F, hors frais\n${location.origin}`)};
  q('#sa').oninput=q('#sn').oninput=q('#sc').oninput=q('#goal').oninput=sim;sim();
  let amount=10000,freq=7,cur=0;
  const seat=(i,move)=>{cur=i;all('[data-s]').forEach(b=>b.classList.toggle('on',+b.dataset.s===i));all('[data-a],[data-f]').forEach(b=>b.classList.toggle('on',+b.dataset.a===amount||+b.dataset.f===freq));const d=new Date();freq===7?d.setDate(d.getDate()+7*(i+1)):d.setMonth(d.getMonth()+i+1);q('#tk-n').textContent=`${i+1} sur 10`;q('#tk-d').textContent=D(d);q('#tk-a').textContent=q('#pot').textContent=F(amount*10);
    if(move&&!still){const b=q(`[data-s="${i}"]`);gsap.to(q('.x-cam'),{scale:1.18,xPercent:(50-parseFloat(b.style.left))*.18,yPercent:(50-parseFloat(b.style.top))*.18,duration:1,ease:'power3.inOut',overwrite:true});gsap.fromTo(q('.x-ticket'),{rotateX:-80},{rotateX:0,duration:.9,ease:'expo.out'})}};
  all('[data-s]').forEach(b=>b.onclick=()=>seat(+b.dataset.s,true));all('[data-a]').forEach(b=>b.onclick=()=>{amount=+b.dataset.a;seat(cur,true)});all('[data-f]').forEach(b=>b.onclick=()=>{freq=+b.dataset.f;seat(cur,true)});seat(0);
  q('#rc').onclick=()=>receipt({kind:'Cotisation',id:'SPECIMEN',amount,name:'Exemple (spécimen sans valeur)',created_at:new Date(),status:'paid',method:'Flooz'});
  all('.x-fan article').forEach(c=>c.onclick=()=>c.classList.toggle('flip'));
  const end=q('.x-end .btn');end.onpointermove=e=>{if(still)return;const r=end.getBoundingClientRect();gsap.to(end,{x:(e.clientX-r.left-r.width/2)*.15,y:(e.clientY-r.top-r.height/2)*.3,duration:.4})};end.onpointerleave=()=>gsap.to(end,{x:0,y:0});
  const chapters=[['.x-hero','Accueil'],['.x-read','Manifeste'],['.x-table','Cercle'],['.x-rail','Fonctionnalités'],['.x-simw','Simulateur'],['#etapes','Étapes'],['.x-end','Rejoindre']];
  view.querySelector('.x').insertAdjacentHTML('afterbegin','<span class="x-chap">01 — Accueil</span>');
  all('.x-read .w').forEach(w=>/trace|date|poche/.test(w.textContent)&&w.classList.add('gold'));
  if(still)return;
  if(!sessionStorage.intro){sessionStorage.intro=1;document.body.insertAdjacentHTML('beforeend','<div class="x-load" aria-hidden="true"><i></i><i></i><img src="img/logo-t.png" alt=""></div>');const l=document.body.lastElementChild,[x,y,logo]=l.children;gsap.timeline({onComplete:()=>l.remove()}).from(logo,{opacity:0,y:20,duration:.7,ease:'expo.out'}).to(logo,{opacity:0,duration:.3},'+=.3').to(x,{clipPath:'inset(0 100% 0 0)',duration:1,ease:'expo.inOut'}).to(y,{clipPath:'inset(0 0 0 100%)',duration:1,ease:'expo.inOut'},'<')}
  q('.x-hero').onpointermove=e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;gsap.to(q('.x-bg'),{x:x*-24,duration:1.2});gsap.to(q('.x-phone'),{rotateY:x*16,rotateX:-y*10,duration:.8})};
  hctx=gsap.context(()=>{
    const on=(t,x={})=>({trigger:t,start:'top 85%',...x});
    gsap.timeline().from('.x-copy .w>span',{yPercent:120,rotate:8,stagger:.07,duration:1,ease:'expo.out'}).from('.x-copy p,.x-copy>div',{y:30,opacity:0,stagger:.12},'-=.6').from('.x-phone>img',{y:400,rotate:12,duration:1.4,ease:'expo.out'},.2).from('.x-pop',{scale:0,stagger:.25,ease:'back.out(2)'},'-=.4');
    gsap.to('.x-pop',{y:-12,duration:2,yoyo:true,repeat:-1,stagger:.7,ease:'sine.inOut'});
    gsap.to('.x-bar',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
    all('.x-tapes>div').forEach(t=>gsap.fromTo(t.firstChild,{xPercent:t.dataset.d>0?-30:0},{xPercent:t.dataset.d>0?0:-30,ease:'none',scrollTrigger:{trigger:'.x-tapes',start:'top bottom',end:'+=1400',scrub:.5}}));
    gsap.fromTo('.x-read .w>span',{opacity:.12},{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'.x-read',start:'top 75%',end:'bottom 60%',scrub:true}});
    all('h2.x-h').forEach(h=>gsap.from(h.querySelectorAll('.w>span'),{yPercent:120,rotate:8,stagger:.06,duration:.9,ease:'expo.out',scrollTrigger:on(h)}));
    gsap.to('.x-bg',{scale:1.18,yPercent:14,ease:'none',scrollTrigger:{trigger:'.x-hero',start:'top top',end:'bottom top',scrub:true}});
    const tl=gsap.timeline({scrollTrigger:{trigger:'.x-iris',pin:true,scrub:.6,start:'top top',end:'+=2200'}});
    all('.x-iris p').forEach(p=>tl.fromTo(p,{opacity:0,y:50},{opacity:1,y:0,duration:.6}).to(p,{opacity:0,y:-50,duration:.6},'+=.4'));
    tl.fromTo('.x-iris img',{rotate:0,scale:1},{rotate:48,scale:3.4,ease:'power1.in',duration:tl.duration()},0).to('.x-iris img',{opacity:0,duration:.8},'-=.8');
    chapters.forEach(([sel,name],i)=>ScrollTrigger.create({trigger:sel,refreshPriority:-1,start:'top 50%',end:'bottom 50%',onToggle:t=>t.isActive&&(q('.x-chap').textContent=`0${i+1} — ${name}`)}));
    gsap.fromTo('.x-meca',{objectPosition:'20% 50%'},{objectPosition:'80% 50%',ease:'none',scrollTrigger:{trigger:'.x-rail',start:'top bottom',end:'+=2000',scrub:true}});
    gsap.fromTo('.x-end>img',{scale:1},{scale:1.2,ease:'none',scrollTrigger:{trigger:'.x-end',start:'top bottom',end:'bottom top',scrub:true}});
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
