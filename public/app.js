const $=s=>document.querySelector(s),view=$('#view');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const F=n=>Number(n).toLocaleString('fr-FR')+' F',D=d=>new Date(d).toLocaleDateString('fr-FR');
const ST={paid:'Confirmé',pending:'En attente',processing:'En cours',failed:'Échoué'};
// Codes opérateurs : à confirmer via Organisateur > Opérateurs (GET /countries/).
const NETS={TG:[['moov_tg','Flooz'],['togocel_tg','Mixx by Yas']],BJ:[['mtn_bj','MTN'],['moov_bj','Moov']],CI:[['orange_ci','Orange'],['mtn_ci','MTN'],['wave_ci','Wave']],SN:[['orange_sn','Orange'],['wave_sn','Wave']],BF:[['orange_bf','Orange'],['moov_bf','Moov']],ML:[['orange_ml','Orange']],CM:[['mtn_cm','MTN'],['orange_cm','Orange']]};
const skeleton='<div class="kpis">'+'<div class="card sk"></div>'.repeat(4)+'</div><div class="card sk tall"></div>';
let token=localStorage.token,me;
const DEVICE=/android/i.test(navigator.userAgent)?'android':/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':'web';
// Dans l’application installée, pas de page d’accueil.
const INSTALLED=!!window.Capacitor?.isNativePlatform?.()||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';clearTimeout(t.h);t.h=setTimeout(()=>t.className='',3500)};
async function api(path,body){
  const r=await fetch((window.API_URL||'')+'/api/'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token})},body:body&&JSON.stringify(body)}).catch(()=>{throw Error('Serveur injoignable, vérifiez la connexion')});
  const d=await r.json().catch(()=>({error:'Serveur injoignable'}));
  if(!r.ok){if(r.status===401&&!['login','logout'].includes(path)){token=null;logout()}throw Error(d.error)}return d;
}
const run=async f=>{try{await f()}catch(e){toast(e.message)}};
function logout(){if(token)api('logout',{}).catch(()=>{});localStorage.removeItem('token');token=me=null;location.hash='login'}
const list=(a,f,empty)=>`<ul>${a.map((x,i)=>`<li style="--i:${Math.min(i,12)}">${f(x)}</li>`).join('')||`<li>${empty}</li>`}</ul>`;
const field=(n,label,type='text',extra='')=>`<label>${label}<input name="${n}" type="${type}" ${extra}></label>`;
const submit=(fn)=>{const f=$('form');f.onsubmit=e=>{e.preventDefault();const b=f.querySelector('button:not([type=button])');b.disabled=true;run(()=>fn(Object.fromEntries(new FormData(f)))).finally(()=>b.disabled=false)}};

