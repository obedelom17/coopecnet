// Une seule scène 3D pour toute la page : les objets voyagent d’un acte à l’autre.
function scene3d(root){
  const canvas=document.createElement('canvas');canvas.className='x-3d';canvas.setAttribute('aria-hidden','true');
  let R;try{R=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}catch{return null}
  root.querySelector('.x').append(canvas);root.querySelector('.x').classList.add('has3d');
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;
  const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,.1,100);C.position.z=12;
  // Studio de reflets : panneaux lumineux autour des métaux
  const studio=new THREE.Scene();studio.background=new THREE.Color(0x2a2012);
  [[0xfff1d0,6,0,8,4],[0xc8a24a,-8,2,2,3],[0xffe9c0,8,-1,3,1.8],[0xc8a24a,0,-8,0,1],[0xffe4a8,3,3,-8,2]].forEach(([c,x,y,z,k])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(6,6),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m)});
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(studio,.04).texture;pm.dispose();
  const gold=new THREE.MeshStandardMaterial({color:0xc99a3e,metalness:1,roughness:.26}),navy=new THREE.MeshStandardMaterial({color:0xa8802f,metalness:1,roughness:.38});
  const mesh=(g,m=gold)=>new THREE.Mesh(g,m);
  // Ruban de Möbius : tore aplati et torsadé d’un demi-tour
  const g=new THREE.TorusGeometry(1.5,1,48,240),p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const u=Math.atan2(v.y,v.x),r=Math.hypot(v.x,v.y)-1.5,a=u/2,x=r*.55,z=v.z*.11,q=1.5+x*Math.cos(a)-z*Math.sin(a);p.setXYZ(i,q*Math.cos(u),q*Math.sin(u),x*Math.sin(a)+z*Math.cos(a))}
  g.computeVertexNormals();
  // Lisse la couture : mêmes positions, même normale
  const N=g.attributes.normal,sum={},key=i=>`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for(let i=0;i<p.count;i++)(sum[key(i)]||=new THREE.Vector3()).add(v.fromBufferAttribute(N,i));
  for(let i=0;i<p.count;i++){v.copy(sum[key(i)]).normalize();N.setXYZ(i,v.x,v.y,v.z)}const mobius=new THREE.Group();mobius.add(mesh(g));
  // Anneaux d’astrolabe
  const astro=new THREE.Group(),rings=[2,1.86,1.72].map((r,i)=>{const t=mesh(new THREE.TorusGeometry(r,.022,16,180),gold);astro.add(t);return t});
  const core=mesh(new THREE.SphereGeometry(.3,48,32));astro.add(core);
  const dial=new THREE.Group(),tick=new THREE.BoxGeometry(.025,.13,.025);for(let i=0;i<60;i++){const m=mesh(tick),a=i/60*Math.PI*2;m.position.set(Math.cos(a)*1.3,Math.sin(a)*1.3,0);m.rotation.z=a-Math.PI/2;m.scale.y=i%6?1:2;dial.add(m)}
  dial.add(mesh(new THREE.TorusGeometry(1.42,.012,8,180)),mesh(new THREE.TorusGeometry(.75,.018,12,120)),mesh(new THREE.TorusGeometry(.55,.008,8,100)));astro.add(dial);
  // Pièce coupée en trois couches, avec traits de repère
  const stack=new THREE.Group(),face=new THREE.MeshStandardMaterial({color:0xa8802f,metalness:1,roughness:.38});
  const slices=[0,1,2].map(i=>{const s=new THREE.Group();s.add(mesh(new THREE.CylinderGeometry(1.5,1.5,.3,72),i===1?navy:face));[.16,-.16].forEach(y=>{const t=mesh(new THREE.TorusGeometry(1.5,.05,12,120));t.rotation.x=Math.PI/2;t.position.y=y;s.add(t)});const r=mesh(new THREE.TorusGeometry(.8,.03,8,90));r.rotation.x=Math.PI/2;r.position.y=.17;s.add(r);stack.add(s);return s});
  // Globe : points d’Afrique, villes et arcs depuis Lomé
  const globe=new THREE.Group(),at=(lat,lon,r=2)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return new THREE.Vector3(r*Math.cos(a)*Math.sin(o),r*Math.sin(a),r*Math.cos(a)*Math.cos(o))};
  globe.add(mesh(new THREE.SphereGeometry(1.98,64,48),new THREE.MeshStandardMaterial({color:0x0e2a52,metalness:.55,roughness:.55,envMapIntensity:.3})));
  const AF=[[-6,36],[10,37],[20,32],[33,31],[37,22],[43,12],[51,12],[40,-3],[40,-15],[35,-24],[27,-34],[18,-34],[12,-18],[13,-6],[9,4],[3,6],[-8,4],[-17,14],[-16,24],[-10,31]];
  const inside=(x,y)=>AF.reduce((c,[a,b],i)=>{const[d,e]=AF[(i+1)%AF.length];return((b>y)!==(e>y))&&x<(d-a)*(y-b)/(e-b)+a?!c:c},false),dots=[];
  for(let la=-35;la<=38;la+=1.9)for(let lo=-18;lo<=52;lo+=1.9/Math.cos(la*Math.PI/180))if(inside(lo,la))dots.push(at(la,lo,2.01));
  globe.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(dots),new THREE.PointsMaterial({color:0xdfc479,size:.04})));
  const lome=at(6.1,1.2);CITIES.forEach(([,la,lo],i)=>{const e=at(la,lo,2.03),m=mesh(new THREE.SphereGeometry(i?.035:.07,16,12));m.position.copy(e);globe.add(m);if(i){const mid=lome.clone().add(e).normalize().multiplyScalar(2.15+lome.distanceTo(e)*.4);globe.add(mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(lome,mid,e),40,.01,6)))}});
  const items={mobius,astro,stack,globe};Object.values(items).forEach(o=>{o.scale.setScalar(.001);o.userData={s:0,x:0,y:0};S.add(o)});
  let mx=0,my=0,spin=0,raf,last=performance.now(),W,H;
  const move=e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5};addEventListener('pointermove',move,{passive:true});
  const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,W<700?1.5:2));R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix()};size();addEventListener('resize',size);
  const anchors=[...root.querySelectorAll('[data-obj]')];
  const frame=now=>{
    const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000,k=1-Math.exp(-dt*6),unit=2*C.position.z*Math.tan(C.fov*Math.PI/360)/H;
    for(const[name,o]of Object.entries(items)){
      let sum=0,x=0,y=0,s=0;
      for(const el of anchors){if(!el.dataset.obj.split(' ').includes(name))continue;const b=el.getBoundingClientRect(),cy=b.top+b.height/2,w=Math.max(0,1-Math.abs(cy-H/2)/(H*.9))**2;if(!w)continue;
        const size=Math.min(b.width,H*.85)*unit*+(el.dataset.k||1)/4;sum+=w;x+=w*(b.left+b.width/2-W/2)*unit;y+=w*(H/2-cy)*unit;s+=w*size}
      const u=o.userData;if(sum){u.x=x/sum;u.y=y/sum}u.s+=((sum?s/sum*Math.min(1,sum*1.8):0)-u.s)*k;
      o.position.set(u.x,u.y,0);o.scale.setScalar(Math.max(.001,u.s));o.visible=u.s>.02}
    spin*=Math.exp(-dt*2);const sc=scrollY*.0022;
    dial.rotation.set(-.95+my*.2,mx*.3,t*.08+sc*.5+spin);
    mobius.rotation.set(-.55+my*.5+Math.sin(t*.4)*.15,sc*1.3+mx*.6,t*.25+sc);
    astro.rotation.set(my*.3,mx*.4,0);rings.forEach((r,i)=>r.rotation.set(1.2+Math.sin(t*.3+i*2)*.5+spin*i,t*(.18+i*.09)*(i%2?-1:1)+sc+spin,i));
    const cut=anchors.find(a=>a.dataset.p!==undefined),ex=cut?Math.min(1,cut.dataset.p*1.6):0;
    stack.rotation.set(.38+my*.3,t*.35+mx,-.18);slices.forEach((s,i)=>{s.position.y=(1-i)*(.32+ex*1.05);s.rotation.y=(i-1)*ex*1.4});
    const ge=anchors.find(a=>a.dataset.lat);if(ge){globe.rotation.x+=(ge.dataset.lat*Math.PI/180-globe.rotation.x)*k*.6;globe.rotation.y+=(-ge.dataset.lon*Math.PI/180-globe.rotation.y)*k*.6}
    R.render(S,C);raf=requestAnimationFrame(frame)};
  raf=requestAnimationFrame(frame);
  return{spin(){spin=2.4},destroy(){cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('pointermove',move);S.traverse(o=>o.geometry?.dispose());R.dispose();R.forceContextLoss();canvas.remove()}};
}
