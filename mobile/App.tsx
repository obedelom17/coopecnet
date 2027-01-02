import {useEffect,useState,useCallback,useRef} from 'react';
import {View,Text,TextInput,Pressable,ScrollView,Platform,Linking,Share,Image,Alert,AppState,useWindowDimensions,RefreshControl,SafeAreaView,StatusBar} from 'react-native';
import Dashboard,{card,Organizer} from './Dashboard';
import Icon from './Icon';
import {Rise,Press,theme,useTween,serif} from './motion';
import type {StyleProp,TextStyle,TextInputProps} from 'react-native';
import type {Me,DetailData,Tontine,Op} from './types';
import * as ImagePicker from 'expo-image-picker';
import {manipulateAsync,SaveFormat} from 'expo-image-manipulator';
import * as Store from 'expo-secure-store';

const API='https://coopecnet.pages.dev/api/',web=Platform.OS==='web';
const store={get:async()=>web?localStorage.getItem('token'):Store.getItemAsync('token'),
  set:async v=>web?(v?localStorage.setItem('token',v):localStorage.removeItem('token')):(v?Store.setItemAsync('token',v):Store.deleteItemAsync('token'))};
const NETS={GN:[['orange_gn','Orange Money'],['mtn_gn','MTN MoMo']]};
let hidden=false;
const F=(n:number|string)=>(hidden?'•••':Number(n).toLocaleString('fr-FR'))+' GNF',D=(d:string|Date)=>new Date(d).toLocaleDateString('fr-FR');
const ST={paid:'Payé',pending:'En attente',processing:'En cours',failed:'Échec'};
// Deux applications, un seul code : EXPO_PUBLIC_APP=admin pour l’organisateur.
const ADMIN=process.env.EXPO_PUBLIC_APP==='admin';
const C=theme;
let token:string|null=null,onExpire=()=>{};
async function api(path:string,body?:unknown):Promise<any>{
  const r=await fetch(API+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token})},body:body?JSON.stringify(body):undefined});
  const d=await r.json().catch(()=>({error:'Réseau indisponible'}));
  if(!r.ok){if(r.status===401&&token)onExpire();throw Error(d.error)}return d;
}
const exportCSV=(h:Op[])=>{const q=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
  const csv=[['Date','Opération','Tontine','Montant','Statut'],...h.map(x=>[D(x.created_at),x.kind,x.name,x.amount,ST[x.status]||x.status])].map(l=>l.map(q).join(';')).join('\n');
  if(!web)return Share.share({message:csv});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='historique.csv';a.click()};
const dates=(t:Tontine)=>Array.from({length:t.periods},(_,i)=>{const d=new Date(t.start_date);t.frequency==='weekly'?d.setDate(d.getDate()+7*i):d.setMonth(d.getMonth()+i);return{t,k:i+1,d,state:i<t.paid?'Payée':d<new Date()?'En retard':'À venir'}});

