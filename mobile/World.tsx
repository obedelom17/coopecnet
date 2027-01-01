import {useEffect,useRef} from 'react';
import {GLView} from 'expo-gl';
import * as THREE from 'three';
import AFRICA from './africa.json';
const N=1600,TAU=Math.PI*2;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,j=a=>(rnd()-.5)*a;
const fill=(f:(i:number,t:number)=>number[])=>{const a=new Float32Array(N*3);for(let i=0;i<N;i++)a.set(f(i,i/N),i*3);return a};
const GLYPH={T:'11111 00100 00100 00100 00100',O:'01110 10001 10001 10001 01110',N:'10001 11001 10101 10011 10001',I:'11111 00100 00100 00100 11111',E:'11111 10000 11110 10000 11111'};
const px:number[][]=[];[...'TONTINE'].forEach((c,n)=>GLYPH[c].split(' ').forEach((r,y)=>[...r].forEach((b,x)=>b==='1'&&px.push([n*6+x-20,2-y]))));
const segs:number[][]=[];(function branch(x:number,y:number,z:number,a:number,b:number,len:number,d:number){const X=x+Math.sin(a)*Math.cos(b)*len,Y=y+Math.cos(a)*len,Z=z+Math.sin(a)*Math.sin(b)*len;segs.push([x,y,z,X,Y,Z,d]);if(d)for(let k=0;k<3;k++)branch(X,Y,Z,a*.25+.55+j(.3),k*2.1+b+d,len*.76,d-1)})(0,-3.6,0,0,0,2.6,4);
const SHAPES={
  knot:fill((i,t)=>{const u=t*TAU*2,r=2.2+Math.cos(1.5*u)*.8;return[r*Math.cos(u)+j(.45),r*Math.sin(u)+j(.45),Math.sin(1.5*u)*1.1+j(.45)]}),
  text:fill(i=>{const[x,y]=px[i%px.length];return[x*.22+j(.12),y*.34+j(.2),j(.12)]}),
  circle:fill(i=>{if(i%4===0){const a=rnd()*TAU;return[Math.cos(a)*3.1,-1.6,Math.sin(a)*3.1]}const a=(i%10)/10*TAU,h=rnd(),r=.55*(1-h*.55),u=rnd()*TAU;return[Math.cos(a)*3.1+Math.cos(u)*r,-1.55+h*2.2,Math.sin(a)*3.1+Math.sin(u)*r]}),
  africa:fill(i=>{const[lo,la]=AFRICA[i%AFRICA.length];return[(lo-17)/11,(la-2)/11,j(.12)]}),
  pot:fill((i,t)=>{const h=t,r=2.6*Math.sin(.55+h*1.9),a=i*2.39996;return[Math.cos(a)*r,-2+h*3,Math.sin(a)*r]}),
  tree:fill(i=>{const s=segs[i%segs.length],t=rnd(),w=s[6]*.09;return[s[0]+(s[3]-s[0])*t+j(w),s[1]+(s[4]-s[1])*t,s[2]+(s[5]-s[2])*t+j(w)]}),
  rings:fill(i=>{const c=(i%3)*TAU/3+Math.PI/2,a=rnd()*TAU;return[Math.cos(c)*1.15+Math.cos(a)*1.9,Math.sin(c)*1.15+Math.sin(a)*1.9,j(.25)]}),
  galaxy:fill((i,t)=>{const r=.6+t*6,a=r*1.5+(i%4)*TAU/4+j(.5);return[Math.cos(a)*r,j(.5)*(1.6-t),Math.sin(a)*r]}),
};
type Props={shape:string;x:number;dist:number};
export default function World({shape,x,dist}:Props){
  const target=useRef<Props>({shape,x,dist}),frame=useRef(0);target.current={shape,x,dist};
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  const start=(gl:any)=>{
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    const canvas:any={width:w,height:h,style:{},clientHeight:h,addEventListener(){},removeEventListener(){},getContext:()=>gl};
    const R=new THREE.WebGLRenderer({canvas,context:gl});R.setSize(w,h,false);
    const S=new THREE.Scene();S.background=new THREE.Color(0x03050b);
    const C=new THREE.PerspectiveCamera(38,w/h,.1,100);
    const key=new THREE.DirectionalLight(0xffdca0,3);key.position.set(4,6,6);S.add(key,new THREE.HemisphereLight(0xfff0cc,0x3b6dff,2));
    const coins=new THREE.InstancedMesh(new THREE.CylinderGeometry(.062,.062,.016,12),new THREE.MeshStandardMaterial({color:0xe9b949,metalness:.55,roughness:.35}),N);
    coins.frustumCulled=false;const world=new THREE.Group();world.add(coins);S.add(world);
    const pos=fill(()=>[j(30),j(20),j(20)]),M=new THREE.Object3D();let cx=0,cd=12,last=Date.now();
    const loop=()=>{
      frame.current=requestAnimationFrame(loop);const now=Date.now(),k=1-Math.exp(-Math.min(50,now-last)/280);last=now;
      const{shape,x,dist}=target.current,T=SHAPES[shape as keyof typeof SHAPES]||SHAPES.knot,narrow=w<h;
      cx+=((narrow?0:x)-cx)*k;cd+=((narrow?dist/Math.max(.5,w/h*1.15):dist)-cd)*k;
      for(let i=0;i<N;i++){const n=i*3;for(let a=0;a<3;a++)pos[n+a]+=(T[n+a]-pos[n+a])*k;M.position.set(pos[n],pos[n+1],pos[n+2]);M.rotation.set(now/900+i,now/1300+i*2,0);M.updateMatrix();coins.setMatrixAt(i,M.matrix)}
      coins.instanceMatrix.needsUpdate=true;world.position.x=cx;world.rotation.y=Math.sin(now/6000)*.25;C.position.z=cd;R.render(S,C);gl.endFrameEXP?.();
    };loop();
  };
  return <GLView style={{position:'absolute',left:0,right:0,top:0,bottom:0}} pointerEvents="none" onContextCreate={start}/>;
}
