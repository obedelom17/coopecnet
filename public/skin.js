// Accueil et connexion : habillage 3D. Espace membre : habillage simple et lisible.
(()=>{const ui=document.getElementById('css-ui'),app=document.getElementById('css-app'),meta=document.querySelector('meta[name=theme-color]');
const apply=()=>{const inside=document.body.classList.contains('app');ui.media=inside?'not all':'all';app.media=inside?'all':'not all';meta.content=inside?'#0b1c38':'#03050b'};
new MutationObserver(apply).observe(document.body,{attributes:true,attributeFilter:['class']});apply()})();