type Node={children?:React.ReactNode};
const T=({s,children}:Node&{s?:StyleProp<TextStyle>})=><Text style={[{color:C.text,fontSize:15},s]}>{children}</Text>;
const Card=({children,dark,onPress}:Node&{dark?:boolean;onPress?:()=>void})=><Rise style={{flexGrow:1,minWidth:260}}><Press disabled={!onPress} onPress={onPress} style={[card,dark&&{backgroundColor:C.raise,borderColor:'#d8b25c55'}]}>{children}</Press></Rise>;
const Grid=({children}:Node)=><View style={{flexDirection:'row',flexWrap:'wrap',gap:12,width:'100%'}}>{children}</View>;
const Btn=({label,onPress,alt,off}:{label:string;onPress:()=>void;alt?:boolean;off?:boolean})=><Press disabled={off} onPress={onPress} accessibilityRole="button" style={{backgroundColor:alt?C.raise:C.gold,borderWidth:1,borderColor:alt?C.line:C.gold,opacity:off?.5:1,borderRadius:12,paddingVertical:13,paddingHorizontal:24,alignItems:'center',width:'100%',maxWidth:420,alignSelf:'center'}}><T s={{fontWeight:'700',color:alt?C.text:C.ink}}>{label}</T></Press>;
const Field=({label,v,set,...p}:{label:string;v?:string;set:(x:string)=>void}&TextInputProps)=><View style={{gap:4}}><T>{label}</T><TextInput value={v||''} onChangeText={set} autoCapitalize="none" {...p} style={{borderWidth:1,borderColor:C.line,borderRadius:12,padding:14,fontSize:16,backgroundColor:C.surface,color:C.text}}/></View>;
const Pick=({value,set,options}:{value:any;set:(x:any)=>void;options:[any,string][]})=><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{options.map(([v,l])=><Pressable key={String(v)} onPress={()=>set(v)} style={{padding:10,borderRadius:8,backgroundColor:v===value?C.gold:C.raise}}><T s={{color:v===value?C.ink:C.text}}>{l}</T></Pressable>)}</View>;
const Stat=({label,value,dark}:{label:string;value:string|number;dark?:boolean})=><Card dark={dark}><T s={{color:C.mute}}>{label}</T><T s={{fontSize:28,fontWeight:'800',color:dark?C.gold:C.text}}>{value}</T></Card>;
const Row=({a,b,c,children}:Node&{a:string;b:string;c?:string})=><Rise style={{width:'100%',maxWidth:720,alignSelf:'center'}}><View style={[card,{paddingVertical:14,gap:4}]}><View style={{flexDirection:'row',justifyContent:'space-between',gap:12}}><T s={{fontWeight:'800',flexShrink:1}}>{a}</T>{c?<T s={{color:c==='En retard'?'#ff8a7a':C.gold,fontSize:13,fontWeight:'700'}}>{c}</T>:null}</View><T s={{color:C.mute,fontSize:13}}>{b}</T>{children}</View></Rise>;

const IMG={logo:require('./assets/logo.webp'),group:require('./assets/group.webp'),city:require('./assets/city.webp')};
const Photo=({name,h=160})=><View style={{width:'100%',height:h,borderRadius:14,overflow:'hidden'}}><Image source={IMG[name]} resizeMode="cover" style={{width:'100%',height:'100%'}}/></View>;
const EN={'Nom complet':'Full name','Téléphone (+224…)':'Phone (+224…)','E-mail':'Email','Mot de passe':'Password','Créer mon compte':'Create my account','Se connecter':'Sign in','J’ai un compte':'I have an account','Créer un compte':'Create account','Mot de passe oublié':'Forgot password','L’argent circule.':'Money moves.'};
const receipt=(h:Op)=>{const txt=`COOPEC-NET : reçu\n${h.kind}\nTontine : ${h.name}\nMontant : ${Number(h.amount).toLocaleString('fr-FR')} GNF\nDate : ${D(h.created_at)}\nStatut : ${ST[h.status]}`;
  if(!web)return Share.share({message:txt});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'}));a.download='recu.txt';a.click()};

export const Avatar=({src,name,size=44}:{src?:string;name:string;size?:number})=>src?<Image source={{uri:src}} accessibilityLabel={name} style={{width:size,height:size,borderRadius:size/2}}/>:<View style={{width:size,height:size,borderRadius:size/2,backgroundColor:C.navy,alignItems:'center',justifyContent:'center'}}><T s={{color:'#fff',fontWeight:'800',fontSize:size*.36}}>{name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</T></View>;
function PhotoField({v,set,run}:{v?:string;set:(x:string)=>void;run:(f:()=>unknown)=>unknown}){
  const pick=()=>run(async()=>{const r=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1]});if(r.canceled)return;
    const a=r.assets[0],side=Math.min(a.width,a.height);
    const out=await manipulateAsync(a.uri,[{crop:{originX:(a.width-side)/2,originY:(a.height-side)/2,width:side,height:side}},{resize:{width:240,height:240}}],{compress:.7,format:SaveFormat.JPEG,base64:true});set('data:image/jpeg;base64,'+out.base64)});
  return <View style={{alignItems:'center',gap:8}}><Avatar src={v} name="+" size={88}/><Btn alt label={v?'Changer la photo':'Ajouter ma photo'} onPress={pick}/></View>;
}

