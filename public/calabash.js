// Calebasse sculptée et pièces d’or, entièrement générées dans le navigateur.
const calm3d=matchMedia('(prefers-reduced-motion:reduce)').matches;
function canvasTex(w,h,draw,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;return t}
// Peau de courge pyrogravée : même dessin pour la couleur et le relief
function gourd(bump){return(g,W,H)=>{
  const grd=g.createLinearGradient(0,0,0,H);(bump?['#999','#999','#999']:['#8a4a17','#b86f26','#7a3d12']).forEach((c,i)=>grd.addColorStop(i/2,c));g.fillStyle=grd;g.fillRect(0,0,W,H);
  let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<2600;i++){const x=rnd()*W,y=rnd()*H,r=rnd()*(i<200?60:5)+1;g.fillStyle=bump?`rgba(${rnd()>.5?255:0},${rnd()>.5?255:0},0,.04)`:`rgba(${rnd()>.55?'255,205,120':'45,18,4'},${i<200?.07:.22})`;g.beginPath();g.ellipse(x,y,r*(i%3?1:3),r,0,0,7);g.fill()}
  g.strokeStyle=g.fillStyle=bump?'#111':'#2b1003';g.lineJoin='round';
  const line=(y,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()};
  [.14,.17,.43,.46,.74,.77].forEach(f=>line(H*f,7));
  const n=32,u=W/n;
  for(let i=0;i<n;i++){const x=i*u;
    g.beginPath();g.moveTo(x,H*.43);g.lineTo(x+u/2,H*.19);g.lineTo(x+u,H*.43);g.lineWidth=9;g.stroke();
    for(let k=1;k<6;k++){const y=H*.43-k*H*.032,half=u/2*(1-(H*.43-y)/(H*.24));g.lineWidth=4;g.beginPath();g.moveTo(x+u/2-half,y);g.lineTo(x+u/2+half,y);g.stroke()}
    g.beginPath();g.arc(x,H*.25,9,0,7);g.fill();g.beginPath();g.arc(x,H*.25,22,0,7);g.lineWidth=4;g.stroke();
    g.beginPath();g.moveTo(x+u/2,H*.50);g.lineTo(x+u*.82,H*.595);g.lineTo(x+u/2,H*.69);g.lineTo(x+u*.18,H*.595);g.closePath();g.lineWidth=8;g.stroke();g.beginPath();g.arc(x+u/2,H*.595,11,0,7);g.fill();
    g.beginPath();g.moveTo(x,H*.80);g.lineTo(x+u/2,H*.86);g.lineTo(x+u,H*.80);g.lineWidth=8;g.stroke()}
}}
// Face de pièce : grènetis et trois anneaux entrelacés
function coinFace(bump){return(g,W)=>{const c=W/2;g.fillStyle=bump?'#777':'#d9ab45';g.fillRect(0,0,W,W);g.strokeStyle=g.fillStyle=bump?'#fff':'#f8da8a';
  g.lineWidth=14;g.beginPath();g.arc(c,c,c-12,0,7);g.stroke();for(let i=0;i<48;i++){const a=i/48*Math.PI*2;g.beginPath();g.arc(c+Math.cos(a)*(c-38),c+Math.sin(a)*(c-38),6,0,7);g.fill()}
  g.lineWidth=13;for(let i=0;i<3;i++){const a=i*2.094-1.57;g.beginPath();g.arc(c+Math.cos(a)*30,c+Math.sin(a)*30,46,0,7);g.stroke()}}}
