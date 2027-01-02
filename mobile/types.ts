export interface Tontine{id:number;name:string;code:string;mode:'epargne'|'rotative';frequency:'weekly'|'monthly';amount:number;periods:number;paid:number;members:number;is_member:boolean;start_date:string;payout_date:string}
export type OpStatus='pending'|'processing'|'paid'|'failed';
export interface Op{kind:'Cotisation'|'Reversement';status:OpStatus;amount:number;name:string;created_at:string}
export interface Me{open?:{name:string;mode:'epargne'|'rotative';frequency:'weekly'|'monthly';amount:number;periods:number;fee_pct:number;start_date:string;payout_date:string;members:number}|null;user:{name:string;email:string;phone:string;role:'admin'|'member';photo?:string;country:string;network:string};tontines:Tontine[];history:Op[];notes:{body:string;created_at:string;read?:boolean}[]}
export interface DetailData{t:Tontine;owner:boolean;members:{id?:number;name:string;photo?:string;phone?:string;paid?:number}[];payouts?:{id:number;name:string;amount:number;status:OpStatus}[]}