function useForm(init:Record<string,any>){const[f,setF]=useState<Record<string,any>>(init);return[f,(k:string)=>(v:any)=>setF(x=>({...x,[k]:v}))] as const}
const Network=({f,on})=><Pick value={f.network} set={on('network')} options={NETS.GN as [any,string][]}/>;

function Reset({run,done}){
  const[f,on]=useForm({});
  return <Card><T s={{fontSize:22,fontWeight:'800'}}>Nouveau mot de passe</T><Field label="Mot de passe" v={f.password} set={on('password')} secureTextEntry/><Btn label="Enregistrer" onPress={()=>run(async()=>{await api('reset',{password:f.password,token:resetKey});history.replaceState(null,'','/');done()},'Mot de passe changé')}/></Card>;
}
function Auth({run,done,busy,start}){
  const[reg,setReg]=useState(start);const[f,on]=useForm({network:'orange_gn'});
  const[en,setEn]=useState(false),L=x=>en?EN[x]:x;
  return <><Photo name="group" h={220}/><Card><Btn alt label={en?'Français':'English'} onPress={()=>setEn(!en)}/><T s={{fontSize:18}}>{L('L’argent circule.')}</T><T s={{fontSize:24,fontWeight:'800'}}>{ADMIN?'COOPEC-NET Organisateur':'COOPEC-NET'}</T>
    {reg&&<><Field label={L('Nom complet')} v={f.name} set={on('name')} autoCapitalize="words"/><PhotoField v={f.photo} set={on('photo')} run={run}/><Network f={f} on={on}/><Field label={L('Téléphone (+224…)')} v={f.phone} set={on('phone')} keyboardType="phone-pad"/></>}
    {ADMIN&&reg&&<Field label="Code organisateur" v={f.adminCode} set={on('adminCode')} secureTextEntry/>}
    <Field label={L('E-mail')} v={f.email} set={on('email')} keyboardType="email-address"/><Field label={L('Mot de passe')} v={f.password} set={on('password')} secureTextEntry/>
    <Btn off={busy} label={L(reg?'Créer mon compte':'Se connecter')} onPress={()=>run(async()=>done((await api(reg?'register':'login',f)).token))}/>
    <Btn alt label={L(reg?'J’ai un compte':'Créer un compte')} onPress={()=>setReg(!reg)}/>
    {!reg&&<Btn alt label={L('Mot de passe oublié')} onPress={()=>run(()=>api('forgot',{email:f.email}),'Si le compte existe, un e-mail arrive')}/>}</Card></>;
}

