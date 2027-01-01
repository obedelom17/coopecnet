import {View,Text,Pressable} from 'react-native';
import Svg,{Circle} from 'react-native-svg';
import {Rise,Press,useTween,theme} from './motion';
import type {Me,Tontine} from './types';
export type Due={t:Tontine;k:number;d:Date;state:string};
const INK=theme.text,GOLD=theme.gold,MUTE=theme.mute;
export const card={backgroundColor:theme.surface,borderRadius:22,padding:20,gap:10,borderWidth:1,borderColor:theme.line,boxShadow:'0 18px 50px rgba(0,0,0,0.35)'} as const;
const Tx=({children,s}:{children:React.ReactNode;s?:object})=><Text style={[{color:INK,fontSize:15},s]}>{children}</Text>;
const H=({children}:{children:React.ReactNode})=><Tx s={{fontSize:17,fontWeight:'800'}}>{children}</Tx>;
function Ring({pct:goal}:{pct:number}){
  const pct=Math.round(useTween(goal,1600));
  const r=46,c=2*Math.PI*r;
  return <View style={{width:110,height:110,alignItems:'center',justifyContent:'center'}}>
    <Svg width={110} height={110} style={{position:'absolute'}}><Circle cx={55} cy={55} r={r} stroke="#ffffff22" strokeWidth={10} fill="none"/><Circle cx={55} cy={55} r={r} stroke={GOLD} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${c*pct/100} ${c}`} transform="rotate(-90 55 55)"/></Svg>
    <Tx s={{color:INK,fontSize:22,fontWeight:'800'}}>{pct} %</Tx></View>;
}
export default function Dashboard({me,all,money,open,hide,toggle,chart}:{me:Me;all:Due[];money:(n:number)=>string;open:(id:number)=>void;hide:boolean;toggle:()=>void;chart:React.ReactNode}){
  const mine=me.tontines.filter(t=>t.is_member),paid=mine.reduce((a,t)=>a+t.paid,0),total=mine.reduce((a,t)=>a+t.periods,0);
  const sum=(k:string)=>me.history.filter(h=>h.kind===k&&h.status==='paid').reduce((a,h)=>a+h.amount,0);
  const next=all.find(x=>x.state!=='Payée'),late=all.filter(x=>x.state==='En retard').length;
  // Série : échéances passées toutes réglées, sans retard.
  const streak=late?0:all.filter(x=>x.state==='Payée').length;
  const shown=Math.round(useTween(sum('Cotisation'),1500));
  const days=next?Math.ceil((+next.d-Date.now())/864e5):0;
  const badges:[string,boolean][]=[['Premier pas',paid>=1],['Régularité : 4',paid>=4],['Engagement : 12',paid>=12],['Objectif atteint',mine.some(t=>t.paid>=t.periods)]];
  return <>
    <Rise><View style={{backgroundColor:theme.raise,borderWidth:1,borderColor:'#d8b25c55',borderRadius:28,padding:24,gap:18,flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between'}}>
      <View style={{gap:6,flexGrow:1}}><Tx s={{color:MUTE}}>Bonjour {me.user.name.split(' ')[0]}, vous avez cotisé</Tx>
        <Tx s={{color:INK,fontSize:38,fontWeight:'800'}}>{money(shown)}</Tx>
        <Pressable onPress={toggle} accessibilityRole="button"><Tx s={{color:GOLD,fontWeight:'700'}}>{hide?'Afficher les montants':'Masquer les montants'}</Tx></Pressable></View>
      <Ring pct={Math.round(100*paid/Math.max(1,total))}/></View></Rise>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:14}}>
      <View style={[card,{flexGrow:2,minWidth:280}]}><H>Prochaine cotisation</H>
        {next?<><Tx s={{fontSize:28,fontWeight:'800'}}>{money(next.t.amount)}</Tx><Tx s={{color:days<0?'#ff8a7a':MUTE}}>{next.t.name} : {days<0?`${-days} j de retard`:days===0?'aujourd’hui':`dans ${days} j`}</Tx>
          <Pressable onPress={()=>open(next.t.id)} accessibilityRole="button" style={{backgroundColor:GOLD,borderRadius:12,padding:14,alignItems:'center'}}><Tx s={{fontWeight:'800',color:theme.ink}}>Voir et payer</Tx></Pressable></>
        :<><Tx s={{color:MUTE}}>Rien à payer.</Tx></>}</View>
      {[['Reçu',money(sum('Reversement'))],['Reste à cotiser',money(mine.reduce((a,t)=>a+(t.periods-t.paid)*t.amount,0))],['Série à jour',String(streak)]].map(([l,v])=><View key={l} style={[card,{flexGrow:1,minWidth:150}]}><Tx s={{color:MUTE}}>{l}</Tx><Tx s={{fontSize:26,fontWeight:'800'}}>{v}</Tx></View>)}
    </View>
    {mine.length>0&&<Rise style={card}><H>Mes objectifs</H>{mine.map(t=><Pressable key={t.id} onPress={()=>open(t.id)} style={{gap:6}}><Tx>{t.name} : {t.paid}/{t.periods}</Tx><View style={{height:10,borderRadius:5,backgroundColor:theme.raise}}><View style={{height:10,borderRadius:5,backgroundColor:GOLD,width:`${Math.min(100,100*t.paid/Math.max(1,t.periods))}%`}}/></View></Pressable>)}</Rise>}
    <Rise style={card}><H>Mes réussites</H><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{badges.map(([l,ok])=><View key={l} style={{paddingHorizontal:14,paddingVertical:9,borderRadius:20,backgroundColor:ok?'#d8b25c22':theme.raise,borderWidth:1,borderColor:ok?GOLD:theme.line}}><Tx s={{color:ok?INK:MUTE,fontWeight:'700'}}>{ok?'✓ ':''}{l}</Tx></View>)}</View></Rise>
    {chart}
  </>;
}
