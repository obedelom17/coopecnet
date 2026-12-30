// Accueil : le texte flotte, le monde 3D raconte.
let io;const leave=()=>{io?.disconnect();io=null};addEventListener('hashchange',leave);
function renderHome({go,cta,hero,where}){
  leave();
  const act=(shape,x,d,id,side,kicker,h,p,extra='')=>`<section class="act ${side}" data-shape="${shape}" data-x="${x}" data-d="${d}" ${id?`id="${id}"`:''}><div class="say"><span>${kicker}</span><h2>${h}</h2><p>${p}</p>${extra}</div></section>`;
  view.innerHTML=`<div class="w">
  <section class="act center open" data-shape="knot" data-x="0" data-d="15"><div class="say"><h1>L’argent circule.<br><em>La confiance reste.</em></h1><p>La tontine COOPEC-NET, par mobile money.</p><div class="go">${hero}</div></div><i class="cue">Défilez</i></section>
  ${act('text',0,13,'','low','Le principe','Ensemble, à tour de rôle','Un montant fixé, un rythme choisi, une date connue.')}
  ${act('circle',3.1,12,'formules','left','Le cercle','Dix places autour du même engagement','Tournante : un membre reçoit à chaque tour. Épargne : chacun récupère ses cotisations.')}
  ${act('pot',-3,12,'atouts','right','La calebasse','Chaque franc a une trace','Versements datés, reçus, rappels. Les membres ne voient pas vos montants.')}
  ${act('africa',3,11,'etapes','left','Depuis Lomé','Togo, Bénin, Côte d’Ivoire, Sénégal, Burkina, Mali, Cameroun','Créez votre compte, entrez le code du groupe, cotisez, recevez.')}
  ${act('galaxy',-5.2,18,'organisateur','right','L’organisateur','Tout le groupe en orbite','Créer, inviter, suivre les retards, noter les espèces, lancer les reversements, annoncer.')}
  ${act('tree',3,12,'application','left','Dans votre poche','Une application sur chaque écran','Android, iPhone ou ordinateur.',`<div class="x-get">${where.map(([k,t,p,btn])=>`<article><h3>${t}</h3>${btn}</article>`).join('')}</div>`)}
  <section class="act center faq" data-shape="galaxy" data-d="18" id="questions"><div class="say"><h2>Vos questions</h2>${[['Qui détient l’argent ?','L’organisateur, sur son compte SasPay.'],['Qui voit mes montants ?','Vous et l’organisateur.'],['Et les espèces ?','L’organisateur les enregistre.'],['Un reversement échoue ?','Il est signalé, puis relancé.']].map(([q,a])=>`<details name="f"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  <section class="act end" data-shape="rings" data-x="0" data-d="12"><div class="say"><h2>Entrez dans le cercle.</h2><a class="btn main" href="#${go}">${cta}</a><small>COOPEC-NET, coopérative d’épargne, Lomé</small></div></section></div>`;
  view.querySelectorAll('.act').forEach((s,i)=>s.dataset.theme=i%2?'light':'dark');
  io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.35});view.querySelectorAll('.act').forEach(s=>io.observe(s));
}
