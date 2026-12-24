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
  // Dix pièces : les dix membres
  const coins=new THREE.Group();
  for(let i=0;i<10;i++){const c=new THREE.Group(),face=mesh(new THREE.CylinderGeometry(.2,.2,.05,48),navy);face.rotation.x=Math.PI/2;
    c.add(face,mesh(new THREE.TorusGeometry(.2,.035,16,64)),mesh(new THREE.TorusGeometry(.1,.012,8,48)));
    const a=i/10*Math.PI*2;c.position.set(Math.cos(a)*2,Math.sin(a)*2,0);coins.add(c)}
  // Ruban de Möbius : tore aplati et torsadé d’un demi-tour
  const g=new THREE.TorusGeometry(1.5,1,48,240),p=g.attributes.position,v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const u=Math.atan2(v.y,v.x),r=Math.hypot(v.x,v.y)-1.5,a=u/2,x=r*.55,z=v.z*.11,q=1.5+x*Math.cos(a)-z*Math.sin(a);p.setXYZ(i,q*Math.cos(u),q*Math.sin(u),x*Math.sin(a)+z*Math.cos(a))}
  g.computeVertexNormals();const mobius=new THREE.Group();mobius.add(mesh(g));
  // Anneaux d’astrolabe
  const astro=new THREE.Group(),rings=[2,1.86,1.72].map((r,i)=>{const t=mesh(new THREE.TorusGeometry(r,.022,16,180),gold);astro.add(t);return t});
  const items={coins,mobius,astro};Object.values(items).forEach(o=>{o.scale.setScalar(.001);o.userData={s:0,x:0,y:0};S.add(o)});
  // Poussière en profondeur
  const n=260,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([(Math.random()-.5)*18,(Math.random()-.5)*12,(Math.random()-.5)*8-2],i*3);
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0xc8a24a,size:.025,transparent:true,opacity:.55}));S.add(dust);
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
      const u=o.userData;if(sum){u.x+=(x/sum-u.x)*k;u.y+=(y/sum-u.y)*k}u.s+=((sum?s/sum*Math.min(1,sum*1.8):0)-u.s)*k;
      o.position.set(u.x,u.y,0);o.scale.setScalar(Math.max(.001,u.s));o.visible=u.s>.02}
    spin*=Math.exp(-dt*2);const sc=scrollY*.0022;
    coins.rotation.set(-1.1+my*.35,mx*.4,sc+t*.12+spin);coins.children.forEach((c,i)=>{c.rotation.set(1.1,t*.9+i*.63+sc,0);c.position.z=Math.sin(t+i)*.12});
    mobius.rotation.set(-.55+my*.5+Math.sin(t*.4)*.15,sc*1.3+mx*.6,t*.25+sc);
    astro.rotation.set(my*.3,mx*.4,0);rings.forEach((r,i)=>r.rotation.set(1.2+Math.sin(t*.3+i*2)*.5+spin*i,t*(.18+i*.09)*(i%2?-1:1)+sc+spin,i));
    dust.position.y=(scrollY*.0012)%2;dust.rotation.y=mx*.12;
    R.render(S,C);raf=requestAnimationFrame(frame)};
  raf=requestAnimationFrame(frame);
  return{spin(){spin=2.4},destroy(){cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('pointermove',move);S.traverse(o=>o.geometry?.dispose());R.dispose();R.forceContextLoss();canvas.remove()}};
}
