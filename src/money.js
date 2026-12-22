import {saspay} from './lib.js';
export const notify=(sql,user,body,key=null)=>sql`insert into notifications(user_id,body,key) values(${user},${body},${key}) on conflict(key) do nothing`;
const customer=u=>({email:u.email||`${u.phone.replace(/\D/g,'')}@coopec-net.app`,first_name:u.name.split(' ')[0],last_name:u.name.split(' ').slice(1).join(' ')||u.name,phone:u.phone});

export async function collect(env,sql,u,t){
  const[{n}]=await sql`select count(*)::int n from contributions where tontine_id=${t.id} and user_id=${u.id} and (status='paid' or (status='pending' and created_at>now()-interval '10 minutes'))`;
  if(n>=t.periods)throw new Error('Cotisations complètes ou en cours');
  const[c]=await sql`insert into contributions(tontine_id,user_id,amount) values(${t.id},${u.id},${t.amount}) returning id`;
  try{
    const p=await saspay(env,'/payments/softpay/',{amount:t.amount+'.00',currency:currency(u.country),country:u.country,network:u.network,description:`Cotisation ${t.name}`,customer:customer(u)},'contrib-'+c.id);
    await sql`update contributions set ref=${p.id} where id=${c.id}`;
    return{checkout_url:p.checkout_url||null};
  }catch(e){if(e.status>=400&&e.status<500)await sql`update contributions set status='failed' where id=${c.id}`;throw e}
}
export const currency=c=>['TG','BJ','CI','SN','BF','ML','NE'].includes(c)?'XOF':c==='CM'?'XAF':({GH:'GHS',NG:'NGN',KE:'KES',GN:'GNF',CD:'CDF'})[c]||'XOF';

async function send(env,sql,p){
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
export async function schedule(sql,t){
  const members=await sql`select m.user_id,row_number() over(order by m.turn)::int k,(select count(*)::int from contributions c where c.tontine_id=m.tontine_id and c.user_id=m.user_id and c.status='paid') paid from members m where m.tontine_id=${t.id}`;
  const due=[];
  if(t.mode==='epargne'){
    if(new Date(t.payout_date)<=new Date())for(const m of members)due.push([m.user_id,0,Math.floor(m.paid*t.amount*(1-t.fee_pct/100))]);
  }else for(const m of members){
    const when=new Date(t.start_date);t.frequency==='weekly'?when.setDate(when.getDate()+7*m.k):when.setMonth(when.getMonth()+m.k);
    if(when<=new Date()&&members.every(x=>x.paid>=m.k))due.push([m.user_id,m.k,Math.floor(members.length*t.amount*(1-t.fee_pct/100))]);
  }
  for(const[user,turn,amount]of due)if(amount>0)await sql`insert into payouts(tontine_id,user_id,turn,amount) values(${t.id},${user},${turn},${amount}) on conflict do nothing`;
}
export async function reconcile(env,sql){
  for(const[table,path]of[['contributions','payments'],['payouts','payouts']]){
    const rows=table==='payouts'?await sql`select * from payouts where status='processing' and ref is not null order by id limit 20`:await sql`select * from contributions where status='pending' and ref is not null order by random() limit 20`;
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
  await reconcile(env,sql);
  for(const t of await sql`select * from tontines`){
    await schedule(sql,t);
    const late=await sql`select m.user_id,count(c.id)::int paid from members m left join contributions c on c.tontine_id=m.tontine_id and c.user_id=m.user_id and c.status='paid' where m.tontine_id=${t.id} group by m.user_id`;
    const days=(Date.now()-new Date(t.start_date))/864e5;
    const expected=days<0?0:Math.min(t.periods,Math.floor(days/(t.frequency==='weekly'?7:30.44))+1);
    for(const l of late)if(l.paid<expected)await notify(sql,l.user_id,`Rappel : cotisation attendue pour ${t.name}`,`late-${t.id}-${l.user_id}-${expected}`);
  }
  for(const p of await sql`select p.* from payouts p join tontines t on t.id=p.tontine_id where p.status='pending' and t.auto_payout limit 15`)await send(env,sql,p);
}
export {send};
