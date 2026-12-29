// Mouvement, thème, palette de commandes
gsap.registerPlugin(ScrollTrigger);
gsap.config({nullTargetWarn:false});
let ctx,last='';
function motion(){
  const key=location.hash+view.firstElementChild?.className;if(key===last||view.querySelector('.sk'))return;last=key;
  ctx?.revert();if(calm)return;
  ctx=gsap.context(()=>{
    if(view.querySelector('.hx')){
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
const fill=()=>pl.innerHTML=[...cmds,...(me?.tontines||[]).map(t=>[t.name,'#t/'+t.id]),...(me?.history||[]).slice(0,20).map((h,i)=>[`Reçu ${h.name} ${D(h.created_at)}`,'r'+i]),['Masquer / afficher les montants','eye']].filter(c=>c[0].toLowerCase().includes(pi.value.toLowerCase())).map(([l,h])=>`<button data-h="${h}">${esc(l)}</button>`).join('');
const exec=b=>{if(!b)return;pal.close();const h=b.dataset.h;if(!h)theme(document.documentElement.dataset.theme==='dark'?'light':'dark');else if(h==='out')logout();else if(h==='eye')$('#eye-all').click();else if(h[0]==='r')receipt(me.history[h.slice(1)]);else location.hash=h};
const seenT=new Set();
const members=async()=>{for(const t of me?.tontines||[]){if(seenT.has(t.id))continue;seenT.add(t.id);try{for(const m of (await api('tontine/'+t.id)).members)cmds.push([`${m.name} · ${t.name}`,'#t/'+t.id])}catch{seenT.delete(t.id)}}if(pal.open)fill()};
const openPal=()=>{if(!token||pal.open)return;pi.value='';fill();pal.showModal();members()};
addEventListener('hashchange',()=>{if(!token){cmds.splice(8);seenT.clear()}});
$('#kbtn').onclick=openPal;pi.oninput=fill;pl.onclick=e=>exec(e.target.closest('button'));pi.onkeydown=e=>e.key==='Enter'&&exec(pl.firstChild);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();openPal()}});
// Image d’en-tête selon la page
const tag=()=>view.dataset.p=location.hash.slice(1).split('/')[0];
addEventListener('hashchange',tag);tag();


// Curseur discret, souris uniquement
if(matchMedia('(pointer:fine)').matches&&!calm){
  document.body.insertAdjacentHTML('beforeend','<i class="x-cur" hidden></i>');const cur=document.body.lastElementChild;
  addEventListener('pointermove',e=>{cur.hidden=document.body.className!=='land'||!!document.querySelector('dialog[open]');
    const t=e.target.closest?.('a,button,summary,.x-fan article');
    cur.textContent=!t?'':t.matches('[data-s],[data-m],[data-f],[data-act]')?'Choisir':t.matches('#rc,.x-fan article')?'Voir':t.matches('.x .btn')?'Explorer':'';
    cur.classList.toggle('big',!!cur.textContent);gsap.to(cur,{x:e.clientX,y:e.clientY,duration:.25,overwrite:'auto'})},{passive:true});
}

// Pastille d’alertes non lues
new MutationObserver(()=>{const a=document.querySelector('.app a[href="#alerts"]'),n=me?.notes.filter(x=>!x.read).length;if(a)a.dataset.n=n||''}).observe(view,{childList:true});
