// À lancer sur un serveur à IP fixe (liste blanche SasPay). Variables : SASPAY_URL, PORT.
import http from 'node:http';
http.createServer(async(q,s)=>{
  if(!q.url.startsWith('/payouts/'))return s.writeHead(404).end();
  let body='';for await(const c of q)body+=c;
  const h={};for(const k of['authorization','content-type','idempotency-key'])if(q.headers[k])h[k]=q.headers[k];
  try{const r=await fetch(process.env.SASPAY_URL+q.url,{method:q.method,headers:h,body:body||undefined});s.writeHead(r.status,{'content-type':'application/json'}).end(await r.text())}
  catch{s.writeHead(502).end()}
}).listen(process.env.PORT||8080);
