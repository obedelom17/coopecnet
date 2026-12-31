import {useEffect,useState,useCallback} from 'react';
import {View,Text,TextInput,Pressable,ScrollView,Platform,Linking,Share,useWindowDimensions,RefreshControl,SafeAreaView,StatusBar} from 'react-native';
import * as Store from 'expo-secure-store';

const API='https://coopecnet.pages.dev/api/',web=Platform.OS==='web';
const store={get:async()=>web?localStorage.getItem('token'):Store.getItemAsync('token'),
  set:async v=>web?(v?localStorage.setItem('token',v):localStorage.removeItem('token')):(v?Store.setItemAsync('token',v):Store.deleteItemAsync('token'))};
const NETS={TG:[['moov_tg','Flooz'],['togocel_tg','Mixx by Yas']],BJ:[['mtn_bj','MTN'],['moov_bj','Moov']],CI:[['orange_ci','Orange'],['mtn_ci','MTN'],['wave_ci','Wave']],SN:[['orange_sn','Orange'],['wave_sn','Wave']],BF:[['orange_bf','Orange'],['moov_bf','Moov']],ML:[['orange_ml','Orange']],CM:[['mtn_cm','MTN'],['orange_cm','Orange']]};
const COUNTRY={TG:'Togo',BJ:'Bénin',CI:'Côte d’Ivoire',SN:'Sénégal',BF:'Burkina',ML:'Mali',CM:'Cameroun'};
const F=n=>Number(n).toLocaleString('fr-FR')+' F',D=d=>new Date(d).toLocaleDateString('fr-FR');
const ST={paid:'Payé',pending:'En attente',processing:'En cours',failed:'Échec'};
const C={ink:'#0b1d3a',gold:'#c7a44a',bg:'#eef0f4',mute:'#5b6578'};
let token=null,onExpire=()=>{};
async function api(path,body){
  const r=await fetch(API+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token})},body:body&&JSON.stringify(body)});
  const d=await r.json().catch(()=>({error:'Réseau indisponible'}));
  if(!r.ok){if(r.status===401&&token)onExpire();throw Error(d.error)}return d;
}
const dates=t=>Array.from({length:t.periods},(_,i)=>{const d=new Date(t.start_date);t.frequency==='weekly'?d.setDate(d.getDate()+7*i):d.setMonth(d.getMonth()+i);return{t,k:i+1,d,state:i<t.paid?'Payée':d<new Date()?'En retard':'À venir'}});

const T=({s,children})=><Text style={[{color:C.ink,fontSize:15},s]}>{children}</Text>;
const Card=({children,dark,onPress})=><Pressable disabled={!onPress} onPress={onPress} style={{backgroundColor:dark?C.ink:'#fff',borderRadius:14,padding:16,gap:8,flexGrow:1,flexBasis:260}}>{children}</Pressable>;
const Grid=({children})=><View style={{flexDirection:'row',flexWrap:'wrap',gap:12,width:'100%'}}>{children}</View>;
const Btn=({label,onPress,alt,off})=><Pressable disabled={off} onPress={onPress} accessibilityRole="button" style={{backgroundColor:alt?'#e4e7ee':C.gold,opacity:off?.5:1,borderRadius:10,padding:13,alignItems:'center'}}><T s={{fontWeight:'700'}}>{label}</T></Pressable>;
const Field=({label,v,set,...p})=><View style={{gap:4}}><T>{label}</T><TextInput value={v||''} onChangeText={set} autoCapitalize="none" {...p} style={{borderWidth:1,borderColor:'#ccd2dd',borderRadius:10,padding:12,fontSize:16,backgroundColor:'#fff'}}/></View>;
const Pick=({value,set,options})=><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{options.map(([v,l])=><Pressable key={v} onPress={()=>set(v)} style={{padding:10,borderRadius:8,backgroundColor:v===value?C.gold:'#e4e7ee'}}><T>{l}</T></Pressable>)}</View>;
const Stat=({label,value,dark})=><Card dark={dark}><T s={{color:dark?'#fff':C.mute}}>{label}</T><T s={{fontSize:28,fontWeight:'800',color:dark?'#fff':C.ink}}>{value}</T></Card>;
const Row=({a,b,c})=><Card><T s={{fontWeight:'700'}}>{a}</T><T>{b}</T>{c?<T s={{color:C.mute}}>{c}</T>:null}</Card>;

