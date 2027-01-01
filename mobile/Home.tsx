import {useEffect,useRef,useState} from 'react';
import {View,Text,Image,ScrollView,Platform,useWindowDimensions,TextStyle,ViewStyle,StyleProp,ImageSourcePropType} from 'react-native';
import {Press,useTween} from './motion';

const web=Platform.OS==='web';
if(web&&!document.getElementById('polices')){const l=document.createElement('link');l.id='polices';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&family=Figtree:wght@400;600;700&display=swap';document.head.appendChild(l)}
const DISPLAY=web?"'Bricolage Grotesque',system-ui,sans-serif":undefined,BODY=web?"Figtree,system-ui,sans-serif":undefined;
const K={indigo:'#131a4a',night:'#0b0f2e',gold:'#eab24a',paper:'#fbfbf9',ink:'#141830',soft:'#565c78',leaf:'#1d6b57',mist:'#b9bfe0'};
const IMG={group:require('./assets/group.webp'),city:require('./assets/city.webp'),close:require('./assets/02.webp'),shop:require('./assets/05.webp'),hand:require('./assets/07.webp'),desk:require('./assets/08.webp')};
const NAMES=['Ama','Afi','Essi','Adjo','Akua','Yawa','Enyo','Abla'];
const FAQ=[['Qui garde l’argent ?','Les cotisations arrivent sur le compte SasPay de l’organisateur.'],['Les autres voient-ils mes montants ?','Non. Seuls vous et l’organisateur les voyez.'],['Puis-je payer en espèces ?','Oui. L’organisateur l’enregistre dans l’application.'],['Et si un reversement échoue ?','Il s’affiche en échec et peut être relancé.']];

const Tx=({children,s}:{children:React.ReactNode;s?:StyleProp<TextStyle>})=><Text style={[{fontFamily:BODY,color:K.ink,fontSize:17,lineHeight:27},s]}>{children}</Text>;
const H=({children,size,s}:{children:React.ReactNode;size:number;s?:StyleProp<TextStyle>})=><Text accessibilityRole="header" style={[{fontFamily:DISPLAY,fontWeight:'800',color:K.ink,fontSize:size,lineHeight:size*1.04,letterSpacing:-size*.025},s]}>{children}</Text>;
const B=({label,onPress,kind='gold'}:{label:string;onPress:()=>void;kind?:'gold'|'line'})=><View><Press onPress={onPress} accessibilityRole="button" style={{paddingHorizontal:26,paddingVertical:15,borderRadius:40,backgroundColor:kind==='gold'?K.gold:'transparent',borderWidth:1.5,borderColor:kind==='gold'?K.gold:'#ffffff55',alignItems:'center'}}><Tx s={{fontWeight:'700',color:kind==='gold'?K.night:'#fff'}}>{label}</Tx></Press></View>;
const Pic=({src,h,style}:{src:ImageSourcePropType;h:number;style?:StyleProp<ViewStyle>})=><View style={[{height:h,borderRadius:24,overflow:'hidden'},style]}><Image source={src} resizeMode="cover" style={{width:'100%',height:'100%'}}/></View>;

// Élément signature : la ronde, qui montre à qui revient chaque tour.
function Wheel({size}:{size:number}){
  const[turn,setTurn]=useState(0);
  useEffect(()=>{const id=setTimeout(()=>setTurn(x=>(x+1)%NAMES.length),2400);return()=>clearTimeout(id)},[turn]);
  const angle=useTween(turn*45,700),seat=size*.17,r=(size-seat)/2;
  return <View style={{width:size,height:size,alignSelf:'center'}}>
    <View style={{position:'absolute',top:seat/2,left:seat/2,right:seat/2,bottom:seat/2,borderRadius:size,borderWidth:1.5,borderColor:'#ffffff26',borderStyle:'dashed'}}/>
    {NAMES.map((n,i)=>{const a=(i*45-90)*Math.PI/180,on=i===turn;return <View key={n} style={{position:'absolute',left:size/2+r*Math.cos(a)-seat/2,top:size/2+r*Math.sin(a)-seat/2,width:seat,height:seat}}>
      <Press onPress={()=>setTurn(i)} accessibilityLabel={'Tour de '+n} style={{height:seat,borderRadius:seat,alignItems:'center',justifyContent:'center',backgroundColor:on?K.gold:i<turn?K.leaf:'#232b66',transform:[{scale:on?1.18:1}]}}><Tx s={{fontWeight:'700',fontSize:seat*.24,color:on?K.night:'#fff'}}>{n}</Tx></Press></View>})}
    <View pointerEvents="none" style={{position:'absolute',left:size/2-3,top:size/2-r+seat*.7,width:6,height:r-seat*.7,transformOrigin:'50% 100%',transform:[{rotate:`${angle}deg`}]}}><View style={{height:18,borderRadius:3,backgroundColor:K.gold}}/></View>
    <View pointerEvents="none" style={{position:'absolute',left:0,right:0,top:size*.4,alignItems:'center'}}><Tx s={{color:K.mist,fontSize:14}}>Tour {turn+1} sur 8</Tx><H size={size*.09} s={{color:'#fff'}}>40 000 F</H><Tx s={{color:K.gold,fontWeight:'700'}}>pour {NAMES[turn]}</Tx></View>
  </View>;
}

export default function Home({enter,logged}:{enter:(reg:boolean)=>void;logged?:boolean}){
  const{width}=useWindowDimensions(),wide=width>900,[open,setOpen]=useState(0),list=useRef<any>(null),how=useRef(0);
  const pad={width:'100%',maxWidth:1160,alignSelf:'center',paddingHorizontal:wide?40:22} as const;
  const band=(bg:string)=>({backgroundColor:bg,paddingVertical:wide?110:64});
  const cta=logged?<B label="Ouvrir mon espace" onPress={()=>enter(false)}/>:<B label="Créer mon compte" onPress={()=>enter(true)}/>;
  return <ScrollView ref={list} style={{flex:1,backgroundColor:K.paper}}>
    <View style={{backgroundColor:K.indigo}}>
      <View style={[pad,{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:20}]}><H size={22} s={{color:'#fff'}}>COOPEC-NET</H>
        <B kind="line" label={logged?'Mon espace':'Se connecter'} onPress={()=>enter(false)}/></View>
      <View style={[pad,{flexDirection:wide?'row':'column',alignItems:'center',gap:48,paddingTop:wide?50:24,paddingBottom:wide?100:60}]}>
        <View style={{flex:wide?1:undefined,width:wide?undefined:'100%',gap:24}}><H size={wide?76:46} s={{color:'#fff'}}>Chacune cotise. Chacune reçoit.</H>
          <Tx s={{color:K.mist,fontSize:19,lineHeight:30,maxWidth:480}}>La tontine de votre groupe, par mobile money. Vous savez quand payer et quand votre tour arrive.</Tx>
          <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>{cta}<B kind="line" label="Voir le fonctionnement" onPress={()=>list.current?.scrollTo({y:how.current,animated:true})}/></View></View>
        <View style={{gap:10,alignItems:'center'}}><Wheel size={Math.min(wide?470:width-44,470)}/><Tx s={{color:K.mist,fontSize:13}}>Exemple : 8 membres, 5 000 F. Touchez un prénom.</Tx></View>
      </View>
    </View>
    <View onLayout={e=>{how.current=e.nativeEvent.layout.y}} style={band(K.paper)}><View style={[pad,{gap:44}]}><H size={wide?48:34}>Trois gestes suffisent</H>
      <View style={{flexDirection:wide?'row':'column',gap:28}}>{[['Rejoignez','Créez votre compte avec votre numéro mobile money, puis rejoignez la tontine.',IMG.close],['Cotisez','Validez le paiement sur votre téléphone. Chaque versement garde un reçu.',IMG.shop],['Recevez','À la date prévue, le reversement part vers votre numéro.',IMG.hand]].map(([t,d,p],i)=><View key={t as string} style={{flex:wide?1:undefined,gap:14,marginTop:wide?i*40:0}}>
        <Pic src={p} h={wide?300:230}/><H size={28}>{i+1}. {t as string}</H><Tx s={{color:K.soft}}>{d as string}</Tx></View>)}</View></View></View>
    <View style={band('#eef0f8')}><View style={[pad,{flexDirection:wide?'row':'column',gap:48}]}>
      <View style={{flex:wide?1.1:undefined,gap:18}}><Pic src={IMG.group} h={wide?360:240}/><View style={{flexDirection:'row',gap:18}}><Pic src={IMG.city} h={wide?200:140} style={{flex:1}}/><Pic src={IMG.desk} h={wide?200:140} style={{flex:1}}/></View></View>
      <View style={{flex:wide?1:undefined,gap:8}}><H size={wide?44:32} s={{marginBottom:14}}>Avant de confier votre argent</H>
        {FAQ.map(([q,a],i)=><View key={q} style={{borderBottomWidth:1,borderColor:'#c9cde0'}}><Press onPress={()=>setOpen(open===i?-1:i)} accessibilityRole="button" style={{flexDirection:'row',justifyContent:'space-between',gap:12,paddingVertical:18}}><Tx s={{fontWeight:'700',flexShrink:1}}>{q}</Tx><Tx s={{color:K.leaf,fontWeight:'700'}}>{open===i?'−':'+'}</Tx></Press>{open===i&&<Tx s={{color:K.soft,paddingBottom:18}}>{a}</Tx>}</View>)}</View></View></View>
    <View style={band(K.night)}><View style={[pad,{alignItems:'center',gap:24}]}><H size={wide?56:36} s={{color:'#fff',textAlign:'center'}}>Votre place dans la ronde vous attend</H>{cta}<Tx s={{color:K.mist,fontSize:14}}>COOPEC-NET, coopérative d’épargne, Lomé</Tx></View></View>
  </ScrollView>;
}