function makeCalabash(host,start=60){
  if(!window.THREE)return null;
  let R;try{R=new THREE.WebGLRenderer({alpha:true,antialias:true})}catch{return null}
  R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.domElement.className='cal-canvas';R.domElement.setAttribute('aria-hidden','true');host.prepend(R.domElement);host.classList.add('cal-on');
  const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,.1,60);
  const studio=new THREE.Scene();studio.background=new THREE.Color(0x15110d);
  [[0xfff0d0,5,6,5,4],[0x9fb8e8,-7,3,2,1.6],[0xffc877,3,2,-7,3],[0xffffff,0,8,0,2]].forEach(([c,x,y,z,k])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m)});
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(studio,.03).texture;pm.dispose();
  const key=new THREE.DirectionalLight(0xffe4b5,2.2);key.position.set(3,6,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;key.shadow.bias=-.0005;S.add(key);
  const rim=new THREE.DirectionalLight(0x8fb4ff,1.4);rim.position.set(-5,2,-4);S.add(rim);
  const col=canvasTex(2048,1024,gourd(false),true),bmp=canvasTex(2048,1024,gourd(true));
  const skin=new THREE.MeshPhysicalMaterial({map:col,bumpMap:bmp,bumpScale:.035,roughness:.42,clearcoat:.6,clearcoatRoughness:.3});
  const flesh=new THREE.MeshStandardMaterial({color:0x6b3f1c,roughness:.8,bumpMap:bmp,bumpScale:.008,side:2});
  const lip=new THREE.MeshPhysicalMaterial({color:0xcf9a55,roughness:.45,clearcoat:.4});
  const brass=new THREE.MeshStandardMaterial({color:0xe2b552,metalness:1,roughness:.24});
  const V=a=>a.map(([x,y])=>new THREE.Vector2(x,y)),lathe=(pts,m,seg=128)=>{const o=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(V(pts)).getPoints(64),seg),m);o.castShadow=o.receiveShadow=true;return o};
  const torus=(r,t,y,m)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,16,128),m);o.rotation.x=Math.PI/2;o.position.y=y;o.castShadow=true;return o};
  const pot=new THREE.Group();S.add(pot);
  pot.add(lathe([[.001,-1.15],[.75,-1.12],[1.35,-.82],[1.66,-.2],[1.62,.35],[1.42,.78]],skin),lathe([[1.33,.78],[1.5,.33],[1.52,-.2],[1.22,-.74],[.65,-.98],[.001,-1]],flesh),torus(1.375,.065,.78,lip),torus(1.45,.022,.7,brass));
  const lid=new THREE.Group();lid.add(lathe([[1.44,0],[1.3,.24],[.9,.48],[.42,.6],[.001,.63]],skin),lathe([[1.38,.01],[.9,.4],[.001,.52]],flesh),torus(1.42,.05,.02,lip));
  const knob=lathe([[.13,.6],[.09,.72],[.2,.84],[.17,.98],[.001,1.02]],lip,48);lid.add(knob,torus(.15,.025,.7,brass));pot.add(lid);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(5,64),new THREE.ShadowMaterial({opacity:.35}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.17;floor.receiveShadow=true;S.add(floor);
  // Pièces : face frappée et tranche cannelée
  const face=new THREE.MeshStandardMaterial({map:canvasTex(256,256,coinFace(false),true),bumpMap:canvasTex(256,256,coinFace(true)),bumpScale:.02,metalness:1,roughness:.3});
  const reed=canvasTex(512,8,(g,w,h)=>{for(let x=0;x<w;x+=8){g.fillStyle='#fff';g.fillRect(x,0,4,h);g.fillStyle='#000';g.fillRect(x+4,0,4,h)}});
  const edge=new THREE.MeshStandardMaterial({color:0xd5a640,metalness:1,roughness:.3,bumpMap:reed,bumpScale:.03});
  const geo=new THREE.CylinderGeometry(.23,.23,.055,48),mats=[edge,face,face];
  // Places d’empilement à l’intérieur de la calebasse
  const slots=[];for(let l=0;l<24;l++){const y=-.95+l*.075,max=Math.min(1.25,.62+l*.085);let i=0;for(let r=0;r<=max;r+=.4)for(let k=0,n=Math.max(1,Math.round(r*14));k<n&&i<60;k++,i++){const a=k/n*6.283+l*1.7;slots.push([Math.cos(a)*r+(Math.random()-.5)*.1,y+(Math.random()-.5)*.04,Math.sin(a)*r+(Math.random()-.5)*.1])}}
  const coins=[];let open=1,target=1,shake=0,mx=0,raf,seen=true,last=performance.now();
  const add=(instant,delay=0)=>{if(coins.length>=Math.min(slots.length,230))return;const[x,y,z]=slots[coins.length],c=new THREE.Mesh(geo,mats);c.castShadow=c.receiveShadow=true;
    const rot=[(Math.random()-.5)*.5,Math.random()*6.28,(Math.random()-.5)*.5];c.userData={y,v:0,wait:delay,rot,done:instant,hops:0};
    c.position.set(x,instant?y:3+Math.random(),z);c.rotation.set(...(instant?rot:[Math.random()*6,0,Math.random()*6]));c.visible=instant||!delay;pot.add(c);coins.push(c)};
  for(let i=0;i<start;i++)add(true);
  const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);C.aspect=w/h;const d=Math.max(11.4,11/C.aspect);C.position.set(0,d*.52,d*.86);C.lookAt(0,.2,0);C.updateProjectionMatrix()};
  const ro=new ResizeObserver(size);ro.observe(host);size();
  const io=new IntersectionObserver(([e])=>seen=e.isIntersecting);io.observe(host);
  const move=e=>mx=e.clientX/innerWidth-.5;addEventListener('pointermove',move,{passive:true});
  const destroy=()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();removeEventListener('pointermove',move);S.traverse(o=>o.geometry?.dispose());R.dispose();R.forceContextLoss();R.domElement.remove()};
  const frame=now=>{if(!host.isConnected)return destroy();raf=requestAnimationFrame(frame);const dt=Math.min(.033,(now-last)/1000);last=now;if(!seen)return;
    for(const c of coins){const u=c.userData;if(u.done)continue;if(u.wait>0){u.wait-=dt;continue}c.visible=true;u.v-=14*dt;c.position.y+=u.v*dt;c.rotation.x+=dt*7;c.rotation.z+=dt*4;
      if(c.position.y<=u.y){c.position.y=u.y;if(++u.hops<2&&u.v<-2){u.v*=-.22}else{u.done=true;c.rotation.set(...u.rot)}}}
    open+=(target-open)*(1-Math.exp(-dt*5));lid.position.set(open*1.75,.78+Math.sin(open*Math.PI)*.9+open*.25,-open*1.1);lid.rotation.set(-open*.35,0,-open*.75);
    shake*=Math.exp(-dt*4);pot.rotation.y=(calm3d?0:Math.sin(now/4200)*.28)+mx*.7;pot.rotation.z=Math.sin(now/35)*shake*.09;pot.position.x=-open*.35;
    R.render(S,C)};
  raf=requestAnimationFrame(frame);
  return{drop(n=1){for(let i=0;i<n;i++)add(calm3d,i*.06)},lid(v){target=v},shake(){shake=1}};
}
// Acte II : la calebasse se remplit au fil des trois promesses
function homeCalabash(view){
  const host=view.querySelector('.a2-obj');if(!host)return;const cal=makeCalabash(host,70);if(!cal)return;
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){cal.drop(24);io.unobserve(e.target)}}),{threshold:.8});view.querySelectorAll('.a2-text article').forEach(a=>io.observe(a));
  const b=host.querySelector('.hold');let t;const stop=()=>clearInterval(t),go=()=>{stop();cal.drop(3);t=setInterval(()=>cal.drop(3),120)};
  b.onpointerdown=go;b.onpointerup=b.onpointerleave=b.onpointercancel=stop;b.onkeydown=e=>{if(e.key==='Enter')cal.drop(8)};b.oncontextmenu=e=>e.preventDefault();
}
// Connexion, inscription : la calebasse réagit à la saisie
function authCalabash(view){
  const host=view.querySelector('.au-side'),form=view.querySelector('form');if(!host||!form)return;
  const cal=makeCalabash(host,110);if(!cal)return;
  form.addEventListener('input',e=>{if(e.target.name!=='password')cal.drop(1);else cal.drop(e.target.type==='text'?1:0)});
  form.addEventListener('focusin',e=>cal.lid(e.target.name==='password'&&e.target.type==='password'?0:1));
  view.querySelector('#eye')?.addEventListener('click',()=>cal.lid(view.querySelector('[name=password]').type==='text'?1:0));
  view.cal=cal;
}