function home(){
  const go=token?'space':'register',cta=token?'Ouvrir mon espace':'Créer mon compte';
  const ft=[['05','Payez depuis votre téléphone','Flooz, Mixx et d’autres opérateurs de la zone franc.','wide'],['02','Montants privés','Les membres voient les noms, pas les sommes.',''],['08','Suivi rigoureux','Échéancier, retards, reçus et export.',''],['07','Reversement à la date prévue','Automatique une fois le paiement configuré, ou manuel.','wide']];
  const apk=window.APK_URL||'/downloads/coopec-net.apk',web='#'+(token?'space':'login');
  const android=`<a href="${apk}" download class="btn main">Télécharger l’application Android</a>`,
   ios=window.IOS_URL?`<a href="${window.IOS_URL}" class="btn main">Installer sur iPhone</a>`:`<button class="btn main" data-ios>Installer sur iPhone</button>`,
   site=c=>`<a href="${web}" class="btn ${c}">Ouvrir la version web</a>`;
  const hero=DEVICE==='android'?android+site(''):DEVICE==='ios'?ios+site(''):site('main')+'<a class="btn" href="#register">Créer un compte</a>';
  const where=[['android','Android','Fichier APK à installer.',android],['ios','iPhone','Ajout à l’écran d’accueil.',ios],['web','Ordinateur','Rien à installer.',site('main')]].sort((a,b)=>(b[0]===DEVICE)-(a[0]===DEVICE));
  view.innerHTML=`<div class="hx"><i class="hx-glow"></i>
  <div class="hx-copy"><span class="hx-tag">Tontine nouvelle génération</span><h1>Une tontine fluide pour garder le contrôle de votre épargne</h1><p>Cotisez par mobile money, suivez chaque échéance et recevez vos fonds à la date prévue.</p><div>${hero}</div></div>
  <div class="hx-stage" aria-hidden="true"><div class="hx-hand"><i class="hx-palm"></i><i class="hx-f f1"></i><i class="hx-f f2"></i><i class="hx-f f3"></i><i class="hx-f f4"></i>
    <div class="hx-phone"><div class="hx-screen"><u></u><small>Bonjour, Ama</small><small>Total cotisé</small><strong>75 000 F</strong><div class="hx-acts"><b>Cotiser</b><b>Reçus</b><b>Alertes</b></div><div class="hx-card"><small>Tontine du marché</small><span>5 sur 10 échéances</span><em></em></div><div class="hx-card"><small>Prochaine cotisation</small><span>15 000 F, vendredi</span></div></div></div>
    <i class="hx-thumb"></i></div>
    <div class="hx-note"><small>Exemple : reversement</small><strong>147 000 F</strong></div></div></div>
  <div class="l-ops">${['Flooz','Mixx by Yas','MTN MoMo','Orange Money','Moov Money','Wave'].map(o=>`<span>${o}</span>`).join('')}</div>
  <section class="l-sec" id="application"><h2>Accédez à l’application</h2><div class="l-get">${where.map(([k,t,p,btn])=>`<article class="${k===DEVICE?'here':''}"><h3>${t}</h3><p>${p}</p>${btn}</article>`).join('')}</div></section>
  <section class="l-sec" id="atouts"><h2>Tout le cahier de tontine, sans le cahier</h2><div class="l-bento">${ft.map(([n,t,p,w])=>`<article class="${w}"><img src="img/${n}.webp" alt=""><div><h3>${t}</h3><p>${p}</p></div></article>`).join('')}</div></section>
  <section class="l-sec" id="etapes"><h2>Quatre étapes</h2><ol class="l-steps">${[['Inscrivez-vous','Nom, numéro et opérateur.'],['Entrez le code','Reçu de votre organisateur.'],['Cotisez','Chaque semaine ou chaque mois.'],['Recevez','Sur votre numéro mobile money.']].map(([t,p])=>`<li><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol></section>
  <section class="l-sec" id="formules"><h2>Choisissez votre formule</h2><div class="l-two">${[['09','Tontine épargne','Chacun récupère ses propres cotisations à l’échéance, frais déduits.'],['06','Tontine tournante','À chaque tour, un membre reçoit la cagnotte du groupe.']].map(([n,t,p])=>`<article><img src="img/${n}.webp" alt=""><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></section>
  <section class="l-sec l-faq" id="questions"><h2>Questions fréquentes</h2><div>${[['Qui détient l’argent ?','L’organisateur, sur son compte SasPay.'],['Les autres voient-ils mes montants ?','Non. L’organisateur voit tout, les membres seulement les noms.'],['Puis-je payer en espèces ?','Oui. L’organisateur enregistre la cotisation.'],['Que se passe-t-il si un reversement échoue ?','Il apparaît comme échoué et peut être relancé.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  <section class="l-end"><img src="img/06.webp" alt=""><div><h2>Votre groupe est prêt ?</h2><a class="btn main" href="#${go}">${cta}</a></div></section>
  <footer class="l-foot"><img src="img/logo-t.png" alt="COOPEC-NET"><p>Coopérative d’épargne. Lomé, Togo.</p><nav><a href="#register">Créer un compte</a><a href="#login">Se connecter</a></nav></footer>`;
  view.querySelectorAll('[data-ios]').forEach(x=>x.onclick=iosHelp);
  // Masque le bouton Android si le fichier APK n’est pas publié.
  if(!window.APK_URL)fetch(apk,{method:'HEAD'}).then(r=>{if(!r.ok||/html/.test(r.headers.get('content-type')||''))view.querySelectorAll('a[download]').forEach(a=>a.hidden=true)}).catch(()=>{});
}
function iosHelp(){
  const d=document.createElement('dialog');d.innerHTML=`<img src="img/icon-192.png" alt=""><h3>Installer sur iPhone</h3><ol class="l-ios"><li>Ouvrez ce site dans Safari.</li><li>Touchez le bouton Partager.</li><li>Choisissez « Sur l’écran d’accueil ».</li><li>Touchez « Ajouter ».</li></ol><button class="main">Compris</button>`;
  document.body.append(d);d.showModal();d.onclose=()=>d.remove();d.querySelector('button').onclick=()=>d.close();
}
function auth(reg){
  const en=localStorage.lang==='en',T=(fr,x)=>en?x:fr;
  view.innerHTML=`<div class="au"><aside class="au-side" style="background-image:url(img/${reg?'05':'06'}.webp)"><a href="#" class="au-logo"><img src="img/logo-t.png" alt="COOPEC-NET"></a>
   <div><h1>${T('La tontine suivie au franc près pour vos groupes d’épargne','Savings circles tracked to the last franc')}</h1><ul>${[T('Cotisations par Flooz et Mixx','Pay with Flooz and Mixx'),T('Échéancier hebdomadaire ou mensuel','Weekly or monthly schedule'),T('Montants privés entre membres','Amounts hidden between members'),T('Reçus et historique exportable','Receipts and exportable history')].map(x=>`<li>${x}</li>`).join('')}</ul></div><small>COOPEC-NET, ${T('coopérative d’épargne','savings cooperative')}</small></aside>
  <div class="au-main"><div class="au-lang"><button type="button" data-l="fr" class="${en?'':'on'}">FR</button><button type="button" data-l="en" class="${en?'on':''}">EN</button></div>
   <form><h2>${reg?T('Créer un compte','Create an account'):T('Connexion','Sign in')}</h2><p>${reg?T('Rejoignez votre tontine','Join your savings circle'):T('Accédez à votre espace','Access your account')}</p>
   <div class="au-tabs"><a href="#login" class="${reg?'':'on'}">${T('Connexion','Sign in')}</a><a href="#register" class="${reg?'on':''}">${T('Inscription','Sign up')}</a></div>
   ${reg?field('name',T('Nom complet','Full name'),'text','required autocomplete="name" placeholder="Ama Koffi"')+`<div class="au-two"><label>${T('Pays','Country')}<select name="country">${Object.keys(NETS).map(c=>`<option>${c}</option>`).join('')}</select></label><label>${T('Opérateur','Operator')}<select name="network"></select></label></div>`:''}
   ${field('email',T('E-mail','Email'),'email','required autocomplete="email" placeholder="vous@exemple.com"')}
   ${reg?field('phone',T('Téléphone mobile money','Mobile money phone'),'tel','required autocomplete="tel" inputmode="tel" pattern="\\+[0-9 ]{8,18}" placeholder="+228 90 00 00 00"'):''}
   <label>${T('Mot de passe','Password')}<span class="au-pw"><input name="password" type="password" required minlength="8" autocomplete="${reg?'new-password':'current-password'}"><button type="button" id="eye" aria-label="${T('Afficher le mot de passe','Show password')}"><svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6"/></svg></button></span>${reg?`<small>${T('8 caractères minimum','At least 8 characters')}</small>`:''}</label>
   ${reg?field('adminCode',T('Code organisateur (facultatif)','Organizer code (optional)'),'password','autocomplete="off"'):''}
   ${reg?'':`<a class="au-forgot" href="#forgot">${T('Mot de passe oublié ?','Forgot password?')}</a>`}
   <button class="au-go">${reg?T('Créer le compte','Create account'):T('Se connecter','Sign in')}</button></form></div></div>`;
  if(reg){const c=$('[name=country]'),n=$('[name=network]'),fill=()=>n.innerHTML=NETS[c.value].map(([v,l])=>`<option value="${v}">${l}</option>`).join('');c.onchange=fill;fill()}
  $('#eye').onclick=()=>{const p=$('[name=password]');p.type=p.type==='password'?'text':'password'};
  view.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{localStorage.lang=b.dataset.l;auth(reg)});
  submit(async d=>{token=(await api(reg?'register':'login',d)).token;localStorage.token=token;location.hash='space'});
}
const freq=t=>t.frequency==='weekly'?'semaine':'mois';
const addPeriods=(date,f,n)=>{const d=new Date(date);if(f==='weekly'){d.setDate(d.getDate()+7*n);return d}const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return d};
const dates=t=>Array.from({length:t.periods},(_,k)=>{const d=addPeriods(t.start_date,t.frequency,k);return{t,k:k+1,d,state:k<t.paid?'Payée':d<new Date(new Date().setHours(0,0,0,0))?'En retard':'À venir'}});
const kpis=a=>`<div class="kpis">${a.map(([l,v,n])=>`<div class="card"><small>${l}</small><strong>${v}</strong><small>${n||''}</small></div>`).join('')}</div>`;
const table=(head,rows,empty)=>`<div class="card scroll"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${head.length}">${empty}</td></tr>`}</tbody></table></div>`;
const badge=(x,l)=>`<span class="badge ${x}">${l}</span>`;
const stateBadge=x=>badge(x==='Payée'?'paid':x==='En retard'?'failed':'pending',x);
const initials=n=>`<i class="avatar">${esc(n.split(' ').map(w=>w[0]).slice(0,2).join(''))}</i>`;
const head=(t,sub,act='')=>`<div class="head"><div><h2>${t}</h2><p class="mute">${sub}</p></div><div>${act}</div></div>`;
function recover(reset){
  const key=new URLSearchParams(location.search).get('token');
  view.innerHTML=`<div class="au"><aside class="au-side" style="background-image:url(img/06.webp)"><a href="#" class="au-logo"><img src="img/logo-t.png" alt="COOPEC-NET"></a><div><h1>Retrouvez l’accès à votre compte</h1></div><small>COOPEC-NET</small></aside><div class="au-main"><form><h2>${reset?'Nouveau mot de passe':'Mot de passe oublié'}</h2>${reset?field('password','Nouveau mot de passe','password','required minlength="8" autocomplete="new-password"'):field('email','E-mail','email','required autocomplete="email"')}<button class="au-go">${reset?'Enregistrer':'Recevoir le lien'}</button><a href="#login">Retour à la connexion</a></form></div></div>`;
  submit(async d=>{await api(reset?'reset':'forgot',reset?{...d,token:key}:d);toast(reset?'Mot de passe changé':'Si le compte existe, un e-mail arrive');if(reset){history.replaceState(null,'',location.pathname);location.hash='login'}});
}
async function space(tab){
  if(!view.querySelector('.head'))view.innerHTML=skeleton;
  me=await api('me');const u=me.user,adm=u.role==='admin',unread=me.notes.filter(n=>!n.read).length;
  const sum=k=>me.history.filter(h=>h.kind===k&&h.status==='paid').reduce((a,h)=>a+h.amount,0);
  const mine=me.tontines.filter(t=>t.is_member),all=mine.flatMap(dates).sort((a,b)=>a.d-b.d),next=mine.map(t=>dates(t)[t.paid]).filter(Boolean).sort((a,b)=>a.d-b.d);
  const card=t=>`<a class="card tcard" href="#t/${t.id}">${badge('pending',t.mode==='epargne'?'Épargne':'Tournante')}<h3>${esc(t.name)}</h3><p><strong>${F(t.amount)}</strong> par ${freq(t)}</p>${t.is_member?`<progress value="${t.paid}" max="${t.periods}"></progress><small>${t.paid} sur ${t.periods} payées, ${t.members} membres</small>`:`<small>Vous organisez, ${t.members} membres</small>`}</a>`;
  const ops=a=>table(['Opération','Tontine','Date','Montant','Statut',''],a.map(h=>[h.kind,esc(h.name),D(h.created_at),`<b>${F(h.amount)}</b>`,badge(h.status,ST[h.status]),`<button class="small" data-r="${me.history.indexOf(h)}">Reçu</button>`]),'Aucune opération.');
  const join=`<div class="card"><h3>Rejoindre une tontine</h3><form id="join">${field('code','Code d’invitation','text','required')}<button class="main">Rejoindre</button></form></div>`;
  if(tab==='space'){
    const months=[...Array(6)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);return[d.toLocaleDateString('fr-FR',{month:'short'}),me.history.filter(h=>h.kind==='Cotisation'&&h.status==='paid'&&new Date(h.created_at).toISOString().slice(0,7)===d.toISOString().slice(0,7)).reduce((a,h)=>a+h.amount,0)]}),max=Math.max(1,...months.map(m=>m[1]));
    view.innerHTML=head(`Bonjour ${esc(u.name.split(' ')[0])}`,'Voici l’état de vos tontines.','<a class="btn main" href="#tontines">Mes tontines</a>')+kpis([['Total cotisé',F(sum('Cotisation')),'confirmé'],['Total reçu',F(sum('Reversement')),'reversements'],['Reste à cotiser',F(mine.reduce((a,t)=>a+(t.periods-t.paid)*t.amount,0)),'toutes tontines'],['En retard',all.filter(x=>x.state==='En retard').length,'échéances']])+
    `<div class="cols"><div class="card"><h3>Cotisations sur 6 mois</h3><div class="bars">${months.map(([m,v])=>`<div><span style="height:${v/max*100}%" title="${F(v)}"></span><small>${m}</small></div>`).join('')}</div></div><div class="card"><h3>Prochaines échéances</h3>${list(next.slice(0,3),x=>`<span><b>${esc(x.t.name)}</b><br><small>${D(x.d)}</small></span><a class="btn main small" href="#t/${x.t.id}">${F(x.t.amount)}</a>`,'Rien à payer.')}</div></div><h3>Dernières opérations</h3>${ops(me.history.slice(0,5))}`;
  }
  if(tab==='tontines')view.innerHTML=head('Tontines',`${me.tontines.length} au total`,adm?'<a class="btn main" href="#new">Créer une tontine</a> <button id="ops">Opérateurs</button>':'')+`<div class="grid">${me.tontines.map(card).join('')}${join}</div><pre id="out"></pre>`;
  if(tab==='plan')view.innerHTML=head('Échéancier','Toutes vos dates de cotisation.')+table(['Date','Tontine','N°','Montant','État'],all.map(x=>[D(x.d),`<a href="#t/${x.t.id}">${esc(x.t.name)}</a>`,x.k,F(x.t.amount),stateBadge(x.state)]),'Aucune échéance.');
  if(tab==='history'){view.innerHTML=head('Historique','Cotisations et reversements.','<button id="csv">Exporter CSV</button>')+'<input id="q" placeholder="Rechercher : tontine, type, statut" aria-label="Rechercher"><div id="res"></div>';}
  if(tab==='alerts')view.innerHTML=head('Alertes',`${unread} non lues`,unread?'<button id="read">Tout marquer lu</button>':'')+`<div class="card">${list(me.notes,n=>`<span>${n.read?esc(n.body):'<b>'+esc(n.body)+'</b>'}</span><small>${D(n.created_at)}</small>`,'Aucune alerte.')}</div>`;
  if(tab==='profile'){
    view.innerHTML=head('Profil',`${esc(u.email||'')}, ${esc(u.phone)}, ${adm?'organisateur':'membre'}`)+`<div class="cols"><div class="card"><h3>Mes informations</h3><form id="info">${field('name','Nom complet','text',`required value="${esc(u.name)}"`)}<label>Pays<select name="country">${Object.keys(NETS).map(c=>`<option ${c===u.country?'selected':''}>${c}</option>`).join('')}</select></label><label>Opérateur de réception<select name="network"></select></label><button class="main">Enregistrer</button></form></div><div class="card"><h3>Sécurité</h3><form id="pw">${field('old','Mot de passe actuel','password','required')}${field('next','Nouveau mot de passe','password','required minlength="8"')}<button>Changer</button></form><p><button id="bye">Se déconnecter</button></p></div></div>`;
    const c=$('[name=country]'),n=$('[name=network]'),fill=()=>n.innerHTML=NETS[c.value].map(([v,l])=>`<option value="${v}" ${v===u.network?'selected':''}>${l}</option>`).join('');c.onchange=fill;fill();$('#bye').onclick=logout;
  }
  const form=(id,f)=>{const el=$('#'+id);if(el)el.onsubmit=e=>{e.preventDefault();run(()=>f(Object.fromEntries(new FormData(el))))}};
  form('join',async d=>{location.hash='t/'+(await api('join',d)).id});
  form('info',async d=>{await api('profile',d);toast('Profil enregistré')});
  form('pw',async d=>{const r=await api('password',d);if(r.token){token=r.token;localStorage.token=token}toast('Mot de passe changé');$('#pw').reset()});
  const bind=()=>document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>receipt(me.history[b.dataset.r]));
  if($('#q')){const show=()=>{const q=$('#q').value.toLowerCase();$('#res').innerHTML=ops(me.history.filter(h=>`${h.name} ${h.kind} ${ST[h.status]}`.toLowerCase().includes(q)));bind()};$('#q').oninput=show;show()}
  bind();
  if($('#csv'))$('#csv').onclick=()=>csv('historique',[['Type','Tontine','Montant','Statut','Date'],...me.history.map(h=>[h.kind,h.name,h.amount,ST[h.status],D(h.created_at)])]);
  if($('#read'))$('#read').onclick=()=>run(async()=>{await api('read',{});space(tab)});
  if($('#ops'))$('#ops').onclick=()=>run(async()=>$('#out').textContent=JSON.stringify(await api('admin/countries'),null,1));
}
function receipt(h){
  const text=`COOPEC-NET\n${h.kind} : ${F(h.amount)}\nTontine : ${h.name}\nDate : ${D(h.created_at)}\nStatut : ${ST[h.status]}\nRéférence : ${h.kind[0]}-${h.id}`;
  const d=document.createElement('dialog');d.innerHTML=`<img src="img/icon-192.png" alt=""><pre>${esc(text)}</pre><button class="main">Partager</button> <button>Fermer</button>`;
  document.body.append(d);d.showModal();d.onclose=()=>d.remove();
  const[share,close]=d.querySelectorAll('button');close.onclick=()=>d.close();share.onclick=()=>run(async()=>{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);toast('Reçu copié')}});
}
function csv(name,rows){
  const text=rows.map(r=>r.map(v=>{v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return`"${v.replace(/"/g,'""')}"`}).join(';')).join('\n');
  const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv'})),download:name+'.csv'});a.click();
}
async function detail(id){
  const d=await api('tontine/'+id),{t,members,owner}=d;
  me=await api('me');
  const my=me.tontines.find(x=>x.id===t.id),isMember=my?.is_member,paid=my?.paid||0;
  const got=members.reduce((a,m)=>a+(m.paid||0)*t.amount,0),goal=members.length*t.periods*t.amount;
  view.innerHTML=head(esc(t.name),`${t.mode==='epargne'?'Épargne':'Tournante'}, ${F(t.amount)} par ${freq(t)}`,`${isMember&&paid<t.periods?`<button class="main" id="pay">Cotiser ${F(t.amount)}</button> `:''}<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Rejoignez la tontine '+t.name+' avec le code '+t.code)}">Inviter</a>`)
  +kpis(owner?[['Collecté',F(got),`sur ${F(goal)}`],['Membres',members.length],['Frais',t.fee_pct+' %'],['Code',t.code]]:[['Mes versements',F(paid*t.amount),`${paid} sur ${t.periods}`],['Membres',members.length],['Reversement',t.mode==='epargne'?D(t.payout_date):'À votre tour',`frais ${t.fee_pct} %`],['Code',t.code]])
  +(isMember?`<h3>Mon échéancier</h3><div class="timeline">${dates({...t,paid}).map(x=>`<div class="${x.state==='Payée'?'done':x.state==='En retard'?'late':''}"><b>${x.k}</b><small>${D(x.d).slice(0,5)}</small></div>`).join('')}</div>`:'')
  +`<h3>Participants</h3>`+(owner?table(['Membre','Payées','Total','Action'],members.map(m=>[initials(m.name)+esc(m.name),`${m.paid}/${t.periods}`,F(m.paid*t.amount),`<button class="small" data-cash="${m.id}">Espèces reçues</button>`]),'Aucun membre.'):`<div class="card people">${members.map(m=>`<span>${initials(m.name)}${esc(m.name)}</span>`).join('')||'Aucun membre.'}</div>`)
  +(owner?`<h3>Reversements</h3><p><button class="main" id="send">Lancer les reversements dus</button> <button id="exp">Exporter CSV</button></p>${table(['Bénéficiaire','Montant','Statut',''],d.payouts.map(p=>[esc(p.name),F(p.amount),badge(p.status,ST[p.status])+' '+esc(p.error||''),p.status==='failed'?`<button class="small" data-retry="${p.id}">Réessayer</button>`:'']),'Aucun reversement.')}<div class="card"><h3>Annonce aux membres</h3><form>${field('text','Message','text','required')}<button>Envoyer</button></form></div>`:'');
  const act=(a,b,msg)=>run(async()=>{await api(`tontine/${id}/${a}`,b);toast(msg);await detail(id)});
  if($('#pay'))$('#pay').onclick=e=>{e.target.disabled=true;run(async()=>{const r=await api(`tontine/${id}/pay`,{});if(r.checkout_url)location.href=r.checkout_url;else toast('Validez sur votre téléphone')}).finally(()=>e.target.disabled=false)};
  if(!owner)return;
  document.querySelectorAll('[data-cash]').forEach(b=>b.onclick=()=>confirmTap(b,()=>act('cash',{user:b.dataset.cash},'Cotisation enregistrée')));
  document.querySelectorAll('[data-retry]').forEach(b=>b.onclick=()=>act('retry',{payout:b.dataset.retry},'Remis en file'));
  $('#send').onclick=e=>confirmTap(e.target,()=>act('payout',{},'Reversements lancés'));
  $('#exp').onclick=()=>csv(t.name,[['Nom','Téléphone','Payées','Total'],...members.map(m=>[m.name,m.phone,m.paid,m.paid*t.amount])]);
  submit(async v=>{await api(`tontine/${id}/announce`,v);toast('Annonce envoyée')});
}
function confirmTap(b,f){if(b.dataset.ok)return f();b.dataset.ok=1;const old=b.textContent;b.textContent='Confirmer ?';setTimeout(()=>{delete b.dataset.ok;b.textContent=old},3000)}
function create(){
  const sel=(n,l,o)=>`<label>${l}<select name="${n}">${o.map(([v,x])=>`<option value="${v}">${x}</option>`).join('')}</select></label>`;
  view.innerHTML=`<form><h2>Nouvelle tontine</h2>${field('name','Nom','text','required')}${sel('mode','Type',[['epargne','Épargne : chacun récupère sa part'],['rotative','Tournante : un bénéficiaire par tour']])}${sel('frequency','Rythme',[['weekly','Hebdomadaire'],['monthly','Mensuel']])}${field('amount','Montant (F)','number','required min="100"')}${field('periods','Nombre d’échéances','number','required min="1" max="104"')}${field('fee_pct','Frais (%)','number','value="0" min="0" max="20" step="0.1"')}${field('start_date','Début','date','required')}${field('payout_date','Date de reversement','date','required')}${sel('auto_payout','Reversement',[['1','Automatique'],['','Manuel']])}<button class="gold">Créer</button></form>`;
  const md=$('[name=mode]'),pd=$('[name=payout_date]'),sync=()=>{const r=md.value==='rotative';pd.closest('label').hidden=r;pd.required=!r;if(r)pd.value=$('[name=start_date]').value};md.onchange=sync;$('[name=start_date]').onchange=sync;sync();
  submit(async d=>{d.payout_date=d.payout_date||d.start_date;location.hash='t/'+(await api('tontines',d)).id});
}
function route(){
  if(!location.hash.slice(1)&&new URLSearchParams(location.search).get('token'))return location.replace(location.search+'#reset');
  if(INSTALLED&&!location.hash.slice(1))return location.replace('#'+(token?'space':'login'));
  const[h,id]=location.hash.slice(1).split('/'),tabs=['space','tontines','plan','history','alerts','profile'];
  const app=!!token&&[...tabs,'t','new'].includes(h),on=h==='t'||h==='new'?'tontines':h;
  document.body.className=app?'app':!['login','register','forgot','reset'].includes(h)?'land':'auth';
  $('#nav').innerHTML=app?[['space','Tableau de bord','M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z'],['tontines','Tontines','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8'],['plan','Échéancier','M4 5h16v16H4zM4 10h16M8 3v4M16 3v4'],['history','Historique','M4 12a8 8 0 1 0 3-6M4 4v5h5M12 8v5l3 2'],['alerts','Alertes','M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 22h4'],['profile','Profil','M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-8 15-8 16 0']].map(([k,l,i])=>`<a href="#${k}" ${on===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i}"/></svg><span>${l}</span></a>`).join(''):'<div class="l-links">'+[['application','Télécharger'],['atouts','Atouts'],['etapes','Fonctionnement'],['formules','Formules'],['questions','Questions']].map(([k,l])=>`<button class="l-link" data-go="${k}">${l}</button>`).join('')+(token?'':'<a class="l-mob" href="#login">Connexion</a>')+'</div><div class="l-act">'+(token?'<a class="l-cta" href="#space">Mon espace</a>':'<a class="l-in" href="#login">Connexion</a><a class="l-cta" href="#register">S’inscrire</a>')+'<button class="l-burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button></div>';
  const hd=$('header'),bg=$('.l-burger'),menu=v=>{hd.classList.toggle('open',v);bg?.setAttribute('aria-expanded',v)};
  menu(false);if(bg)bg.onclick=()=>menu(!hd.classList.contains('open'));
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{menu(false);$('#'+b.dataset.go)?.scrollIntoView({behavior:'smooth'})});
  view.style.animation='none';view.offsetWidth;view.style.animation='';scrollTo(0,0);
  run(async()=>{if(h==='login'||h==='register')auth(h==='register');else if(h==='forgot'||h==='reset')recover(h==='reset');else if(!h)home();else if(!token)location.hash='login';else if(tabs.includes(h))await space(h);else if(h==='t')await detail(id);else if(h==='new')create();else home()});
}
onhashchange=route;route();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');


const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{threshold:.1});
function count(el){
  const m=el.textContent.match(/^([\d\s\u202f\u00a0]+)( F)?$/);if(!m||calm)return;
  const n=+m[1].replace(/\D/g,''),t0=performance.now();
  const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/900));el.textContent=Math.round(n*(1-(1-k)**3)).toLocaleString('fr-FR')+(m[2]||'');if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step);
}
function enhance(){
  view.querySelectorAll('.kpis strong:not([data-c])').forEach(e=>{e.dataset.c=1;count(e)});
  
  view.querySelectorAll('.card,.timeline>div').forEach((e,i)=>e.style.setProperty('--i',Math.min(i,14)));
}
new MutationObserver(enhance).observe(view,{childList:true});enhance();

addEventListener('scroll',()=>$('header').classList.toggle('solid',scrollY>24),{passive:true});
