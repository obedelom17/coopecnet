// Deuxième lecture des références : rideau, points d’intérêt, carrousel, carte 3D, aperçu au survol, braises, son.
const ZONES=['Lome','Porto-Novo','Abidjan','Dakar','Ouagadougou','Bamako','Douala'];
let sound=false,audio,clock;
const ding=()=>{if(!sound)return;audio||=new AudioContext();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=660;g.gain.setValueAtTime(.06,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.5);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.5)};
const ribbons='<svg class="ribbons" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 150C300 220 500 20 800 90S1100 40 1200 10"/><path pathLength="1" d="M0 180C350 240 560 60 820 120S1100 90 1200 50"/></svg>';
function addMore(view,calm){
  const q=s=>view.querySelector(s),all=s=>[...view.querySelectorAll(s)];
  q('.tabs').insertAdjacentHTML('beforebegin','<section class="curtain" data-a="5"><div><h2>Côté membres</h2><small>Trois moments, une même trace</small><i></i><i></i></div></section>');
  all('.tabs figure').forEach((f,i)=>f.insertAdjacentHTML('beforeend',[[[52,55,'Paiement validé sur le téléphone']],[[48,42,'Retards visibles immédiatement'],[30,72,'Espèces notées à la main']],[[50,58,'Reversement vers le numéro']]][i].map(([x,y,t])=>`<button class="spot" style="left:${x}%;top:${y}%" aria-label="${t}"><span>${t}</span></button>`).join('')));
  q('.globe-grid>div:last-child').insertAdjacentHTML('beforeend','<div class="city" aria-live="polite"></div>');
  q('.globe').insertAdjacentHTML('afterbegin',ribbons);
  q('.globe').insertAdjacentHTML('afterend',`<section class="who x-sec" data-a="5">${head2('Pour qui','Qui cotise ensemble')}<div class="who-nav"><button data-dir="-1" aria-label="Précédent">←</button><button data-dir="1" aria-label="Suivant">→</button></div><div class="who-track">${[['05','Commerçants','Une cotisation par semaine.'],['02','Familles','Préparer une rentrée, une fête.'],['04','Associations','Un tour pour chaque membre.'],['08','Collègues','Un rythme mensuel.'],['09','Équipes mobiles','Payer depuis n’importe où.'],['06','Coopératives','Plusieurs groupes à suivre.']].map(([n,t,p])=>`<article><img src="img/${n}.webp" alt="" loading="lazy"><div><h3>${t}</h3><p>${p}</p></div></article>`).join('')}</div></section>
  <section class="card3d x-sec" data-a="5">${ribbons}${head2('Votre place','Une carte à votre nom')}<div class="mcard"><div><img src="img/logo-t.png" alt="COOPEC-NET"><b id="cf">Tontine tournante</b><strong id="cn">Votre nom</strong><small>Aperçu, sans valeur</small></div></div><input id="cname" maxlength="28" placeholder="Écrivez votre nom" aria-label="Votre nom"><div class="x-chips">${['Tontine tournante','Tontine épargne'].map((t,i)=>`<button class="${i?'':'on'}" data-form="${t}">${t}</button>`).join('')}</div></section>
  <section class="menu x-sec" data-a="5">${head2('La carte','Tout ce que vous pouvez faire')}<ul>${[['05','Cotiser','Mobile money'],['08','Suivre','Échéancier'],['04','Inviter','Code et WhatsApp'],['07','Recevoir','Reversement'],['02','Prouver','Reçu et historique']].map(([n,t,p])=>`<li data-img="${n}"><h3>${t}</h3><span>${p}</span></li>`).join('')}</ul><img class="peek" alt="" aria-hidden="true"></section>`);
  q('.door').insertAdjacentHTML('beforeend','<canvas class="sparks" aria-hidden="true"></canvas>');
  q('.x').insertAdjacentHTML('beforeend',`<button class="snd" aria-pressed="${sound}">Son ${sound?'activé':'coupé'}</button>`);
  q('.snd').onclick=e=>{sound=!sound;e.target.textContent='Son '+(sound?'activé':'coupé');e.target.setAttribute('aria-pressed',sound);ding()};
  // Fiche ville : distance depuis Lomé et heure locale
  const km=([,a,b])=>{const r=Math.PI/180,[,c,d]=CITIES[0];return Math.round(6371*Math.acos(Math.min(1,Math.sin(a*r)*Math.sin(c*r)+Math.cos(a*r)*Math.cos(c*r)*Math.cos((b-d)*r)))/10)*10};
  let city=0;const info=()=>{const el=q('.city');if(!el)return clearInterval(clock);el.innerHTML=`<b>${CITIES[city][0]}</b><span>${city?km(CITIES[city])+' km de Lomé':'Point de départ'}</span><strong>${new Date().toLocaleTimeString('fr-FR',{timeZone:'Africa/'+ZONES[city],hour:'2-digit',minute:'2-digit'})}</strong>`};
  clearInterval(clock);clock=setInterval(info,15000);info();
  all('[data-city]').forEach(b=>b.addEventListener('click',()=>{city=+b.dataset.city;info();ding()}));
  all('[data-dir]').forEach(b=>b.onclick=()=>q('.who-track').scrollBy({left:b.dataset.dir*360,behavior:'smooth'}));
  q('#cname').oninput=e=>q('#cn').textContent=e.target.value||'Votre nom';
  all('[data-form]').forEach(b=>b.onclick=()=>{q('#cf').textContent=b.dataset.form;all('[data-form]').forEach(x=>x.classList.toggle('on',x===b));ding();if(!calm)gsap.fromTo('.mcard>div',{rotateY:0},{rotateY:360,duration:1.2,ease:'power3.inOut'})});
  const card=q('.mcard');card.onpointermove=e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;card.style.cssText=`--rx:${(.5-y)*18}deg;--ry:${(x-.5)*24}deg;--gx:${x*100}%;--gy:${y*100}%`};card.onpointerleave=()=>card.style.cssText='';
  const peek=q('.peek');all('.menu li').forEach(l=>{l.onpointerenter=()=>{peek.src=`img/${l.dataset.img}.webp`;peek.classList.add('on')};l.onpointerleave=()=>peek.classList.remove('on');l.onpointermove=e=>{const r=q('.menu').getBoundingClientRect();peek.style.translate=`${e.clientX-r.left+24}px ${e.clientY-r.top-90}px`}});
  // Braises dorées
  const c=q('.sparks'),g=c.getContext('2d'),P=Array.from({length:70},()=>[Math.random(),Math.random(),Math.random()*2+.5,Math.random()*.0025+.001]);
  if(!calm)(function draw(t){if(!c.isConnected)return;requestAnimationFrame(draw);const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(c.width!==c.clientWidth){c.width=c.clientWidth;c.height=c.clientHeight}g.clearRect(0,0,c.width,c.height);for(const p of P){p[1]=(p[1]-p[3]+1)%1;g.fillStyle=`rgba(240,205,120,${p[1]*.9})`;g.beginPath();g.arc((p[0]+Math.sin(t/900+p[2]*9)*.012)*c.width,p[1]*c.height,p[2],0,7);g.fill()}})(0);
}
function animateMore(view){
  gsap.timeline({scrollTrigger:{trigger:'.curtain',start:'top top',end:'bottom bottom',scrub:.6}}).to('.curtain i:first-of-type',{xPercent:-101,duration:1},.3).to('.curtain i:last-of-type',{xPercent:101,duration:1},.3).fromTo('.curtain h2',{scale:1.5},{scale:1,duration:1.3},0);
  gsap.utils.toArray('.ribbons path',view).forEach(p=>gsap.fromTo(p,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:p.closest('section'),start:'top 80%',end:'center center',scrub:true}}));
  gsap.from('.who-track article',{x:300,rotateY:-30,opacity:0,transformPerspective:1000,stagger:.1,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:'.who-track',start:'top 85%'}});
  gsap.from('.mcard',{rotateX:70,y:120,scale:.7,opacity:0,transformPerspective:1200,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'.mcard',start:'top 90%'}});
  gsap.from('.menu li',{x:-80,opacity:0,stagger:.08,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.menu ul',start:'top 85%'}});
}
