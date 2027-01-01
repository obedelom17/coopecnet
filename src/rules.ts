// Ajout de mois sans débordement (31 janvier + 1 mois = fin février).
export const addPeriods=(date,frequency,n)=>{const d=new Date(date);if(frequency==='weekly'){d.setUTCDate(d.getUTCDate()+7*n);return d}const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));return d};
const today=()=>new Date().toISOString().slice(0,10);
const day=d=>new Date(d).toISOString().slice(0,10);
// Tour commencé : le nombre de cotisations égale le nombre de membres.
export const due=(t,members)=>t.mode==='rotative'&&day(t.start_date)<=today()?Math.min(t.periods,members):t.periods;
export const closed=t=>t.mode==='epargne'&&day(t.payout_date)<today();
export const notStarted=t=>t.mode==='rotative'&&day(t.start_date)>today();
