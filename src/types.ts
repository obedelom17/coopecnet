export interface Env{DATABASE_URL:string;NEON_AUTH_URL:string;SASPAY_URL:string;SASPAY_PAYOUT_URL?:string;SASPAY_API_KEY:string;SASPAY_WEBHOOK_SECRET:string;ADMIN_CODE:string;ASSETS?:{fetch(r:Request):Promise<Response>}}
export type Status='pending'|'processing'|'paid'|'failed';
export interface Tontine{id:number;name:string;code:string;mode:'epargne'|'rotative';frequency:'weekly'|'monthly';amount:number;periods:number;fee_pct:number;start_date:string|Date;payout_date:string|Date;auto_payout:boolean;owner_id:number}
export interface User{id:number;name:string;email:string;phone:string;network:string;country:string;role:'admin'|'member'}
export type Sql=((s:TemplateStringsArray,...v:unknown[])=>Promise<any[]>)&{transaction(q:any[]):Promise<any[]>};
