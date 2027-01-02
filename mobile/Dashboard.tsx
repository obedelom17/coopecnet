import {useEffect,useState} from 'react';
import {View,Text,Image,Pressable,Platform,useWindowDimensions} from 'react-native';
import Svg,{Path,Circle,Line,Text as Label} from 'react-native-svg';
import {Rise,Press,useTween,theme,serif} from './motion';
import Icon from './Icon';
import type {Me,Tontine,DetailData} from './types';
export type Due={t:Tontine;k:number;d:Date;state:string};
if(Platform.OS==='web'&&!document.getElementById('manrope')){const l=document.createElement('link');l.id='manrope';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;700;800&family=Newsreader:opsz,wght@6..72,500&display=swap';const s=document.createElement('style');s.textContent='#root *{font-family:Manrope,system-ui,sans-serif;font-variant-numeric:lining-nums tabular-nums}';document.head.append(l,s)}
export const card={backgroundColor:theme.surface,borderRadius:12,padding:18,gap:10,borderWidth:1,borderColor:theme.line,boxShadow:'0 2px 10px rgba(11,26,51,0.06)'} as const;
const Tx=({children,s}:{children:React.ReactNode;s?:object})=><Text style={[{color:theme.text,fontSize:14},s]}>{children}</Text>;
const Title=({children}:{children:React.ReactNode})=><Tx s={{fontSize:19,fontFamily:serif}}>{children}</Tx>;
const Bar=({pct}:{pct:number})=><View style={{height:7,borderRadius:4,backgroundColor:theme.raise}}><View style={{height:7,borderRadius:4,backgroundColor:theme.gold,width:`${Math.min(100,pct)}%`}}/></View>;
const Kpi=({label,value,note}:{label:string;value:string;note:string})=><Rise style={{flexGrow:1,flexBasis:0,minWidth:150}}><View style={card}><Tx s={{color:theme.mute}}>{label}</Tx><Tx s={{fontSize:26,fontFamily:serif}}>{value}</Tx><Tx s={{color:theme.mute,fontSize:12}}>{note}</Tx></View></Rise>;
const Head=({title}:{title:string})=><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:8,borderBottomWidth:1,borderColor:theme.line,paddingBottom:12}}><Tx s={{color:theme.mute}}><Tx s={{fontSize:24,fontFamily:serif}}>{title}</Tx></Tx><Tx s={{color:theme.mute}}>{new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</Tx></View>;
const Photo=({src,title,children}:{src:number;title:string;children:React.ReactNode})=><View style={[card,{padding:0,overflow:'hidden',flexGrow:1,flexBasis:360}]}><View style={{height:190}}><Image source={src} resizeMode="cover" style={{width:'100%',height:'100%'}}/><Text style={{position:'absolute',left:16,top:12,color:'#fff',fontSize:22,fontFamily:serif,textShadowColor:'#000',textShadowRadius:8}}>{title}</Text></View><View style={{padding:16,gap:8}}>{children}</View></View>;

// Courbes cumulées : prévu (or) et réellement cotisé (marine).
function Curves({history,all,hide}:{history:Me['history'];all:Due[];hide:boolean}){
  const[w,setW]=useState(0),h=210,now=new Date();
  const months=Array.from({length:6},(_,i)=>new Date(now.getFullYear(),now.getMonth()-4+i,0,23,59));
  const done=months.map(m=>history.filter(x=>x.kind==='Cotisation'&&x.status==='paid'&&new Date(x.created_at)<=m).reduce((a,x)=>a+x.amount,0));
  const due=months.map(m=>all.filter(x=>x.d<=m).reduce((a,x)=>a+x.t.amount,0));
  const max=Math.max(1,...done,...due),grow=useTween(1,1400),px=(i:number)=>24+i*(w-48)/5,py=(v:number)=>h-34-(h-60)*(v/max)*grow;
  const empty=!done.some(Boolean)&&!due.some(Boolean);
  if(empty)return <View style={card}><Title>Évolution de mon épargne</Title><Tx s={{color:theme.mute}}>La courbe apparaîtra à la première échéance.</Tx></View>;
  const path=(a:number[])=>a.map((v,i)=>i?`C${(px(i-1)+px(i))/2} ${py(a[i-1])} ${(px(i-1)+px(i))/2} ${py(v)} ${px(i)} ${py(v)}`:`M${px(0)} ${py(v)}`).join(' ');
  return <View style={card}><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:8}}><Title>Évolution de mon épargne</Title><Tx s={{fontSize:12,color:theme.mute}}><Tx s={{color:theme.navy,fontSize:12}}>● Cotisé</Tx>   <Tx s={{color:theme.gold,fontSize:12}}>● Prévu</Tx>{hide?'':`   sommet ${max.toLocaleString('fr-FR')} GNF`}</Tx></View>
    <View onLayout={e=>setW(e.nativeEvent.layout.width)} style={{height:h}}>{w>0&&<Svg width={w} height={h}>
      {[0,1,2,3].map(i=><Line key={i} x1={0} x2={w} y1={26+i*50} y2={26+i*50} stroke={theme.line}/>)}
      {[[due,theme.gold],[done,theme.navy]].map(([a,c])=><Path key={c as string} d={path(a as number[])} stroke={c as string} strokeWidth={2.5} fill="none"/>)}
      {done.map((v,i)=><Circle key={i} cx={px(i)} cy={py(v)} r={4} fill={theme.navy}/>)}
      {months.map((m,i)=><Label key={i} x={px(i)} y={h-8} textAnchor="middle" fontSize={11} fill={theme.mute}>{m.toLocaleDateString('fr-FR',{month:'short'})}</Label>)}
    </Svg>}</View></View>;
}
export default function Dashboard({me,all,money,open,hide,toggle}:{me:Me;all:Due[];money:(n:number)=>string;open:(p:string|number)=>void;hide:boolean;toggle:()=>void}){
  const mine=me.tontines.filter(t=>t.is_member),paid=mine.reduce((a,t)=>a+t.paid,0),total=mine.reduce((a,t)=>a+t.periods,0),t=mine[0];
  const sum=(k:string)=>me.history.filter(h=>h.kind===k&&h.status==='paid').reduce((a,h)=>a+h.amount,0),shown=Math.round(useTween(sum('Cotisation'),1400));
  const next=all.find(x=>x.state!=='Payée'),days=next?Math.ceil((+next.d-Date.now())/864e5):0,wide=useWindowDimensions().width>800;
  return <View style={{width:'100%',maxWidth:1240,alignSelf:'center',gap:14}}>
    <Head title="Vue d’ensemble"/>
    {!mine.length&&<Press onPress={()=>open('tontines')} accessibilityRole="button" style={{backgroundColor:theme.gold,borderRadius:10,padding:16,alignItems:'center'}}><Tx s={{fontWeight:'800',fontSize:16}}>Rejoignez la tontine pour commencer →</Tx></Press>}
    <View style={{flexDirection:'row',gap:10,flexWrap:'wrap'}}>
      {next&&<View style={{flexGrow:1,minWidth:220}}><Press onPress={()=>open(next.t.id)} accessibilityRole="button" style={{backgroundColor:theme.navy,borderRadius:8,padding:14,alignItems:'center'}}><Tx s={{color:'#fff',fontWeight:'800'}}>Cotiser {money(next.t.amount)}</Tx></Press></View>}
      <Pressable onPress={toggle} accessibilityLabel={hide?'Afficher les montants':'Masquer les montants'} style={{width:48,height:48,borderRadius:12,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.line,alignItems:'center',justifyContent:'center'}}><Icon name={hide?'eyeoff':'eye'} color={theme.text}/></Pressable>
      <Pressable onPress={()=>open('alerts')} accessibilityLabel="Alertes" style={{width:48,height:48,borderRadius:12,backgroundColor:theme.surface,borderWidth:1,borderColor:theme.line,alignItems:'center',justifyContent:'center'}}><Icon name="alerts" color={theme.text}/>{me.notes.some(n=>!n.read)&&<View style={{position:'absolute',top:10,right:11,width:9,height:9,borderRadius:5,backgroundColor:theme.gold}}/>}</Pressable></View>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:14}}>
      <Kpi label="Épargne cotisée" value={money(shown)} note={`${money(sum('Reversement'))} reçus`}/>
      <Kpi label="Échéance active" value={next?money(next.t.amount):'Aucune'} note={!next?'Rien à payer':days<0?`En retard de ${-days} j`:`Le ${next.d.toLocaleDateString('fr-FR')}`}/>
      <Kpi label="Ma progression" value={`${paid} / ${total}`} note={t?`${t.members} membre${t.members>1?'s':''} dans la tontine`:'Aucune tontine'}/>
    </View>
    <Curves history={me.history} all={all} hide={hide}/>
    <View style={{flexDirection:wide?'row':'column',gap:14}}>
      <View style={[card,{flex:wide?1:undefined}]}><Title>Flux mobile money</Title>
        {me.history.length?me.history.slice(0,5).map((h,i)=>{const up=h.kind==='Reversement';return <View key={i} style={{flexDirection:'row',gap:14,alignItems:'center',paddingVertical:8,borderTopWidth:1,borderColor:theme.line}}><Tx s={{color:theme.mute,width:52,fontSize:12}}>{new Date(h.created_at).toLocaleDateString('fr-FR',{day:'2-digit',month:'short'})}</Tx><View style={{flex:1}}><Tx s={{fontWeight:'700'}}>{h.kind}</Tx><Tx s={{color:theme.mute,fontSize:12}}>{h.name}{h.status!=='paid'?', en attente':''}</Tx></View><Tx s={{fontWeight:'800',color:up?'#1d6b47':'#a8322a'}}>{up?'+':'−'}{money(h.amount)}</Tx></View>}):<Tx s={{color:theme.mute}}>Vos versements apparaîtront ici.</Tx>}</View>
      <View style={{flex:wide?1:undefined}}><Photo src={require('./assets/boutique.webp')} title={t?.name??'La tontine'}><Tx>{t?`Mon objectif : ${Math.round(100*paid/Math.max(1,total))} % réglé`:'Pas encore membre'}</Tx><Bar pct={100*paid/Math.max(1,total)}/><Tx s={{fontWeight:'800'}}>{money(t?t.paid*t.amount:0)} / {money(t?t.periods*t.amount:0)}</Tx></Photo></View>
    </View>
  </View>;
}
export function Organizer({me,money,open,load}:{me:Me;money:(n:number)=>string;open:(p:string|number)=>void;load:(id:number)=>Promise<DetailData>}){
  const t=[...me.tontines].sort((a,b)=>b.id-a.id)[0],[d,setD]=useState<DetailData|null>(null);
  useEffect(()=>{if(t)load(t.id).then(setD).catch(()=>{})},[t?.id]);
  const m=d?.members??[],count=m.reduce((a,x)=>a+(x.paid??0),0),goal=(t?.periods??0)*m.length;
  return <View style={{width:'100%',maxWidth:1240,alignSelf:'center',gap:14}}><Head title="Organisateur"/>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:14}}><Kpi label="Total collecté" value={money(count*(t?.amount??0))} note={`sur ${money(goal*(t?.amount??0))}`}/><Kpi label="Membres" value={String(m.length)} note={`${m.filter(x=>!x.paid).length} sans cotisation`}/><Kpi label="Cotisation" value={t?money(t.amount):'Aucune'} note={t?`Reversement le ${new Date(t.payout_date).toLocaleDateString('fr-FR')}`:'Créez la tontine'}/></View>
    <Press onPress={()=>open(t?'tontines':'new')} accessibilityRole="button" style={{backgroundColor:theme.navy,borderRadius:8,padding:15,alignItems:'center'}}><Tx s={{color:'#fff',fontWeight:'800'}}>{t?'Gérer la tontine':'Créer la tontine'}</Tx></Press>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:14}}>
      <View style={[card,{flexGrow:1,flexBasis:360}]}><Title>Suivi des membres</Title>{m.length?m.map((x,i)=><View key={i} style={{gap:5,paddingVertical:7,borderTopWidth:1,borderColor:theme.line}}><View style={{flexDirection:'row',justifyContent:'space-between'}}><View style={{flexDirection:'row',alignItems:'center',gap:10}}>{x.photo?<Image source={{uri:x.photo}} style={{width:36,height:36,borderRadius:18}}/>:null}<Tx s={{fontWeight:'700'}}>{x.name}</Tx></View><Tx>{x.paid??0} / {t?.periods}</Tx></View><Bar pct={100*(x.paid??0)/Math.max(1,t?.periods??1)}/></View>):<Tx s={{color:theme.mute}}>Aucun membre pour l’instant.</Tx>}</View>
      <Photo src={require('./assets/bureau.webp')} title={t?.name??'Votre tontine'}><Tx>Collecte : {Math.round(100*count/Math.max(1,goal))} %</Tx><Bar pct={100*count/Math.max(1,goal)}/></Photo></View>
  </View>;
}