function useForm(init){const[f,setF]=useState(init);return[f,k=>v=>setF(x=>({...x,[k]:v}))]}
const Country=({f,on})=><><Pick value={f.country} set={v=>{on('country')(v);on('network')(NETS[v][0][0])}} options={Object.keys(NETS).map(c=>[c,COUNTRY[c]])}/><Pick value={f.network} set={on('network')} options={NETS[f.country]}/></>;

function Auth({run,done,busy}){
  const[reg,setReg]=useState(false);const[f,on]=useForm({country:'TG',network:NETS.TG[0][0]});
  return <Card><T s={{fontSize:24,fontWeight:'800'}}>COOPEC-NET</T>
    {reg&&<><Field label="Nom complet" v={f.name} set={on('name')} autoCapitalize="words"/><Country f={f} on={on}/><Field label="Téléphone (+228…)" v={f.phone} set={on('phone')} keyboardType="phone-pad"/></>}
    <Field label="E-mail" v={f.email} set={on('email')} keyboardType="email-address"/><Field label="Mot de passe" v={f.password} set={on('password')} secureTextEntry/>
    <Btn off={busy} label={reg?'Créer mon compte':'Se connecter'} onPress={()=>run(async()=>done((await api(reg?'register':'login',f)).token))}/>
    <Btn alt label={reg?'J’ai un compte':'Créer un compte'} onPress={()=>setReg(!reg)}/>
    {!reg&&<Btn alt label="Mot de passe oublié" onPress={()=>run(()=>api('forgot',{email:f.email}),'Si le compte existe, un e-mail arrive')}/>}</Card>;
}

function Detail({id,me,run,busy,reload}){
  const[d,setD]=useState(null);const[text,setText]=useState('');
  const load=useCallback(async()=>setD(await api('tontine/'+id)),[id]);
  useEffect(()=>{run(load)},[load]);
  if(!d)return <T>Chargement…</T>;
  const{t,members,owner,payouts=[]}=d,my=me.tontines.find(x=>x.id===t.id);
  const early=t.mode==='rotative'&&String(t.start_date).slice(0,10)>new Date().toISOString().slice(0,10);
  const act=(a,body,msg)=>run(async()=>{const r=await api(`tontine/${id}/${a}`,body);if(r.checkout_url)await Linking.openURL(r.checkout_url);await load();await reload()},msg);
  return <><T s={{fontSize:24,fontWeight:'800'}}>{t.name}</T><T>{F(t.amount)}, {t.frequency==='weekly'?'chaque semaine':'chaque mois'}. Reversement : {D(t.payout_date)}</T>
    {my?.is_member&&!early&&my.paid<t.periods&&<Btn off={busy} label={'Cotiser '+F(t.amount)} onPress={()=>act('pay',{},'Validez sur votre téléphone')}/>}
    {owner&&<><Btn alt label={'Inviter : '+t.code} onPress={()=>web?run(()=>navigator.clipboard.writeText(t.code),'Code copié'):Share.share({message:'Code tontine : '+t.code})}/>
      <Btn off={busy} label="Lancer les reversements" onPress={()=>act('payout',{},'Reversements traités')}/></>}
    <Grid>{members.map((m,i)=><Card key={m.id||i}><T s={{fontWeight:'700'}}>{m.name}</T>{owner&&<><T>{m.phone} : {m.paid}/{t.periods}</T>{m.paid<t.periods&&!early&&<Btn alt off={busy} label={'Espèces reçues '+F(t.amount)} onPress={()=>act('cash',{user:m.id},'Enregistré')}/>}</>}</Card>)}</Grid>
    {payouts.map(p=><Card key={p.id}><T>{p.name} : {F(p.amount)}, {ST[p.status]||p.status}</T>{p.status==='failed'&&<Btn alt label="Réessayer" onPress={()=>act('retry',{payout:p.id},'Relancé')}/>}</Card>)}
    {owner&&<Card><Field label="Annonce aux membres" v={text} set={setText}/><Btn alt off={busy||!text} label="Envoyer" onPress={()=>act('announce',{text},'Annonce envoyée')}/></Card>}</>;
}

