// Mouvement, thème, palette de commandes
gsap.registerPlugin(ScrollTrigger);
let ctx,last='';
function motion(){
  const key=location.hash+view.firstElementChild?.className;if(key===last||view.querySelector('.sk'))return;last=key;
  ctx?.revert();if(calm)return;
  ctx=gsap.context(()=>{
    if(view.querySelector('.l-hero')){
      gsap.from('.l-text>*',{y:50,opacity:0,stagger:.12,duration:1,ease:'expo.out'});
      gsap.utils.toArray('.l-bento article,.l-steps li,.l-two article,.l-get article,.l-end div').forEach(e=>gsap.from(e,{y:60,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:e,start:'top 90%'}}));
      gsap.utils.toArray('.l-bento img,.l-end img').forEach(e=>gsap.fromTo(e,{scale:1.18},{scale:1,ease:'none',scrollTrigger:{trigger:e,start:'top bottom',end:'bottom top',scrub:true}}));
    }else{
      gsap.from('.head>*',{x:-30,opacity:0,stagger:.08,duration:.7,ease:'power3.out'});
      gsap.from('tbody tr,.people span,.split form>*',{y:18,opacity:0,stagger:.04,duration:.5,delay:.2,clearProps:'all'});
    }
  },view);
}
function extras(){
  const k=view.querySelector('.cols');
  if(!k||view.querySelector('.donut')||!me||!$('.bars'))return;
  const m=me.tontines.filter(t=>t.is_member),p=Math.round(100*m.reduce((a,t)=>a+t.paid,0)/Math.max(1,m.reduce((a,t)=>a+t.periods,0)));
  k.insertAdjacentHTML('beforeend',`<div class="card donut"><h3>Progression globale</h3><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="v" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${p} 100"/></svg><strong>${p} %</strong><small>des cotisations payées</small></div>`);
  if(!calm)gsap.from('.donut .v',{strokeDasharray:'0 100',duration:1.4,ease:'power3.inOut'});
}
new MutationObserver(()=>{motion();extras()}).observe(view,{childList:true});motion();
const theme=t=>{document.documentElement.dataset.theme=t;localStorage.theme=t};
theme(localStorage.theme||'light');
const cmds=[['Tableau de bord','#space'],['Mes tontines','#tontines'],['Échéancier','#plan'],['Historique','#history'],['Alertes','#alerts'],['Profil','#profile'],['Changer de thème',''],['Se déconnecter','out']];
document.body.insertAdjacentHTML('beforeend','<button id="kbtn">Rechercher <kbd>Ctrl K</kbd></button><dialog id="pal"><input placeholder="Aller à…" aria-label="Commande"><div></div></dialog>');
const pal=$('#pal'),pi=pal.querySelector('input'),pl=pal.querySelector('div');
const fill=()=>pl.innerHTML=[...cmds,...(me?.tontines||[]).map(t=>[t.name,'#t/'+t.id])].filter(c=>c[0].toLowerCase().includes(pi.value.toLowerCase())).map(([l,h])=>`<button data-h="${h}">${esc(l)}</button>`).join('');
const exec=b=>{if(!b)return;pal.close();const h=b.dataset.h;if(!h)theme(document.documentElement.dataset.theme==='dark'?'light':'dark');else if(h==='out')logout();else location.hash=h};
const openPal=()=>{if(!token||pal.open)return;pi.value='';fill();pal.showModal()};
$('#kbtn').onclick=openPal;pi.oninput=fill;pl.onclick=e=>exec(e.target.closest('button'));pi.onkeydown=e=>e.key==='Enter'&&exec(pl.firstChild);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();openPal()}});
// Image d’en-tête selon la page
const tag=()=>view.dataset.p=location.hash.slice(1).split('/')[0];
addEventListener('hashchange',tag);tag();
