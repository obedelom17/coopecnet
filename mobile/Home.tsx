import {useState,useEffect,useRef} from 'react';
import {View,Text,Image,ScrollView,Pressable,Platform,Linking} from 'react-native';
import World from './World';
import {Rise,Press} from './motion';
const I={main:require('./assets/main.webp'),'02':require('./assets/02.webp'),'04':require('./assets/group.webp'),'05':require('./assets/05.webp'),'07':require('./assets/07.webp'),'08':require('./assets/08.webp'),'09':require('./assets/city.webp')};
type Section=[shape:string,x:number,dist:number,kicker?:string,title?:string,text?:string,pics?:string[][]];
const S:Section[]=[
 ['knot',3.4,22],
 ['rings',0,13,'Le principe','Ensemble, à tour de rôle','Un montant fixé, un rythme choisi, une date connue.',[['04','En réunion'],['02','Entre proches']]],
 ['circle',3.1,12,'Le cercle','Dix places autour du même engagement','Tournante : un membre reçoit à chaque tour. Épargne : chacun récupère ses cotisations.',[['09','Sur le terrain']]],
 ['pot',-3,12,'La calebasse','Chaque franc a une trace','Versements datés, reçus, rappels. Les membres ne voient pas vos montants.',[['05','En boutique']]],
 ['africa',3,11,'Depuis Lomé','Togo, Bénin, Côte d’Ivoire, Sénégal, Burkina, Mali, Cameroun','Créez votre compte, rejoignez la tontine, cotisez, recevez.',[['07','La remise']]],
 ['galaxy',-5.2,18,'L’organisateur','Tout le groupe en orbite','Créer, inviter, suivre les retards, noter les espèces, lancer les reversements, annoncer.',[['08','Au bureau']]],
 ['tree',3,12,'Dans votre poche','Une application sur chaque écran','Android, iPhone ou ordinateur.'],
 ['galaxy',0,40,'En images','La tontine, au quotidien','',[['04','Se réunir'],['05','Cotiser'],['08','Suivre'],['02','Échanger'],['07','Recevoir'],['09','Accompagner']]],
 ['galaxy',0,18,'','Vos questions'],
 ['rings',0,12,'','Entrez dans le cercle.','COOPEC-NET, coopérative d’épargne, Lomé'],
];
const FAQ=[['Qui détient l’argent ?','L’organisateur, sur son compte SasPay.'],['Qui voit mes montants ?','Vous et l’organisateur.'],['Et les espèces ?','L’organisateur les enregistre.'],['Un reversement échoue ?','Il est signalé, puis relancé.']];
const P=({s,children}:{s?:any;children?:React.ReactNode})=><Text style={[{color:'#fff',fontSize:16},s]}>{children}</Text>;
const B=({label,onPress,alt}:{label:string;onPress:()=>void;alt?:boolean})=><Press onPress={onPress} accessibilityRole="button" style={{backgroundColor:alt?'#ffffff22':'#c7a44a',padding:13,borderRadius:10,alignItems:'center'}}><P s={{fontWeight:'700',color:alt?'#fff':'#0b1d3a'}}>{label}</P></Press>;
export default function Home({enter,logged}:{enter:(reg:boolean)=>void;logged?:boolean}){
  const[size,setSize]=useState({width:0,height:0}),[i,setI]=useState(0),[open,setOpen]=useState(-1);
  const list=useRef<any>(null),tops=useRef<number[]>([]);
  // Web : molette alourdie, sans jamais bloquer. Tactile : défilement natif.
  useEffect(()=>{if(Platform.OS!=='web'||!size.height)return;const n=list.current?.getScrollableNode();if(!n)return;
    const wheel=e=>{if(e.ctrlKey)return;e.preventDefault();n.scrollTop+=e.deltaY*(e.deltaMode===1?16:1)*.45};
    n.addEventListener('wheel',wheel,{passive:false});return()=>n.removeEventListener('wheel',wheel)},[size.height]);
  const{width,height}=size,wide=width>800,[shape,x,dist]=S[i];
  return <View style={{flex:1,backgroundColor:'#03050b'}} onLayout={e=>setSize(e.nativeEvent.layout)}>
    <View pointerEvents="none" style={{position:'absolute',left:0,right:0,top:0,bottom:0}}><World shape={shape} x={x} dist={dist}/></View>
    {height>0&&<ScrollView ref={list} decelerationRate={0.95} scrollEventThrottle={32} onScroll={e=>{const mid=e.nativeEvent.contentOffset.y+height/2;setI(Math.max(0,tops.current.filter(y=>y<=mid).length-1))}}>
      {S.map(([,off,,kicker,title,text,pics],n)=><View key={n} onLayout={e=>{tops.current[n]=e.nativeEvent.layout.y}} style={{minHeight:height}}><View style={{flex:1,justifyContent:'center',padding:24,alignItems:wide&&off>0?'flex-start':wide&&off<0?'flex-end':'center'}}>
        <Rise key={i===n?'on':'off'} style={{width:'100%',maxWidth:n===7?900:480,gap:12,backgroundColor:'#03050bb0',borderRadius:16,padding:16}}>
          {n===0?<><P s={{fontSize:wide?52:34,fontWeight:'800'}}>L’argent circule.{'\n'}<P s={{fontSize:wide?52:34,color:'#c7a44a'}}>La confiance reste.</P></P><P>La tontine COOPEC-NET, par mobile money.</P>{logged?<B label="Ouvrir mon espace" onPress={()=>enter(false)}/>:<><B label="Se connecter" onPress={()=>enter(false)}/><B alt label="Créer mon compte" onPress={()=>enter(true)}/></>}<Image source={I.main} resizeMode="contain" style={{width:'100%',height:height*.3}}/><P s={{fontSize:12,opacity:.7}}>Aperçu illustratif. Défilez.</P></>
          :<>{kicker?<P s={{color:'#c7a44a'}}>{kicker}</P>:null}<P s={{fontSize:28,fontWeight:'800'}}>{title}</P>{text?<P>{text}</P>:null}</>}
          {pics&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{pics.map(([k,t])=><View key={t} style={{flexGrow:1,flexBasis:pics.length>2?'30%':'45%',gap:4}}><View style={{height:height*(pics.length>2?.17:.24),overflow:'hidden',borderRadius:10}}><Image source={I[k]} resizeMode="cover" style={{width:'100%',height:'100%'}}/></View><P s={{fontSize:12}}>{t}</P></View>)}</View>}
          {n===6&&Platform.OS!=='web'&&<B label="Ouvrir la version web" onPress={()=>Linking.openURL('https://coopecnet.pages.dev')}/>}
          {n===8&&FAQ.map(([q,a],k)=><Pressable key={q} onPress={()=>setOpen(open===k?-1:k)} style={{paddingVertical:10,gap:6}}><P s={{fontWeight:'700'}}>{q}</P>{open===k&&<P>{a}</P>}</Pressable>)}
          {n===9&&<B label="Créer mon compte" onPress={()=>enter(true)}/>}
        </Rise></View></View>)}
    </ScrollView>}
  </View>;
}
