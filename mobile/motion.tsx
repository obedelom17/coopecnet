import {useEffect,useRef,useState} from 'react';
import {Animated,Easing,Platform,Pressable,View,AccessibilityInfo,StyleProp,ViewStyle,PressableProps} from 'react-native';
export const theme={bg:'#f6f2ea',surface:'#ffffff',raise:'#ebe5d8',line:'#0b1a331c',text:'#0b1a33',mute:'#666c7e',gold:'#b8913f',ink:'#0b1a33',navy:'#0b1a33'};
export const serif=Platform.OS==='web'?"Newsreader,Georgia,serif":'serif';
const native=Platform.OS!=='web';
let calm=false;AccessibilityInfo.isReduceMotionEnabled().then(v=>{calm=v});
let order=0;
// Entrée en cascade de chaque élément.
export function Rise({children,style}:{children?:React.ReactNode;style?:StyleProp<ViewStyle>}){
  const v=useRef(new Animated.Value(calm?1:0)).current;
  const delay=useRef(Math.min(order++*70,560)).current;
  useEffect(()=>{setTimeout(()=>{order=0},40);Animated.timing(v,{toValue:1,duration:calm?0:720,delay,easing:Easing.bezier(.16,1,.3,1),useNativeDriver:native}).start()},[]);
  return <Animated.View style={[style,{opacity:v,transform:[{translateY:v.interpolate({inputRange:[0,1],outputRange:[34,0]})},{scale:v.interpolate({inputRange:[0,1],outputRange:[.96,1]})}]}]}>{children}</Animated.View>;
}
// Bouton élastique, soulevé au survol.
export function Press({style,children,...p}:PressableProps&{style?:StyleProp<ViewStyle>;children?:React.ReactNode}){
  const s=useRef(new Animated.Value(1)).current;
  const to=(x:number)=>Animated.spring(s,{toValue:x,friction:5,tension:160,useNativeDriver:native}).start();
  return <Animated.View style={{transform:[{scale:s}],alignSelf:'stretch'}}><Pressable {...p} onPressIn={()=>to(.96)} onPressOut={()=>to(1)} onHoverIn={()=>!p.disabled&&to(1.015)} onHoverOut={()=>to(1)} style={style}>{children}</Pressable></Animated.View>;
}
// Valeur qui glisse vers sa cible : compteurs, anneaux, barres.
export function useTween(target:number,ms=1100){
  const[x,setX]=useState(0),cur=useRef(0);
  useEffect(()=>{const from=cur.current,t0=Date.now();let id=0;
    const step=()=>{const k=calm?1:Math.min(1,(Date.now()-t0)/ms);cur.current=from+(target-from)*(1-Math.pow(1-k,4));setX(cur.current);if(k<1)id=requestAnimationFrame(step)};
    step();return()=>cancelAnimationFrame(id)},[target]);
  return x;
}
// Halos lumineux qui dérivent derrière l’interface.
export function Aurora(){
  const v=useRef(new Animated.Value(0)).current;
  useEffect(()=>{if(calm)return;const l=Animated.loop(Animated.sequence([0,1].map(i=>Animated.timing(v,{toValue:1-i,duration:9000,easing:Easing.inOut(Easing.sin),useNativeDriver:native}))));l.start();return()=>l.stop()},[]);
  const blob=(c:string,size:number,pos:ViewStyle,dx:number,dy:number)=><Animated.View style={[{position:'absolute',width:size,height:size,borderRadius:size/2,backgroundColor:c,opacity:native?.08:.22},!native&&({filter:'blur(110px)'} as ViewStyle),pos,{transform:[{translateX:v.interpolate({inputRange:[0,1],outputRange:[0,dx]})},{translateY:v.interpolate({inputRange:[0,1],outputRange:[0,dy]})}]}]}/>;
  return <View pointerEvents="none" style={{position:'absolute',top:0,left:0,right:0,bottom:0,overflow:'hidden'}}>{blob('#2c55d6',420,{top:-140,right:-80},-160,120)}{blob('#b8892f',340,{bottom:-120,left:-60},180,-90)}</View>;
}
