import type {Env,Sql,Tontine,User} from './types';
import {saspay} from './lib.js';
import {addPeriods,due,closed,notStarted} from './rules.js';
export const notify=(sql,user,body,key:string|null=null)=>sql`insert into notifications(user_id,body,key) values(${user},${body},${key}) on conflict(key) do nothing`;
const customer=u=>({email:u.email||`${u.phone.replace(/\D/g,'')}@coopec-net.app`,first_name:u.name.split(' ')[0],last_name:u.name.split(' ').slice(1).join(' ')||u.name,phone:u.phone});

export async function collect(env:Env,sql:Sql,u:User,t:Tontine){
  if(closed(t))throw new Error('Tontine clôturée');
  if(notStarted(t))throw new Error('Cotisations ouvertes à la date de début');
  const[{m}]=await sql`select count(*)::int m from members where tontine_id=${t.id}`;
  // Verrou par membre : jamais deux paiements lancés en même temps.
  const[,rows]=await sql.transaction([
    sql`select pg_advisory_xact_lock(${t.id}::int,${u.id}::int)`,
    sql`insert into contributions(tontine_id,user_id,amount) select ${t.id}::int,${u.id}::int,${t.amount}::int where not exists(select 1 from contributions where tontine_id=${t.id} and user_id=${u.id} and status='pending' and created_at>now()-interval '2 minutes') and (select count(*) from contributions where tontine_id=${t.id} and user_id=${u.id} and (status='paid' or (status='pending' and created_at>now()-interval '10 minutes')))<${due(t,m)}::int returning id`]);
  const c=rows[0];
  if(!c)throw new Error('Paiement déjà en cours ou cotisations complètes');
  try{
    const p=await saspay(env,'/payments/softpay/',{amount:t.amount+'.00',currency:currency(u.country),country:u.country,network:u.network,description:`Cotisation ${t.name}`,customer:customer(u)},'contrib-'+c.id);
    await sql`update contributions set ref=${p.id} where id=${c.id}`;
    return{checkout_url:p.checkout_url||null};
  }catch(e){if(e.status>=400&&e.status<500)await sql`update contributions set status='failed' where id=${c.id}`;throw e}
}
export const currency=c=>['TG','BJ','CI','SN','BF','ML','NE'].includes(c)?'XOF':c==='CM'?'XAF':({GH:'GHS',NG:'NGN',KE:'KES',GN:'GNF',CD:'CDF'})[c]||'XOF';

async function send(env:Env,sql:Sql,p){
  const[claimed]=await sql`update payouts set status='processing',error=null where id=${p.id} and status='pending' returning *`;
  if(!claimed)return;
  const[u]=await sql`select * from users where id=${p.user_id}`;
  try{
    const r=await saspay(env,'/payouts/initialize/',{amount:p.amount+'.00',currency:currency(u.country),country:u.country,method:u.network,recipient:{msisdn:u.phone},customer:customer(u)},`payout-${p.id}-${p.attempt}`);
    await sql`update payouts set ref=${r.id} where id=${p.id}`;
  }catch(e){
    const refused=e.status>=400&&e.status<500&&e.status!==409;
    await sql`update payouts set status=${refused?'failed':'processing'},error=${e.message} where id=${p.id}`;
  }
}
export async function schedule(sql:Sql,t:Tontine){
  const members=await sql`select m.user_id,row_number() over(order by m.turn)::int k,(select count(*)::int from contributions c where c.tontine_id=m.tontine_id and c.user_id=m.user_id and c.status='paid') paid,exists(select 1 from contributions c where c.tontine_id=m.tontine_id and c.user_id=m.user_id and c.status='pending' and c.created_at>now()-interval '1 day') waiting from members m where m.tontine_id=${t.id}`;
  const due:[number,number,number][]=[];
  if(t.mode==='epargne'){
    // Épargne : reversement après le jour limite, sans paiement en attente.
    if(closed(t))for(const m of members)if(!m.waiting)due.push([m.user_id,0,Math.floor(m.paid*t.amount*(1-t.fee_pct/100))]);
  }else for(const m of members){
    const when=addPeriods(t.start_date,t.frequency,m.k);
    if(when<=new Date()&&members.every(x=>x.paid>=m.k))due.push([m.user_id,m.k,Math.floor(members.length*t.amount*(1-t.fee_pct/100))]);
  }
  for(const[user,turn,amount]of due)if(amount>0)await sql`insert into payouts(tontine_id,user_id,turn,amount) values(${t.id},${user},${turn},${amount}) on conflict(tontine_id,user_id,turn) do update set amount=excluded.amount where payouts.status='pending'`;
}
export async function reconcile(env:Env,sql:Sql,user:number|null=null,limit=6){
  for(const[table,path]of[['contributions','payments'],['payouts','payouts']]){
    const rows=table==='payouts'?await sql`select * from payouts where status='processing' and ref is not null and (${user}::int is null or user_id=${user}) order by random() limit ${limit}`:await sql`select * from contributions where status='pending' and ref is not null and (${user}::int is null or user_id=${user}) order by random() limit ${limit}`;
    for(const x of rows)try{
      const v=await saspay(env,`/${path}/${x.ref}/verify/`);
      const s=v.status==='SUCCESS'?'paid':['FAILED','CANCELLED','EXPIRED'].includes(v.status)?'failed':null;
      if(!s||(s==='paid'&&v.amount&&Math.round(+v.amount)!==x.amount))continue;
      if(table==='payouts')await sql`update payouts set status=${s} where id=${x.id}`;
      else await sql`update contributions set status=${s},paid_at=now() where id=${x.id}`;
      await notify(sql,x.user_id,`${table==='payouts'?'Reversement':'Cotisation'} de ${x.amount} : ${s==='paid'?'confirmé':'échoué'}`,`${table}-${x.id}-${s}-${x.attempt||1}`);
    }catch(e){console.log(e.message)}
  }
}
export async function cron(env,sql){
  await reconcile(env,sql,null,4);
  // Lot réduit à chaque passage pour rester sous la limite Cloudflare.
  for(const t of await sql`select * from tontines order by random() limit 8`){
    await schedule(sql,t);
    const[{size}]=await sql`select count(*)::int size from members where tontine_id=${t.id}`;
    const total=due(t,size);
    const step=t.frequency==='weekly'?'7 days':'1 month';
    await sql`with x as (select m.user_id,count(c.id)::int paid,least(${total}::int,(select count(*)::int from generate_series(${t.id}::int*0,${total}::int-1) g where (select start_date from tontines where id=${t.id})+g*${step}::interval<=current_date)) expected from members m left join contributions c on c.tontine_id=m.tontine_id and c.user_id=m.user_id and c.status='paid' where m.tontine_id=${t.id} group by m.user_id)
      insert into notifications(user_id,body,key) select user_id,${'Rappel : cotisation attendue pour '+t.name},'late-'||${t.id}::int||'-'||user_id||'-'||expected from x where paid<expected on conflict(key) do nothing`;
  }
  for(const p of await sql`select p.* from payouts p join tontines t on t.id=p.tontine_id where p.status='pending' and t.auto_payout order by random() limit 4`)await send(env,sql,p);
}
export {send};