function Detail({id,me,run,busy,reload}){
  const[d,setD]=useState<DetailData|null>(null);const[text,setText]=useState('');
  const load=useCallback(async()=>setD(await api('tontine/'+id)),[id]);
  useEffect(()=>{run(load)},[load]);
  if(!d)return <><T>Chargement…</T><Btn alt label="Réessayer" onPress={()=>run(load)}/></>;
  const{t,members,owner,payouts=[]}=d,my=me.tontines.find(x=>x.id===t.id);
  const early=t.mode==='rotative'&&String(t.start_date).slice(0,10)>new Date().toISOString().slice(0,10);
  const act=(a,body,msg)=>run(async()=>{const r=await api(`tontine/${id}/${a}`,body);if(r.checkout_url)await Linking.openURL(r.checkout_url);await load();await reload()},msg);
  return <><Hero t={t} members={members} owner={ADMIN&&owner} paid={my?.paid??0}/>
    {!ADMIN&&my?.is_member&&!early&&my.paid<t.periods&&<Btn off={busy} label={'Cotiser '+F(t.amount)} onPress={()=>confirmer('Payer '+F(t.amount)+' ?',()=>act('pay',{},'Validez sur votre téléphone'))}/>}
    {ADMIN&&owner&&<><Btn alt label={'Inviter : '+t.code} onPress={()=>web?run(()=>navigator.clipboard.writeText(t.code),'Code copié'):Share.share({message:'Code tontine : '+t.code})}/>
      <Btn off={busy} label="Lancer les reversements" onPress={()=>confirmer('Envoyer les reversements dus ?',()=>act('payout',{},'Reversements traités'))}/></>}
    <Grid>{members.map((m,i)=><Card key={m.id||i}><View style={{flexDirection:'row',alignItems:'center',gap:12}}><Avatar src={m.photo} name={m.name} size={52}/><T s={{fontWeight:'800',flexShrink:1}}>{m.name}</T></View>{ADMIN&&owner&&<><T>{m.phone} : {m.paid}/{t.periods}</T>{!m.paid&&<Btn alt label="Retirer" onPress={()=>confirmer(`Retirer ${m.name} ?`,()=>act('remove',{user:m.id},'Membre retiré'))}/>}{(m.paid??0)<t.periods&&!early&&<Btn alt off={busy} label={'Espèces reçues '+F(t.amount)} onPress={()=>confirmer(`Espèces de ${m.name} : ${F(t.amount)} ?`,()=>act('cash',{user:m.id},'Enregistré'))}/>}</>}</Card>)}</Grid>
    {payouts.map(p=><Card key={p.id}><T>{p.name} : {F(p.amount)}, {ST[p.status]||p.status}</T>{p.status==='failed'&&<Btn alt label="Réessayer" onPress={()=>act('retry',{payout:p.id},'Relancé')}/>}</Card>)}
    {ADMIN&&owner&&<Card><Field label="Annonce aux membres" v={text} set={setText}/><Btn alt off={busy||!text} label="Envoyer" onPress={()=>act('announce',{text},'Annonce envoyée')}/></Card>}</>;
}

function Hero({t,members,owner,paid}:{t:Tontine;members:DetailData['members'];owner:boolean;paid:number}){
  const done=owner?members.reduce((a,m)=>a+(m.paid??0),0):paid,total=t.periods*(owner?Math.max(1,members.length):1);
  const pct=useTween(100*Math.min(1,done/Math.max(1,total)),1400),days=Math.max(0,Math.ceil((+new Date(t.payout_date)-Date.now())/864e5));
  return <Card><Image source={require('./assets/amis.webp')} resizeMode="cover" style={{width:'100%',height:190,borderRadius:10}}/><T s={{color:C.gold,fontWeight:'700'}}>{t.mode==='rotative'?'Tournante':'Épargne'}, {t.frequency==='weekly'?'chaque semaine':'chaque mois'}</T><T s={{fontSize:32,fontFamily:serif}}>{t.name}</T>
    <T s={{fontSize:20}}>{F(t.amount)} par échéance</T>
    <View style={{height:12,borderRadius:6,backgroundColor:C.bg}}><View style={{height:12,borderRadius:6,backgroundColor:C.gold,width:`${pct}%`}}/></View>
    <T s={{color:C.mute}}>{Math.round(pct)} % {owner?'collecté':'réglé'}. Reversement le {D(t.payout_date)}, dans {days} j.</T>
    {owner&&<T s={{color:C.mute}}>{members.length} membres. Collecté : {F(done*t.amount)}.</T>}
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{members.map((m,i)=><View key={i} style={{flexDirection:'row',alignItems:'center',gap:8,padding:5,paddingRight:12,borderRadius:30,backgroundColor:C.bg}}><Avatar src={m.photo} name={m.name} size={30}/><T s={{fontSize:13}}>{t.mode==='rotative'?`Tour ${i+1} : `:''}{m.name}</T></View>)}</View></Card>;
}

