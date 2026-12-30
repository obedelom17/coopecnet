// Un seul monde 3D : des milliers de pièces d’or changent de forme selon la page et le défilement.
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import Lenis from 'lenis';
import AFRICA from './africa.json';

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,small=innerWidth<860,N=small?1800:3800,TAU=Math.PI*2;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,j=a=>(rnd()-.5)*a;
const fill=f=>{const a=new Float32Array(N*3);for(let i=0;i<N;i++)a.set(f(i,i/N),i*3);return a};
const fromText=()=>{const c=document.createElement('canvas');c.width=600;c.height=160;const g=c.getContext('2d');g.font='800 140px Inter,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('TONTINE',300,86,590);const d=g.getImageData(0,0,600,160).data,p=[];for(let y=0;y<160;y+=2)for(let x=0;x<600;x+=2)if(d[(y*600+x)*4+3]>128)p.push([x,y]);
  return fill(()=>{const[x,y]=p[(rnd()*p.length)|0];const s=innerWidth<860?84:62;return[(x-300)/s,(80-y)/s,j(.12)]})};
const segs=[];(function branch(x,y,z,a,b,len,depth){const x2=x+Math.sin(a)*Math.cos(b)*len,y2=y+Math.cos(a)*len,z2=z+Math.sin(a)*Math.sin(b)*len;segs.push([x,y,z,x2,y2,z2,depth]);if(depth)for(let k=0;k<3;k++)branch(x2,y2,z2,a*.25+.55+j(.3),k*2.1+b+depth,len*.76,depth-1)})(0,-3.6,0,0,0,2.6,4);
const SHAPES={
  knot:fill((i,t)=>{const u=t*TAU*2,r=2.2+Math.cos(3*u/2*1)*.8;return[r*Math.cos(u)+j(.45),r*Math.sin(u)+j(.45),Math.sin(3*u/2)*1.1+j(.45)]}),
  text:null,
  circle:fill(i=>{if(i%4===0){const a=rnd()*TAU;return[Math.cos(a)*3.1,-1.6+j(.08),Math.sin(a)*3.1]}const m=i%10,a=m/10*TAU,cx=Math.cos(a)*3.1,cz=Math.sin(a)*3.1;
    if(rnd()<.3){const u=rnd()*TAU,v=Math.acos(2*rnd()-1);return[cx+.3*Math.sin(v)*Math.cos(u),.55+.3*Math.cos(v),cz+.3*Math.sin(v)*Math.sin(u)]}const h=rnd(),r=.55*(1-h*.55),u=rnd()*TAU;return[cx+Math.cos(u)*r,-1.55+h*1.6,cz+Math.sin(u)*r]}),
  africa:fill(i=>{const[lo,la]=AFRICA[i%AFRICA.length];return[(lo-17)/11,(la-2)/11,j(.12)+Math.cos((lo-17)/30)*1.2-1]}),
  pot:fill((i,t)=>{if(t<.72){const h=t/.72,y=-2+h*3,r=2.6*Math.sin(.55+h*1.9),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]}const h=rnd(),r=2*Math.sqrt(1-h*h),a=rnd()*TAU;return[Math.cos(a)*r+1.6,2+h*.9,Math.sin(a)*r]}),
  tree:fill(i=>{const s=segs[i%segs.length],t=rnd(),w=s[6]*.09;if(!s[6]&&i%2)return[s[3]+j(.9),s[4]+j(.6),s[5]+j(.9)];return[s[0]+(s[3]-s[0])*t+j(w),s[1]+(s[4]-s[1])*t+j(.05),s[2]+(s[5]-s[2])*t+j(w)]}),
  rings:fill(i=>{const k=i%3,c=k*TAU/3+Math.PI/2,a=rnd()*TAU;return[Math.cos(c)*1.15+Math.cos(a)*1.9+j(.15),Math.sin(c)*1.15+Math.sin(a)*1.9+j(.15),Math.sin(a*3+k*2)*.25+j(.12)]}),
  galaxy:fill((i,t)=>{const r=.6+t*6,a=r*1.5+(i%4)*TAU/4+j(.5);return[Math.cos(a)*r,j(.5)*(1.6-t),Math.sin(a)*r]}),
};
const canvas=document.createElement('canvas');canvas.id='world';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);
let R;try{R=new THREE.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'})}catch{canvas.remove();document.documentElement.classList.add('no3d')}
window.World={pulse(){},burst(){},shake(){},close(){}};
window.authCalabash=view=>{const f=view.querySelector('form');if(!f)return;f.addEventListener('input',()=>World.pulse(.35));f.addEventListener('focusin',e=>World.close(e.target.name==='password'&&e.target.type==='password'));view.querySelector('#eye')?.addEventListener('click',()=>World.close(view.querySelector('[name=password]').type==='password'));view.cal={lid(){World.close(false)},drop(n){if(n>9)World.burst()},shake(){World.shake()}}};
if(R){
  R.setPixelRatio(Math.min(devicePixelRatio,small?1.4:1.75));R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.82;
  const S=new THREE.Scene();S.background=new THREE.Color(0x03050b);S.fog=new THREE.FogExp2(0x03050b,.028);
  const C=new THREE.PerspectiveCamera(38,1,.1,100),pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.4;
  const key=new THREE.DirectionalLight(0xffdca0,1.8);key.position.set(4,6,6);const back=new THREE.DirectionalLight(0x3b6dff,2);back.position.set(-6,1,-5);S.add(key,back);
  const geo=new THREE.CylinderGeometry(.062,.062,.016,18),mat=new THREE.MeshPhysicalMaterial({metalness:1,roughness:.34,clearcoat:.3});
  const coins=new THREE.InstancedMesh(geo,mat,N),col=new THREE.Color();coins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);coins.frustumCulled=false;
  for(let i=0;i<N;i++)coins.setColorAt(i,col.set([0xe9b949,0xf0c96a,0xc98a2e,0xe9b949,0xb07a22][i%5]));
  const world=new THREE.Group(),mirror=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0x8a6a2a,metalness:1,roughness:.4,transparent:true,opacity:.16}),N);
  mirror.instanceMatrix=coins.instanceMatrix;mirror.position.y=-8;mirror.scale.y=-1;mirror.frustumCulled=false;world.add(coins,mirror);S.add(world);
  // Ciel de poussière stellaire
  const sp=new Float32Array(2400);for(let i=0;i<2400;i+=3)sp.set([j(60),j(36),-rnd()*30-5],i);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));const stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xbfd0ff,size:.05,transparent:true,opacity:.6}));S.add(stars);
  const comp=new EffectComposer(R);comp.addPass(new RenderPass(S,C));const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.16,.35,1.05);comp.addPass(bloom);comp.addPass(new OutputPass());
  const pos=fill(()=>[j(30),j(20),j(20)]),vel=new Float32Array(N*3),rot=fill(()=>[rnd()*TAU,rnd()*TAU,rnd()*TAU]),spd=Float32Array.from({length:N},()=>.5+rnd()*1.5);
  let shape='knot',off=0,dist=12,mx=0,my=0,pulse=0,shk=0,closed=false,cur=0,curD=12,lift=0,last=performance.now();
  const sphere=fill(i=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r*2.6,y*2.6,Math.sin(a)*r*2.6]});
  const TABS={space:'circle',tontines:'pot',t:'circle',new:'pot',plan:'galaxy',history:'tree',alerts:'knot',profile:'rings'};
  const pick=()=>{const kind=document.body.classList[0],h=location.hash.slice(1).split('/')[0];
    if(kind==='land'){let best=null,d=1e9;document.querySelectorAll('[data-shape]').forEach(e=>{const b=e.getBoundingClientRect(),q=Math.abs(b.top+b.height/2-innerHeight/2);if(q<d){d=q;best=e}});if(best){document.body.classList.toggle('light',best.dataset.theme==='light');shape=best.dataset.shape;off=small?0:+best.dataset.x||0;dist=+best.dataset.d||12}}
    else if(kind==='auth'){shape='pot';off=small?0:-3.3;dist=13}else{shape=TABS[h]||'galaxy';off=small?0:4.2;dist=15}};
  const size=()=>{R.setSize(innerWidth,innerHeight,false);comp.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};size();addEventListener('resize',size);
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  addEventListener('pointerdown',e=>{if(!e.target.closest('a,button,input,select,label,summary,dialog,.card,table'))pulse=1});
  World.pulse=(v=1)=>pulse=Math.max(pulse,v);World.burst=()=>{for(let i=0;i<N*3;i++)vel[i]+=j(34)};World.shake=()=>shk=1;World.close=v=>closed=v;
  const M=new THREE.Object3D();
  const NIGHT=new THREE.Color(0x03050b),DAY=new THREE.Color(0xf4efe2).multiplyScalar(3.2);let lenis,mix=0;document.fonts.ready.then(()=>SHAPES.text=fromText());
  const loop=now=>{requestAnimationFrame(loop);const dt=Math.min(.033,(now-last)/1000);last=now;if(document.hidden)return;
    // Défilement lourd, sur l’accueil seulement
    const land=document.body.className.startsWith('land');
    if(land&&!lenis&&!calm)lenis=new Lenis({lerp:.045,wheelMultiplier:.55,syncTouch:true,syncTouchLerp:.05,touchMultiplier:.8});else if(!land&&lenis){lenis.destroy();lenis=null}
    lenis?.raf(now);const t=calm?0:now/1000;pick();
    const T=closed?sphere:SHAPES[shape]||SHAPES.knot,wide=C.aspect<1?Math.max(.45,C.aspect*1.15):1,damp=Math.exp(-dt*3.6),stiff=calm?40:13;
    for(let i=0;i<N;i++){const k=i*3,s=spd[i];for(let a=0;a<3;a++){const goal=T[k+a]*(1+pulse*.22)+Math.sin(t*s+i+a*2)*.035;vel[k+a]=(vel[k+a]+(goal-pos[k+a])*stiff*s*dt)*damp;pos[k+a]+=vel[k+a]*dt}
      M.position.set(pos[k],pos[k+1],pos[k+2]);M.rotation.set(rot[k]+t*s,rot[k+1]+t*s*.7,rot[k+2]);M.updateMatrix();coins.setMatrixAt(i,M.matrix)}
    coins.instanceMatrix.needsUpdate=true;pulse*=Math.exp(-dt*3);shk*=Math.exp(-dt*4);
    const k=1-Math.exp(-dt*4);
    const day=document.body.classList.contains('light');mix+=((day?1:0)-mix)*(1-Math.exp(-dt*7));if(Math.abs(mix-(day?1:0))<.02)mix=day?1:0;
    const m=mix*mix*mix;S.background.copy(NIGHT).lerp(DAY,m);S.fog.color.copy(S.background);S.fog.density=.028*(1-mix);
    mat.color.setRGB(1-.16*mix,1-.3*mix,1-.55*mix);mirror.visible=stars.visible=mix<.5;bloom.strength=.16*(1-mix);bloom.enabled=mix<.3;
    cur+=(off-cur)*k;curD+=(dist/wide-curD)*k;
    lift+=((shape==='knot'&&document.body.classList[0]==='land'?1.2:shape==='text'?.9:small?1.6:0)-lift)*k;world.position.set(cur+Math.sin(now/30)*shk*.3,small&&document.body.classList[0]==='auth'?3.4:lift,0);
    world.rotation.y=shape==='text'||shape==='africa'||shape==='rings'?Math.sin(t*.35)*.22+mx*.5:t*.16+mx*.7+scrollY*.0004;world.rotation.x=shape==='galaxy'?.5+my*.3:shape==='circle'?.32+my*.2:my*.2;
    stars.rotation.y=mx*.08+t*.004;stars.position.y=scrollY*.0006%6;C.position.set(mx*.8,-my*.6,curD);C.lookAt(0,0,0);comp.render()};
  requestAnimationFrame(loop);
}