function Create({run,busy,done}){
  const[f,on]=useForm({mode:'epargne',frequency:'weekly',fee_pct:'0',start_date:new Date().toISOString().slice(0,10)});
  return <Card><T s={{fontSize:20,fontWeight:'800'}}>Créer une tontine</T><Field label="Nom" v={f.name} set={on('name')}/>
    <Pick value={f.mode} set={on('mode')} options={[['epargne','Épargne'],['rotative','Tournante']]}/><Pick value={f.frequency} set={on('frequency')} options={[['weekly','Semaine'],['monthly','Mois']]}/>
    {[['amount','Montant (F)'],['periods','Nombre d’échéances'],['fee_pct','Frais (%)']].map(([k,l])=><Field key={k} label={l} v={f[k]} set={on(k)} keyboardType="numeric"/>)}
    <Field label="Début (AAAA-MM-JJ)" v={f.start_date} set={on('start_date')}/><Field label="Reversement (AAAA-MM-JJ)" v={f.payout_date} set={on('payout_date')}/>
    <Btn off={busy} label="Créer" onPress={()=>run(async()=>done((await api('tontines',{...f,payout_date:f.payout_date||f.start_date})).id))}/></Card>;
}

function Profile({me,run,busy,reload,logout,done}){
  const u=me.user;const[f,on]=useForm({name:u.name,country:u.country,network:u.network});
  return <Grid><Card><Field label="Nom complet" v={f.name} set={on('name')}/><Country f={f} on={on}/><Btn off={busy} label="Enregistrer" onPress={()=>run(async()=>{await api('profile',f);await reload()},'Enregistré')}/></Card>
    {u.role!=='admin'&&<Card><Field label="Code organisateur" v={f.code} set={on('code')} secureTextEntry/><Btn off={busy} label="Devenir organisateur" onPress={()=>run(async()=>{await api('organizer',{code:f.code});await reload()},'Mode organisateur activé')}/></Card>}
    <Card><Field label="Mot de passe actuel" v={f.old} set={on('old')} secureTextEntry/><Field label="Nouveau" v={f.next} set={on('next')} secureTextEntry/><Btn alt off={busy} label="Changer" onPress={()=>run(async()=>{const r=await api('password',{old:f.old,next:f.next});if(r.token)await done(r.token)},'Mot de passe changé')}/><Btn alt label="Se déconnecter" onPress={logout}/></Card></Grid>;
}