function Join({me,busy,join}:{me:Me;busy:boolean;join:()=>void}){
  const o=me.open;
  if(!o)return <Card><T s={{fontSize:26,fontFamily:serif}}>Aucune tontine ouverte</T><T s={{color:C.mute}}>L’organisateur ne l’a pas encore créée. Vous serez prêt dès son ouverture.</T></Card>;
  const rows=[['Type',o.mode==='rotative'?'Tournante : un membre reçoit à chaque tour':'Épargne : chacun récupère ses cotisations'],['Cotisation',F(o.amount)+(o.frequency==='weekly'?' par semaine':' par mois')],['Durée',o.periods+' échéances maximum'],['Début',D(o.start_date)],['Reversement',D(o.payout_date)],['Frais',Number(o.fee_pct)+' %'],['Déjà inscrits',String(o.members)]];
  return <Card><T s={{fontSize:28,fontFamily:serif}}>{o.name}</T>{rows.map(([l,v])=><View key={l} style={{flexDirection:'row',justifyContent:'space-between',gap:16,paddingVertical:9,borderTopWidth:1,borderColor:C.line}}><T s={{color:C.mute}}>{l}</T><T s={{fontWeight:'700',flexShrink:1,textAlign:'right'}}>{v}</T></View>)}
    <Btn off={busy} label="Rejoindre la tontine" onPress={()=>confirmer(`Vous engager à cotiser ${F(o.amount)} ?`,join)}/></Card>;
}

function Create({run,busy,done}){
  const[f,on]=useForm({mode:'epargne',frequency:'weekly',fee_pct:'0',start_date:new Date().toISOString().slice(0,10),auto_payout:false});
  return <Card><T s={{fontSize:20,fontWeight:'800'}}>Créer une tontine</T><Field label="Nom" v={f.name} set={on('name')}/>
    <Pick value={f.mode} set={on('mode')} options={[['epargne','Épargne'],['rotative','Tournante']]}/><Pick value={f.frequency} set={on('frequency')} options={[['weekly','Semaine'],['monthly','Mois']]}/>
    {[['amount','Montant (F)'],['periods','Nombre d’échéances'],['fee_pct','Frais (%)']].map(([k,l])=><Field key={k} label={l} v={f[k]} set={on(k)} keyboardType="numeric"/>)}
    <Field label="Début (AAAA-MM-JJ)" v={f.start_date} set={on('start_date')}/><Field label="Reversement (AAAA-MM-JJ)" v={f.payout_date} set={on('payout_date')}/>
    <T>Reversement automatique</T><Pick value={f.auto_payout} set={on('auto_payout')} options={[[false,'Non'],[true,'Oui']]}/><Btn off={busy} label="Créer" onPress={()=>run(async()=>{if(!f.payout_date)throw Error('Date de reversement requise');await done((await api('tontines',f)).id)})}/></Card>;
}

function Profile({me,run,busy,reload,logout,done}){
  const u=me.user;const[f,on]=useForm({name:u.name,network:NETS.GN.some(n=>n[0]===u.network)?u.network:'orange_gn'});
  return <Grid><Card><PhotoField v={f.photo??u.photo} set={on('photo')} run={run}/><Field label="Nom complet" v={f.name} set={on('name')}/><T s={{fontWeight:'700'}}>Opérateur de réception</T><Network f={f} on={on}/><T s={{color:C.mute}}>{u.email}, {u.phone}</T><Btn off={busy} label="Enregistrer" onPress={()=>run(async()=>{await api('profile',f);await reload()},'Enregistré')}/></Card>
    {ADMIN&&u.role!=='admin'&&<Card><Field label="Code organisateur" v={f.code} set={on('code')} secureTextEntry/><Btn off={busy} label="Devenir organisateur" onPress={()=>run(async()=>{await api('organizer',{code:f.code});await reload()},'Mode organisateur activé')}/></Card>}
    <Card><Field label="Mot de passe actuel" v={f.old} set={on('old')} secureTextEntry/><Field label="Nouveau" v={f.next} set={on('next')} secureTextEntry/><Btn alt off={busy} label="Changer" onPress={()=>run(async()=>{const r=await api('password',{old:f.old,next:f.next});if(r.token)await done(r.token)},'Mot de passe changé')}/></Card><Card><Btn alt label="Se déconnecter" onPress={logout}/></Card></Grid>;
}

