// Accueil d’origine, sans le verrouillage du défilement. La connexion est sur /connexion/.
if(location.search.includes('token='))location.replace('/connexion/'+location.search);
const view=document.getElementById('view'),logged=!!localStorage.getItem('token');
const login=logged?'/app/':'/connexion/',signup=logged?'/app/':'/connexion/?creer';
const ua=navigator.userAgent,DEVICE=/android/i.test(ua)?'android':/iphone|ipad/i.test(ua)?'ios':'web';
const apk='/downloads/coopec-net.apk';
const android=`<a href="${apk}" download class="btn main">Télécharger l’application Android</a>`;
const ios=`<a href="${login}" class="btn main">Installer sur iPhone</a>`;
const site=c=>`<a href="${login}" class="btn ${c}">${logged?'Ouvrir mon espace':'Ouvrir la version web'}</a>`;
const hero=DEVICE==='android'?android+site(''):site('main')+(logged?'':`<a class="btn" href="${signup}">Créer un compte</a>`);
const where=[['android','Android','',android],['ios','iPhone','',ios],['web','Ordinateur','',site('main')]].sort((a,b)=>(b[0]===DEVICE)-(a[0]===DEVICE));
document.body.classList.add('land');
document.getElementById('nav').innerHTML=logged?'<a class="btn main" href="/app/">Mon espace</a>':`<a href="${login}">Connexion</a><a class="btn main" href="${signup}">Créer mon compte</a>`;
renderHome({go:logged?'space':'register',cta:logged?'Ouvrir mon espace':'Créer mon compte',hero,where});
// Les anciens liens internes mènent à la nouvelle connexion.
view.querySelectorAll('a[href="#register"]').forEach(a=>a.href=signup);
view.querySelectorAll('a[href="#login"],a[href="#space"]').forEach(a=>a.href=login);
fetch(apk,{method:'HEAD'}).then(r=>{if(!r.ok||/html/.test(r.headers.get('content-type')||''))view.querySelectorAll('a[download]').forEach(a=>{if(a.closest('.x-get'))a.replaceWith('Bientôt disponible');else{a.hidden=true;a.nextElementSibling?.classList.add('main')}})}).catch(()=>{});
document.querySelectorAll('img[src*="marche"]').forEach(i=>{i.style.borderRadius='28px';i.parentElement.querySelectorAll(':scope > :not(img)').forEach(e=>{if(/illustratif/.test(e.textContent))e.remove()})});