const TABS=[['home','Accueil'],['tontines','Tontines'],['plan','Échéancier'],['history','Historique'],['alerts','Alertes'],['profile','Profil']];
export default function App(){
  const[ready,setReady]=useState(false),[me,setMe]=useState(null),[page,setPage]=useState('home'),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[code,setCode]=useState('');
  const wide=useWindowDimensions().width>800;
  const reload=async()=>setMe(await api('me'));
  const run=async(fn,ok)=>{setBusy(true);setMsg('');try{await fn();if(ok)setMsg(ok)}catch(e){setMsg(e.message)}setBusy(false)};
  const done=async t=>{token=t;await store.set(t);await reload()};
  const clear=async()=>{token=null;setMe(null);setPage('home');await store.set(null)};
  onExpire=clear;
  const logout=()=>{api('logout',{}).catch(()=>{});clear()};
  useEffect(()=>{run(async()=>{token=await store.get();if(token)await reload()}).then(()=>setReady(true))},[]);
  const go=p=>{setMsg('');setPage(p)};
  let body=<T>Chargement…</T>;
  if(ready&&!me)body=<View style={{width:'100%',maxWidth:460,alignSelf:'center'}}><Auth run={run} done={done} busy={busy}/></View>;
  if(me){
    const mine=me.tontines.filter(t=>t.is_member),all=mine.flatMap(dates).sort((a,b)=>a.d-b.d),sum=k=>me.history.filter(h=>h.kind===k&&h.status==='paid').reduce((a,h)=>a+h.amount,0);
    const props={me,run,busy,reload};
    if(page==='home')body=<><T s={{fontSize:26,fontWeight:'800'}}>Bonjour {me.user.name.split(' ')[0]}</T><Grid><Stat dark label="Total cotisé" value={F(sum('Cotisation'))}/><Stat label="Total reçu" value={F(sum('Reversement'))}/><Stat label="Reste à cotiser" value={F(mine.reduce((a,t)=>a+(t.periods-t.paid)*t.amount,0))}/><Stat label="En retard" value={all.filter(x=>x.state==='En retard').length}/></Grid></>;
    else if(page==='tontines')body=<><Card><Field label="Code d’invitation" v={code} set={setCode} autoCapitalize="characters"/><Btn off={busy} label="Rejoindre" onPress={()=>run(async()=>{const r=await api('join',{code});await reload();setPage(r.id)})}/></Card>
      {me.user.role==='admin'?<Btn label="Créer une tontine" onPress={()=>go('new')}/>:<Btn alt label="Devenir organisateur" onPress={()=>go('profile')}/>}
      <Grid>{me.tontines.map(t=><Card key={t.id} onPress={()=>go(t.id)}><T s={{fontSize:18,fontWeight:'800'}}>{t.name}</T><T>{F(t.amount)}</T><T s={{color:C.mute}}>{t.members} membres</T></Card>)}</Grid></>;
    else if(page==='new')body=<Create run={run} busy={busy} done={async id=>{await reload();setPage(id)}}/>;
    else if(page==='plan')body=<Grid>{all.map(x=><Row key={x.t.id+'-'+x.k} a={x.t.name} b={`${D(x.d)} : ${F(x.t.amount)}`} c={x.state}/>)}</Grid>;
    else if(page==='history')body=<Grid>{me.history.map((h,i)=><Row key={i} a={`${h.kind} : ${F(h.amount)}`} b={h.name} c={`${D(h.created_at)}, ${ST[h.status]||h.status}`}/>)}</Grid>;
    else if(page==='alerts')body=<><Btn alt label="Tout marquer lu" onPress={()=>run(async()=>{await api('read',{});await reload()})}/><Grid>{me.notes.map((n,i)=><Row key={i} a={n.body} b={D(n.created_at)} c={n.read?'':'Nouveau'}/>)}</Grid></>;
    else if(page==='profile')body=<Profile {...props} logout={logout} done={done}/>;
    else body=<Detail key={page} id={page} {...props}/>;
  }
  const nav=me&&<View style={{backgroundColor:C.ink,flexDirection:wide?'column':'row',width:wide?220:'100%',padding:8,gap:4}}>{TABS.map(([k,l])=><Pressable key={k} onPress={()=>go(k)} style={{flex:wide?undefined:1,padding:wide?14:8,borderRadius:8,backgroundColor:page===k?'#1d3052':'transparent'}}><Text numberOfLines={1} style={{color:page===k?C.gold:'#fff',fontSize:wide?16:10,textAlign:wide?'left':'center'}}>{l}</Text></Pressable>)}</View>;
  return <SafeAreaView style={{flex:1,backgroundColor:C.bg,flexDirection:wide?'row':'column-reverse',paddingTop:StatusBar.currentHeight||0,...(web&&{height:'100vh'})}}>{nav}
    <ScrollView style={{flex:1}} contentContainerStyle={{padding:16,gap:12}} keyboardShouldPersistTaps="handled" refreshControl={me?<RefreshControl refreshing={busy} onRefresh={()=>run(reload)}/>:undefined}>
      {msg?<Card><T>{msg}</T></Card>:null}{body}</ScrollView></SafeAreaView>;
}