const resetKey=web?new URLSearchParams(location.search).get('token'):null;
const confirmer=(q,ok)=>{if(web){if(window.confirm(q))ok()}else Alert.alert('Confirmation',q,[{text:'Annuler',style:'cancel'},{text:'Confirmer',onPress:ok}])};
const ALL=[['home','Accueil'],['tontines','Tontines'],['plan','Échéancier'],['history','Historique'],['alerts','Alertes'],['profile','Profil']];
const TABS=ALL.filter(([k])=>ADMIN?k!=='plan'&&k!=='history':k!=='plan'&&k!=='alerts').map(([k,l])=>[k,k==='history'?'Activité':k==='tontines'?'Tontine':l]);
export default function App(){
  const[ready,setReady]=useState(false),[me,setMe]=useState<Me|null>(null),[page,setPage]=useState<string|number>('home'),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[code,setCode]=useState(''),[slip,setSlip]=useState<Op|null>(null),[q,setQ]=useState(''),[hide,setHide]=useState(false),[ops,setOps]=useState('');
  hidden=hide;
  const[auth,setAuth]=useState<boolean|null>(null),[resetting,setResetting]=useState(!!resetKey);
  const wide=useWindowDimensions().width>800;
  const seen=useRef<number|null>(null);
  const reload=async()=>{const m:Me=await api('me'),n=m.history.filter(h=>h.kind==='Cotisation'&&h.status==='paid').length;
    if(seen.current!==null&&n>seen.current)setMsg('Bravo, cotisation confirmée !');seen.current=n;setMe(m)};
  const run=async(fn:()=>unknown,ok?:string)=>{setBusy(true);setMsg('');try{await fn();if(ok)setMsg(m=>m||ok)}catch(e){setMsg(e.message)}setBusy(false)};
  const done=async t=>{token=t;await store.set(t);await reload()};
  const clear=async()=>{token=null;seen.current=null;setAuth(false);setMe(null);setPage('home');await store.set(null)};
  onExpire=clear;
  // Statut des paiements actualisé au retour dans l’application.
  useEffect(()=>{const sub=AppState.addEventListener('change',x=>{if(x==='active'&&token)reload().catch(()=>{})});return()=>sub.remove()},[]);
  const logout=()=>{api('logout',{}).catch(()=>{});clear()};
  useEffect(()=>{run(async()=>{token=await store.get();if(token)await reload()}).then(()=>setReady(true))},[]);
  const go=(p:string|number)=>{setSlip(null);setMsg('');setPage(p)};
  if(!ready)return <View style={{flex:1,backgroundColor:'#03050b',...(web&&{height:'100vh'})}}/>;
  let body:React.ReactNode=null;
  if(ready&&!me)body=<View style={{width:'100%',maxWidth:460,alignSelf:'center'}}>{resetting?<Reset run={run} done={()=>{setResetting(false);setAuth(false)}}/>:<Auth run={run} done={done} busy={busy} start={!!auth}/>}</View>;
  if(me){
    const mine=me.tontines.filter(t=>t.is_member),all=mine.flatMap(dates).sort((a,b)=>+a.d-+b.d),sum=k=>me.history.filter(h=>h.kind===k&&h.status==='paid').reduce((a,h)=>a+h.amount,0);
    const props={me,run,busy,reload};
    if(ADMIN&&me.user.role!=='admin')body=<><T>Application réservée à l’organisateur.</T><Profile {...props} logout={logout} done={done}/></>;
    else if(ADMIN&&page==='home')body=<Organizer me={me} money={F} open={go} load={id=>api('tontine/'+id)}/>;
    else if(page==='home'&&!mine.length)body=<><T s={{fontSize:30,fontFamily:serif}}>Bienvenue, {me.user.name.split(' ')[0]}</T><Join me={me} busy={busy} join={()=>run(async()=>{await api('join',{});await reload()},'Bienvenue dans la tontine')}/></>;
    else if(page==='home')body=<Dashboard me={me} all={all} money={F} open={go} hide={hide} toggle={()=>setHide(!hide)}/>;
    else if(page==='tontines'){const one=[...me.tontines].sort((x,y)=>y.id-x.id)[0];
      body=one?<Detail key={one.id} id={one.id} {...props}/>:ADMIN?<Card><T s={{fontSize:26,fontFamily:serif}}>Aucune tontine</T><Btn label="Créer la tontine" onPress={()=>go('new')}/></Card>:<Join me={me} busy={busy} join={()=>run(async()=>{await api('join',{});await reload()},'Bienvenue dans la tontine')}/>}
    else if(page==='new')body=<Create run={run} busy={busy} done={async id=>{await reload();setPage(id)}}/>;
    else if(page==='plan')body=<Grid>{all.map(x=><Row key={x.t.id+'-'+x.k} a={x.t.name} b={`${D(x.d)} : ${F(x.t.amount)}`} c={x.state}/>)}</Grid>;
    else if(page==='history'&&!me.history.length)body=<Card><T s={{fontSize:22,fontFamily:serif}}>Aucun versement</T><T s={{color:C.mute}}>Vos cotisations et reçus apparaîtront ici.</T></Card>;
    else if(page==='history')body=<><Btn alt label="Exporter CSV" onPress={()=>run(async()=>exportCSV(me.history))}/><Grid>{me.history.map((h,i)=><Row key={i} a={`${h.kind} : ${F(h.amount)}`} b={h.name} c={`${D(h.created_at)}, ${ST[h.status]||h.status}`}>{h.status==='paid'&&<Pressable onPress={()=>setSlip(h)} accessibilityRole="button" style={{paddingVertical:6}}><T s={{color:C.gold,fontWeight:'700'}}>Voir le reçu</T></Pressable>}</Row>)}</Grid></>;
    else if(page==='alerts')body=<><Btn alt label="Tout marquer lu" onPress={()=>run(async()=>{await api('read',{});await reload()})}/><Grid>{me.notes.map((n,i)=><Row key={i} a={n.body} b={D(n.created_at)} c={n.read?'':'Nouveau'}/>)}</Grid></>;
    else if(page==='profile')body=<Profile {...props} logout={logout} done={done}/>;
    else body=<Detail key={page} id={page} {...props}/>;
  }
  if(me&&!ADMIN&&(page==='history'||page==='plan'))body=<><View style={{flexDirection:'row',alignSelf:'center',backgroundColor:C.surface,borderRadius:30,padding:4}}>{[['history','Historique'],['plan','Échéancier']].map(([k,l])=><Pressable key={k} onPress={()=>go(k)} accessibilityRole="button" style={{paddingHorizontal:22,paddingVertical:10,borderRadius:26,backgroundColor:page===k?C.raise:'transparent'}}><T s={{fontWeight:'700',color:page===k?C.gold:C.mute}}>{l}</T></Pressable>)}</View>{body}</>;
  if(slip&&me&&page==='history')body=<View style={[card,{width:'100%',maxWidth:440,alignSelf:'center',gap:12}]}><T s={{fontSize:24,fontFamily:serif,textAlign:'center'}}>Reçu de versement</T><Image source={require('./assets/atelier.webp')} resizeMode="cover" style={{width:'100%',height:180,borderRadius:10}}/><T s={{fontSize:34,fontFamily:serif,textAlign:'center'}}>{F(slip.amount)}</T>
    {[['Opération',slip.kind],['Tontine',slip.name],['Date',D(slip.created_at)],['Statut',ST[slip.status]]].map(([l,v])=><View key={l} style={{flexDirection:'row',justifyContent:'space-between',borderBottomWidth:1,borderColor:C.line,paddingBottom:8}}><T s={{color:C.mute}}>{l}</T><T s={{fontWeight:'700'}}>{v}</T></View>)}
    <Btn label={web?'Télécharger':'Partager'} onPress={()=>run(async()=>receipt(slip))}/><Btn alt label="Retour" onPress={()=>setSlip(null)}/></View>;
  const nav=me&&<View style={{backgroundColor:C.navy,borderColor:C.line,borderRightWidth:wide?1:0,borderTopWidth:wide?0:1,flexDirection:wide?'column':'row',width:wide?240:'100%',padding:wide?14:6,gap:4}}>{wide&&<Pressable onPress={()=>{if(web&&!ADMIN)location.assign('/')}} accessibilityLabel="Page d’accueil" style={{flexDirection:'row',alignItems:'center',gap:10,padding:10,marginBottom:12}}><Image source={require('./assets/icon.png')} style={{width:40,height:40,borderRadius:12}}/><View><T s={{color:'#fff',fontSize:18,fontFamily:serif}}>COOPEC-NET</T><T s={{color:'#aeb6c9',fontSize:11}}>{ADMIN?'Organisateur':'Espace membre'}</T></View></Pressable>}{wide&&<Pressable onPress={()=>go('profile')} accessibilityRole="button" style={{flexDirection:'row',alignItems:'center',gap:12,padding:10,marginBottom:10,borderBottomWidth:1,borderColor:'#ffffff1f'}}><View style={{borderWidth:2,borderColor:C.gold,borderRadius:30}}><Avatar src={me.user.photo} name={me.user.name} size={48}/></View><View style={{flex:1}}><T s={{color:'#fff',fontWeight:'800',fontSize:14}}>{me.user.name}</T><T s={{color:me.user.photo?'#aeb6c9':C.gold,fontSize:12}}>{me.user.photo?(ADMIN?'Organisateur':'Membre'):'Ajouter ma photo'}</T></View></Pressable>}{TABS.map(([k,l])=><Pressable key={k} onPress={()=>go(k)} accessibilityRole="button" style={{flex:wide?undefined:1,flexDirection:wide?'row':'column',alignItems:'center',gap:wide?12:3,paddingVertical:wide?13:8,paddingHorizontal:wide?14:0,borderRadius:12,backgroundColor:page===k?'#ffffff14':'transparent'}}><Icon name={k} color={page===k?'#d9b96f':'#aeb6c9'}/><Text numberOfLines={1} style={{color:page===k?'#d9b96f':'#fff',fontSize:wide?16:10,textAlign:wide?'left':'center'}}>{l}</Text></Pressable>)}</View>;
  // Sur le web, l’accueil et la connexion membres sont le site Next.js.
  if(web&&!ADMIN&&ready&&!me&&!busy&&!token){location.replace('/connexion/');return null}
  return <SafeAreaView style={{flex:1,backgroundColor:C.bg,flexDirection:wide?'row':'column-reverse',paddingTop:StatusBar.currentHeight||0,...(web&&{height:'100vh'})}}>{nav}
    <ScrollView key={page} style={{flex:1}} contentContainerStyle={{padding:wide?28:14,gap:14}} keyboardShouldPersistTaps="handled" refreshControl={me?<RefreshControl refreshing={busy} onRefresh={()=>run(reload)}/>:undefined}>
      {msg?<Card><T s={{color:C.gold,fontWeight:'700'}}>{msg}</T></Card>:null}<View style={{width:'100%',maxWidth:page==='home'?1240:880,alignSelf:'center',gap:14}}>{body}</View></ScrollView></SafeAreaView>;
}
