import {neon} from '@neondatabase/serverless';
import {hmac,same,saspay} from './lib.js';
import {neonAuth,sessionUser} from './auth.js';
import {due,closed,notStarted} from './rules.js';
import {collect,reconcile,cron,schedule,send,notify} from './money.js';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization,Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'};
const json=(d,status=200)=>Response.json(d,{status,headers:cors});
const fail=(m,s=400)=>{throw Object.assign(new Error(m),{http:s})};

async function api(req,env,sql,path){
  const b=req.method==='POST'?(await req.json().catch(()=>null))||{}:{};
  const origin=new URL(req.url).origin;
  const auth=async(p,o)=>{
    let r;try{r=await neonAuth(env,origin,p,o)}catch(e){console.log(e);fail('Service de connexion injoignable : vérifiez NEON_AUTH_URL',502)}
    if(/origin|callback.?url/i.test(`${r.data?.code} ${r.data?.message}`))fail(`Domaine non autorisé : ajoutez ${origin} dans Neon Auth`,403);
    return r;
  };
  const email=String(b.email||'').trim().toLowerCase();
  if(path==='register'){
    const phone=String(b.phone||'').replace(/[\s-]/g,'');
    if(!/^\S+@\S+\.\S+$/.test(email))fail('Adresse e-mail invalide');
    if(!/^\+2246\d{8}$/.test(phone))fail('Numéro guinéen : +224 6XX XX XX XX');
    if(!b.name?.trim())fail('Nom obligatoire');
    if(!['orange_gn','mtn_gn'].includes(b.network))fail('Opérateur non pris en charge');
    if(!okPhoto(b.photo))fail('Photo obligatoire');
    if(String(b.password||'').length<8)fail('Mot de passe : 8 caractères minimum');
    const[taken]=await sql`select 1 x from users where phone=${phone}`;
    if(taken)fail('Numéro déjà inscrit');
    let r=await auth('/sign-up/email',{body:{email,password:b.password,name:b.name.trim().slice(0,60)}});
    // Compte Neon déjà créé sans profil : connexion, puis création du profil.
    if(!r.ok)r=await auth('/sign-in/email',{body:{email,password:b.password}});
    if(!r.ok)fail('Inscription refusée : '+(r.data?.message||'e-mail déjà utilisé ?'));
    if(!r.token)fail('Vérifiez votre e-mail, puis connectez-vous');
    // Un seul organisateur.
    const[{admins}]=await sql`select count(*)::int admins from users where role='admin'`;
    const role=!admins&&b.adminCode&&same(b.adminCode,env.ADMIN_CODE)?'admin':'member';
    await sql`insert into users(auth_id,email,name,phone,country,network,role,photo) values(${r.data.user.id},${email},${b.name.trim().slice(0,60)},${phone},'GN',${b.network},${role},${b.photo}) on conflict(auth_id) do nothing`;
    return{token:r.token};
  }
  if(path==='login'){
    const r=await auth('/sign-in/email',{body:{email,password:String(b.password||'')}});
    if(!r.ok||!r.token)fail(r.status===429?'Trop de tentatives, patientez':r.status===403?'E-mail non vérifié':'Identifiants incorrects',r.status===429?429:401);
    return{token:r.token};
  }
  if(path==='forgot'){
    await auth('/request-password-reset',{body:{email,redirectTo:origin+'/'}});
    return{ok:1}; // Réponse identique, que le compte existe ou non.
  }
  if(path==='reset'){
    const r=await auth('/reset-password',{body:{token:String(b.token),newPassword:String(b.password)}});
    if(!r.ok)fail('Lien expiré ou mot de passe trop court');
    return{ok:1};
  }
  const token=req.headers.get('Authorization')?.slice(7);
  const session=await sessionUser(env,origin,token);
  const[u]=session?await sql`select * from users where auth_id=${session.id}`:[];
  if(!u)fail('Connexion requise',401);
  if(path==='logout'){await auth('/sign-out',{token,body:{}});return{ok:1}}
  const admin=()=>u.role==='admin'||fail('Réservé à l’organisateur',403);
  const log=(a,d)=>sql`insert into audit(actor,action,detail) values(${u.id},${a},${d})`;
  const tontine=async id=>(await sql`select * from tontines where id=${+id}`)[0]||fail('Tontine introuvable',404);
  const[root,id,action]=path.split('/');

  if(root==='me'){
    await reconcile(env,sql,u.id,5);
    const tontines=await sql`select t.*,(select count(*)::int from members where tontine_id=t.id) members,exists(select 1 from members where tontine_id=t.id and user_id=${u.id}) is_member,(select count(*)::int from contributions where tontine_id=t.id and user_id=${u.id} and status='paid') paid from tontines t where t.owner_id=${u.id} or exists(select 1 from members m where m.tontine_id=t.id and m.user_id=${u.id}) order by t.id desc`;
    for(const t of tontines)t.periods=due(t,t.members);
    const history=await sql`select * from (select 'Cotisation' kind,c.id,c.amount,c.status,c.created_at,t.name from contributions c join tontines t on t.id=c.tontine_id where c.user_id=${u.id} union all select 'Reversement',p.id,p.amount,p.status,p.created_at,t.name from payouts p join tontines t on t.id=p.tontine_id where p.user_id=${u.id}) x order by created_at desc limit 100`;
    const notes=await sql`select body,read,created_at from notifications where user_id=${u.id} order by id desc limit 30`;
    // Conditions visibles avant d’adhérer.
    const[open]=await sql`select t.name,t.mode,t.frequency,t.amount,t.periods,t.fee_pct,t.start_date,t.payout_date,(select count(*)::int from members where tontine_id=t.id) members from tontines t order by t.id desc limit 1`;
    return{open:open??null,user:{id:u.id,email:u.email,name:u.name,phone:u.phone,photo:u.photo,role:u.role,country:u.country,network:u.network},tontines,history,notes};
  }
  if(path==='profile'){
    if(!b.name?.trim()||!['orange_gn','mtn_gn'].includes(b.network))fail('Nom et opérateur requis');
    if(b.photo&&!okPhoto(b.photo))fail('Photo invalide');
    await sql`update users set name=${b.name.trim().slice(0,60)},country='GN',network=${b.network},photo=coalesce(${b.photo||null},photo) where id=${u.id}`;return{ok:1};
  }
  if(path==='password'){
    const r=await auth('/change-password',{token,body:{currentPassword:String(b.old),newPassword:String(b.next),revokeOtherSessions:true}});
    if(!r.ok)fail('Mot de passe actuel incorrect ou nouveau trop court');
    return{ok:1,token:r.token};
  }
  if(path==='organizer'){
    const[{n}]=await sql`select count(*)::int n from audit where actor=${u.id} and action='organizer-fail' and at>now()-interval '1 hour'`;
    if(n>=5)fail('Trop de tentatives, patientez',429);
    if(!same(String(b.code||''),env.ADMIN_CODE)){await log('organizer-fail','');fail('Code organisateur incorrect')}
    const done=await sql`update users set role='admin' where id=${u.id} and not exists(select 1 from users where role='admin') returning id`;
    if(!done.length)fail('Un organisateur existe déjà',403);await log('organizer','');return{ok:1};
  }
  if(path==='read'){await sql`update notifications set read=true where user_id=${u.id}`;return{ok:1}}
  if(path==='join'){
    // Une seule tontine : aucun code à saisir.
    const[t]=await sql`select * from tontines order by id desc limit 1`;
    if(!t)fail('Aucune tontine ouverte');
    const[already]=await sql`select 1 x from members where tontine_id=${t.id} and user_id=${u.id}`;
    if(already)return{id:t.id};
    if(closed(t))fail('Tontine clôturée');
    if(t.mode==='rotative'&&new Date(t.start_date).toISOString().slice(0,10)<new Date().toISOString().slice(0,10))fail('Tour déjà commencé');
    if(t.mode==='rotative'){const[{n}]=await sql`select count(*)::int n from members where tontine_id=${t.id} and user_id<>${u.id}`;if(n>=t.periods)fail('Groupe complet')}
    await sql`insert into members(tontine_id,user_id) values(${t.id},${u.id}) on conflict do nothing`;
    await notify(sql,t.owner_id,`${u.name} a rejoint ${t.name}`);
    return{id:t.id};
  }
  if(root==='tontines'&&!id){
    if(req.method==='POST'&&(await sql`select 1 x from tontines where payout_date>=current_date limit 1`).length)fail('La tontine existe déjà');
    admin();
    const name=String(b.name||'').trim().slice(0,80),date=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(Date.parse(d));
    if(!name)fail('Nom obligatoire');
    if(!['epargne','rotative'].includes(b.mode)||!['weekly','monthly'].includes(b.frequency))fail('Type ou rythme invalide');
    if(!Number.isInteger(+b.amount)||+b.amount<1000||+b.amount*+b.periods>2000000000)fail('Montant : minimum 1 000 GNF, total maximal 2 milliards');
    if(!Number.isInteger(+b.periods)||+b.periods<1||+b.periods>104)fail('Échéances : de 1 à 104');
    if(!(+b.fee_pct>=0&&+b.fee_pct<=20))fail('Frais : de 0 à 20 %');
    if(!date(b.start_date)||!date(b.payout_date))fail('Dates invalides');
    if(b.payout_date<b.start_date)fail('Reversement avant le début');
    const code=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
    const[t]=await sql`insert into tontines(name,code,mode,frequency,amount,periods,fee_pct,start_date,payout_date,auto_payout,owner_id) values(${name},${code},${b.mode},${b.frequency},${+b.amount},${+b.periods},${+b.fee_pct||0},${b.start_date},${b.payout_date},${!!b.auto_payout},${u.id}) returning id`;
    await log('create',name);return t;
  }
  if(root==='tontine'){
    const t=await tontine(id);
    const[{m:size}]=await sql`select count(*)::int m from members where tontine_id=${t.id}`;
    t.periods=due(t,size);
    const[member]=await sql`select 1 x from members where tontine_id=${t.id} and user_id=${u.id}`;
    const owner=u.role==='admin'&&t.owner_id===u.id;
    if(!member&&!owner)fail('Accès refusé',403);
    if(action==='pay'){if(!member)fail('Non inscrit');return collect(env,sql,u,(await tontine(id)))}
    if(!action){
      // Confidentialité : les montants des autres ne sortent jamais pour un membre.
      if(!owner){
        const members=await sql`select u.name,u.photo from members m join users u on u.id=m.user_id where m.tontine_id=${t.id} order by m.turn`;
        const{owner_id,...pub}=t;return{t:pub,members,owner};
      }
      const members=await sql`select u.id,u.name,u.phone,u.photo,(select count(*)::int from contributions c where c.user_id=u.id and c.tontine_id=m.tontine_id and status='paid') paid from members m join users u on u.id=m.user_id where m.tontine_id=${t.id} order by m.turn`;
      const payouts=await sql`select p.*,u.name from payouts p join users u on u.id=p.user_id where tontine_id=${t.id} order by p.id desc`;
      return{t,members,payouts,owner};
    }
    if(!owner)fail('Réservé à l’organisateur',403);
    if(action==='remove'){
      const[{n}]=await sql`select count(*)::int n from contributions where tontine_id=${t.id} and user_id=${+b.user} and status in('paid','pending')`;
      if(n)fail('Membre avec des cotisations : retrait impossible');
      await sql`delete from members where tontine_id=${t.id} and user_id=${+b.user}`;return{ok:1};
    }
    if(action==='cash'){
      if(!(await sql`select 1 x from members where tontine_id=${t.id} and user_id=${+b.user}`).length)fail('Membre inconnu');
      if(closed(t))fail('Tontine clôturée');
      if(notStarted(t))fail('Tour pas encore commencé');
      // Verrou : deux clics simultanés n’enregistrent jamais deux fois.
      const[,rows]=await sql.transaction([
        sql`select pg_advisory_xact_lock(${t.id}::int,${+b.user}::int)`,
        sql`insert into contributions(tontine_id,user_id,amount,status,method,paid_at) select ${t.id}::int,${+b.user}::int,${t.amount}::int,'paid','cash',now() where (select count(*) from contributions where tontine_id=${t.id} and user_id=${+b.user} and status='paid')<${t.periods}::int and not exists(select 1 from contributions where tontine_id=${t.id} and user_id=${+b.user} and method='cash' and created_at>now()-interval '10 seconds') returning id`]);
      if(!rows.length)fail('Cotisations complètes ou déjà enregistrée');
      await log('cash',`${t.id}:${b.user}`);return{ok:1};
    }
    if(action==='payout'){
      await schedule(sql,await tontine(id));
      const list=await sql`select * from payouts where tontine_id=${t.id} and status='pending' limit 8`;
      for(const p of list)await send(env,sql,p);
      await log('payout',t.id);return{sent:list.length};
    }
    if(action==='retry'){
      await sql`update payouts set status='pending',attempt=attempt+1,ref=null where id=${+b.payout} and tontine_id=${t.id} and status='failed'`;
      await log('retry',b.payout);return{ok:1};
    }
    if(action==='announce'){
      await sql`insert into notifications(user_id,body) select user_id,${t.name+' : '+String(b.text).slice(0,300)} from members where tontine_id=${t.id}`;
      return{ok:1};
    }
  }
  if(path==='admin/countries'){admin();return saspay(env,'/countries/')}
  fail('Route inconnue',404);
}

