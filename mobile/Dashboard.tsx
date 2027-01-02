import {View,Text,Pressable,Platform} from 'react-native';
import Svg,{Circle,G} from 'react-native-svg';
import {Image} from 'react-native';
import {Rise,Press,useTween,theme,serif} from './motion';
import Icon from './Icon';
import type {Me,Tontine} from './types';
export type Due={t:Tontine;k:number;d:Date;state:string};
if(Platform.OS==='web'&&!document.getElementById('manrope')){const l=document.createElement('link');l.id='manrope';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700;800&family=Newsreader:opsz,wght@6..72,500&display=swap';const s=document.createElement('style');s.textContent='#root *{font-family:Manrope,system-ui,sans-serif;font-variant-numeric:tabular-nums}';document.head.append(l,s)}
export const card={backgroundColor:theme.surface,borderRadius:18,padding:18,gap:10,borderWidth:1,borderColor:theme.line} as const;
const Tx=({children,s}:{children:React.ReactNode;s?:object})=><Text style={[{color:theme.text,fontSize:15},s]}>{children}</Text>;
// La ronde personnelle : un segment par échéance, doré quand il est réglé.
function Segments({paid,total,children}:{paid:number;total:number;children:React.ReactNode}){
  const size=272,r=124,c=2*Math.PI*r,n=Math.max(1,Math.min(total,36)),done=useTween(total?paid/total*n:0,1500),gap=n>1?9:0,len=c/n-gap;
  return <View style={{width:size,height:size,alignSelf:'center',alignItems:'center',justifyContent:'center'}}>
    <Svg width={size} height={size} style={{position:'absolute'}}>{Array.from({length:n},(_,i)=>{const f=Math.max(0,Math.min(1,done-i)),arc=(k:number,color:string)=><Circle cx={136} cy={136} r={r} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${Math.max(.1,len*k-4)} ${c}`} transform={`rotate(${i*360/n-90+1.5} 136 136)`}/>;
      return <G key={i}>{arc(1,'#ffffff22')}{f>.02&&arc(f,theme.gold)}</G>})}</Svg>{children}</View>;
}
export default function Dashboard({me,all,money,open,hide,toggle,chart}:{me:Me;all:Due[];money:(n:number)=>string;open:(p:string|number)=>void;hide:boolean;toggle:()=>void;chart:React.ReactNode}){
  const mine=me.tontines.filter(t=>t.is_member),paid=mine.reduce((a,t)=>a+t.paid,0),total=mine.reduce((a,t)=>a+t.periods,0);
  const sum=(k:string)=>me.history.filter(h=>h.kind===k&&h.status==='paid').reduce((a,h)=>a+h.amount,0);
  const next=all.find(x=>x.state!=='Payée'),days=next?Math.ceil((+next.d-Date.now())/864e5):0,unread=me.notes.filter(n=>!n.read).length;
  const shown=Math.round(useTween(sum('Cotisation'),1500));
  const badges:[string,boolean][]=[['Premier pas',paid>=1],['4 versements',paid>=4],['12 versements',paid>=12],['Objectif atteint',mine.some(t=>t.paid>=t.periods)]];
  return <View style={{width:'100%',maxWidth:720,alignSelf:'center',gap:16}}>
    <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
      <Tx s={{fontSize:20,fontWeight:'800'}}>Bonjour {me.user.name.split(' ')[0]}</Tx>
      <Pressable onPress={()=>open('alerts')} accessibilityLabel={`Alertes, ${unread} non lues`} style={{width:44,height:44,borderRadius:22,backgroundColor:theme.surface,alignItems:'center',justifyContent:'center'}}><Icon name="alerts" color={theme.text}/>{unread>0&&<View style={{position:'absolute',top:9,right:10,width:9,height:9,borderRadius:5,backgroundColor:theme.gold}}/>}</Pressable></View>
    <Rise style={{paddingVertical:24,gap:14,backgroundColor:theme.navy,borderRadius:16}}>
      <Segments paid={paid} total={total}><Tx s={{color:'#c9cfdd'}}>Vous avez cotisé</Tx><Tx s={{fontSize:40,color:'#fff',fontFamily:serif}}>{money(shown)}</Tx>
        <Pressable onPress={toggle} accessibilityRole="button" style={{padding:8}}><Tx s={{color:theme.gold,fontWeight:'700',fontSize:13}}>{hide?'Afficher':'Masquer'}</Tx></Pressable></Segments>
      <Tx s={{textAlign:'center',color:'#c9cfdd'}}>{total?`${paid} échéance${paid>1?'s':''} sur ${total}`:'Rejoignez la tontine pour commencer.'}</Tx></Rise>
    <Press onPress={()=>open(next?next.t.id:'tontines')} accessibilityRole="button" style={{backgroundColor:theme.gold,borderRadius:18,padding:18,alignItems:'center'}}>
      <Tx s={{color:theme.ink,fontWeight:'800',fontSize:17}}>{next?`Cotiser ${money(next.t.amount)}`:'Voir la tontine'}</Tx>
      {next&&<Tx s={{color:theme.ink,fontSize:13}}>{days<0?`En retard de ${-days} jour${days<-1?'s':''}`:days===0?'À payer aujourd’hui':`Échéance dans ${days} jour${days>1?'s':''}`}</Tx>}</Press>
    <View style={{height:180,borderRadius:16,overflow:'hidden',justifyContent:'flex-end'}}><Image source={require('./assets/ecole.webp')} resizeMode="cover" style={{position:'absolute',width:'100%',height:'100%'}}/><View style={{backgroundColor:'#0b1a33c0',padding:14}}><Tx s={{color:'#fff',fontSize:22,fontFamily:serif}}>Mon objectif</Tx><Tx s={{color:'#fff'}}>{paid} sur {total} échéances réglées</Tx></View></View>
    <View style={[card,{flexDirection:'row'}]}>{[['Reçu',money(sum('Reversement'))],['Reste à cotiser',money(mine.reduce((a,t)=>a+(t.periods-t.paid)*t.amount,0))]].map(([l,v],i)=><View key={l} style={{flex:1,paddingLeft:i?16:0,borderLeftWidth:i,borderColor:theme.line}}><Tx s={{color:theme.mute,fontSize:13}}>{l}</Tx><Tx s={{fontSize:21,fontWeight:'800'}}>{v}</Tx></View>)}</View>
    <View style={card}><View style={{flexDirection:'row',justifyContent:'space-between'}}><Tx s={{fontWeight:'800',fontSize:17}}>Activité récente</Tx><Pressable onPress={()=>open('history')} accessibilityRole="button"><Tx s={{color:theme.gold,fontWeight:'700'}}>Tout voir</Tx></Pressable></View>
      {me.history.length?me.history.slice(0,4).map((h,i)=><View key={i} style={{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:6}}>
        <View style={{width:40,height:40,borderRadius:20,backgroundColor:theme.raise,alignItems:'center',justifyContent:'center'}}><Tx s={{color:theme.gold,fontSize:18}}>{h.kind==='Reversement'?'↓':'↑'}</Tx></View>
        <View style={{flex:1}}><Tx s={{fontWeight:'700'}}>{h.kind}</Tx><Tx s={{color:theme.mute,fontSize:13}}>{h.name}, {new Date(h.created_at).toLocaleDateString('fr-FR')}</Tx></View><Tx s={{fontWeight:'800'}}>{money(h.amount)}</Tx></View>):<Tx s={{color:theme.mute}}>Vos versements apparaîtront ici.</Tx>}</View>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{badges.map(([l,ok])=><View key={l} style={{paddingHorizontal:14,paddingVertical:8,borderRadius:20,borderWidth:1,borderColor:ok?theme.gold:theme.line}}><Tx s={{fontSize:13,color:ok?theme.gold:theme.mute}}>{ok?'✓ ':''}{l}</Tx></View>)}</View>
    {chart}
  </View>;
}
