import {View,Text,Pressable} from 'react-native';
import Svg,{Circle} from 'react-native-svg';
import type {Me,Tontine} from './types';
export type Due={t:Tontine;k:number;d:Date;state:string};
const INK='#0b1d3a',GOLD='#c7a44a',MUTE='#6b7588';
export const card={backgroundColor:'#fff',borderRadius:20,padding:20,gap:10,borderWidth:1,borderColor:'#e6e8ee',boxShadow:'0 6px 24px rgba(11,29,58,0.07)'} as const;
const Tx=({children,s}:{children:React.ReactNode;s?:object})=><Text style={[{color:INK,fontSize:15},s]}>{children}</Text>;
const H=({children}:{children:React.ReactNode})=><Tx s={{fontSize:17,fontWeight:'800'}}>{children}</Tx>;
function Ring({pct}:{pct:number}){
  const r=46,c=2*Math.PI*r;
  return <View style={{width:110,height:110,alignItems:'center',justifyContent:'center'}}>
    <Svg width={110} height={110} style={{position:'absolute'}}><Circle cx={55} cy={55} r={r} stroke="#ffffff22" strokeWidth={10} fill="none"/><Circle cx={55} cy={55} r={r} stroke={GOLD} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${c*pct/100} ${c}`} transform="rotate(-90 55 55)"/></Svg>
    <Tx s={{color:'#fff',fontSize:22,fontWeight:'800'}}>{pct} %</Tx></View>;
}
export default function Dashboard({me,all,money,open,hide,toggle,chart}:{me:Me;all:Due[];money:(n:number)=>string;open:(id:number)=>void;hide:boolean;toggle:()=>void;chart:React.ReactNode}){
  const mine=me.tontines.filter(t=>t.is_member),paid=mine.reduce((a,t)=>a+t.paid,0),total=mine.reduce((a,t)=>a+t.periods,0);
  const sum=(k:string)=>me.history.filter(h=>h.kind===k&&h.status==='paid').reduce((a,h)=>a+h.amount,0);
  const next=all.find(x=>x.state!=='Payée'),late=all.filter(x=>x.state==='En retard').length;
  // Série : échéances passées toutes réglées, sans retard.
  const streak=late?0:all.filter(x=>x.state==='Payée').length;
  const days=next?Math.ceil((+next.d-Date.now())/864e5):0;
  const badges:[string,boolean][]=[['Premier pas',paid>=1],['Régularité : 4',paid>=4],['Engagement : 12',paid>=12],['Objectif atteint',mine.some(t=>t.paid>=t.periods)]];
  return <>
    <View style={{backgroundColor:INK,borderRadius:24,padding:24,gap:18,flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'space-between'}}>
      <View style={{gap:6,flexGrow:1}}><Tx s={{color:'#b9c3d8'}}>Bonjour {me.user.name.split(' ')[0]}, vous avez cotisé</Tx>
        <Tx s={{color:'#fff',fontSize:38,fontWeight:'800'}}>{money(sum('Cotisation'))}</Tx>
        <Pressable onPress={toggle} accessibilityRole="button"><Tx s={{color:GOLD,fontWeight:'700'}}>{hide?'Afficher les montants':'Masquer les montants'}</Tx></Pressable></View>
      <Ring pct={Math.round(100*paid/Math.max(1,total))}/></View>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:14}}>
      <View style={[card,{flexGrow:2,minWidth:280}]}><H>Prochaine cotisation</H>
        {next?<><Tx s={{fontSize:28,fontWeight:'800'}}>{money(next.t.amount)}</Tx><Tx s={{color:days<0?'#b3261e':MUTE}}>{next.t.name} : {days<0?`${-days} j de retard`:days===0?'aujourd’hui':`dans ${days} j`}</Tx>
          <Pressable onPress={()=>open(next.t.id)} accessibilityRole="button" style={{backgroundColor:GOLD,borderRadius:12,padding:14,alignItems:'center'}}><Tx s={{fontWeight:'800'}}>Voir et payer</Tx></Pressable></>
        :<><Tx s={{color:MUTE}}>Rien à payer.</Tx></>}</View>
      {[['Reçu',money(sum('Reversement'))],['Reste à cotiser',money(mine.reduce((a,t)=>a+(t.periods-t.paid)*t.amount,0))],['Série à jour',String(streak)]].map(([l,v])=><View key={l} style={[card,{flexGrow:1,minWidth:150}]}><Tx s={{color:MUTE}}>{l}</Tx><Tx s={{fontSize:26,fontWeight:'800'}}>{v}</Tx></View>)}
    </View>
    {mine.length>0&&<View style={card}><H>Mes objectifs</H>{mine.map(t=><Pressable key={t.id} onPress={()=>open(t.id)} style={{gap:6}}><Tx>{t.name} : {t.paid}/{t.periods}</Tx><View style={{height:10,borderRadius:5,backgroundColor:'#eceef3'}}><View style={{height:10,borderRadius:5,backgroundColor:GOLD,width:`${Math.min(100,100*t.paid/Math.max(1,t.periods))}%`}}/></View></Pressable>)}</View>}
    <View style={card}><H>Mes réussites</H><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{badges.map(([l,ok])=><View key={l} style={{paddingHorizontal:14,paddingVertical:9,borderRadius:20,backgroundColor:ok?'#fbf1d3':'#f1f2f6',borderWidth:1,borderColor:ok?GOLD:'#e0e3ea'}}><Tx s={{color:ok?INK:'#9aa2b1',fontWeight:'700'}}>{ok?'✓ ':''}{l}</Tx></View>)}</View></View>
    {chart}
  </>;
}