const okPhoto=(p:unknown)=>typeof p==='string'&&p.length<120000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(p);
let migrated:Promise<unknown>|undefined;
export default{
  async fetch(req,env){
    const{pathname}=new URL(req.url);
    if(!pathname.startsWith('/api/'))return env.ASSETS?env.ASSETS.fetch(req):new Response('Introuvable',{status:404});
    if(req.method==='OPTIONS')return new Response(null,{headers:cors});
    const missing=['DATABASE_URL','NEON_AUTH_URL'].filter(k=>!env[k]);
    if(missing.length)return json({error:'Configuration manquante : '+missing.join(', ')},500);
    const sql=neon(env.DATABASE_URL),path=pathname.slice(5);
    await(migrated??=sql`alter table users add column if not exists photo text`);
    try{
      if(path==='webhook'){
        const raw=await req.text(),ts=req.headers.get('X-Webhook-Timestamp');
        if(!ts||!env.SASPAY_WEBHOOK_SECRET||Math.abs(Date.now()/1000-ts)>300||!same(req.headers.get('X-Webhook-Signature'),await hmac(env.SASPAY_WEBHOOK_SECRET,`${ts}.${raw}`)))return json({error:'signature'},401);
        await reconcile(env,sql);return json({ok:1});
      }
      return json(await api(req,env,sql,path));
    }catch(e){
      console.log(e);
      if(e.http||e.status)return json({error:e.message},e.http||502);
      const m=String(e.message);
      const hint=/does not exist/.test(m)?'Base non initialisée : exécutez schema.sql':/password authentication|connecting to database/i.test(m)?'Base inaccessible : vérifiez DATABASE_URL':/^(Cotisations|Paiement|Tontine)/.test(m)?m:null;
      return json({error:hint||'Erreur serveur'},hint===m?400:500);
    }
  },
  async scheduled(_,env){await cron(env,neon(env.DATABASE_URL))}
};
