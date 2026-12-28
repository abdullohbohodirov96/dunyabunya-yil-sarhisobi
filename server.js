// dunyabunya MOON o'yini: bitta doimiy xona, hamma bitta QR orqali kiradi
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,KOD=(process.env.EKRAN_KOD||'').trim()||crypto.randomBytes(9).toString('hex'),MAX=+process.env.MAX||600,HOLAT=process.env.HOLAT||'/tmp/oyin-holat.json';
// savollar ochiq repoda shifrlangan turadi: kalit = EKRAN_KOD
function savollar(){const j=path.join(__dirname,'savollar.json');if(fs.existsSync(j))return JSON.parse(fs.readFileSync(j,'utf8'));
  const b=fs.readFileSync(path.join(__dirname,'savollar.enc')),d=crypto.createDecipheriv('aes-256-gcm',crypto.scryptSync(KOD,b.subarray(0,16),32),b.subarray(16,28));d.setAuthTag(b.subarray(28,44));
  try{return JSON.parse(Buffer.concat([d.update(b.subarray(44)),d.final()]).toString('utf8'))}catch{console.error("EKRAN_KOD noto'g'ri: savollar ochilmadi");process.exit(1)}}
const Q=savollar();
const T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',woff2:'font/woff2'};
const P=path.join(__dirname,'public'),F={};
(function yig(d){for(const n of fs.readdirSync(d)){const f=path.join(d,n);fs.statSync(f).isDirectory()?yig(f):F['/'+path.relative(P,f).split(path.sep).join('/')]=fs.readFileSync(f)}})(P);
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u=='/ok'){r.end('ok');return}if(u.startsWith('/p/'))return zax(q,r,u.slice(3));
  if(u=='/')u='/telefon.html';else if(u=='/ekran')u='/ekran.html';const b=F[u];if(!b){r.writeHead(302,{location:'/'});return r.end()}
  const e=u.split('.').pop();r.writeHead(200,{'content-type':T[e]||'application/octet-stream','cache-control':e=='html'?'no-cache':'public,max-age=86400'});r.end(b)});
const w=new WebSocketServer({server:srv,maxPayload:2048,perMessageDeflate:false});
// holat
const pl=new Map();let H={f:'kutish',i:-1,qulf:false,avto:true,g:0},boshi=0,tugash=0,tm=null,snap=0;
const KECH=1500; // sekin internetdagi javoblar yetib kelishi uchun
const ek=new Set(),yub=(s,o)=>{if(s&&s.readyState==1)s.send(typeof o=='string'?o:JSON.stringify(o))};
const hosts=o=>{const s=JSON.stringify(o);for(const e of ek)yub(e,s)};
const onl=()=>{let n=0;for(const p of pl.values())if(p.s)n++;return n};
const jav=()=>{let n=0;for(const p of pl.values())if(p.j&&p.j.i==H.i)n++;return n};
const qoldi=()=>Math.max(0,tugash-Date.now());
const saf=()=>[...pl.values()].sort((a,b)=>b.b-a.b||a.v-b.v);
const saqla=()=>{clearTimeout(snap);snap=setTimeout(()=>fs.writeFile(HOLAT,JSON.stringify({H,p:[...pl.values()].map(({s,...x})=>x)}),()=>{}),300)};
try{const o=JSON.parse(fs.readFileSync(HOLAT,'utf8'));for(const p of o.p)pl.set(p.id,p);H=o.H;if(H.f=='x2')H.f='jadval';if(['tayyor','savol'].includes(H.f)){H.f=H.i>0?'jadval':'kutish';H.i--}setTimeout(()=>avto(),6000)}catch{}
const q0=i=>!!(Q[i]&&Q[i].x>1);
function telH(p,orin){ // telefonga shaxsiy holat (to'g'ri javob faqat ochilgandan keyin)
  const o={t:'h',f:H.f,i:H.i,n:Q.length,x2:H.f!='x2'&&q0(H.i),no:H.i+2,b:p.b,ism:p.n,r:p.r},q=Q[H.i];
  if(q&&(H.f=='tayyor'||H.f=='savol')){o.q=q.t;o.a=q.a;o.s=q.s;o.qol=qoldi();if(p.j&&p.j.i==H.i)o.j=p.j.a}
  if(q&&H.f=='natija'){const j=p.j&&p.j.i==H.i?p.j:null;o.j=j?j.a:-1;o.a=q.a;o.c=q.c;o.e=q.e;o.rj=q.r||0;o.ok=!!(j&&j.a==q.c);o.x=j?j.x:0}
  if(H.f=='kutish'){o.k=p.k;o.l=[...pl.values()].map(x=>[x.k,x.n,x.r])}
  if(H.f=='final'){o.g=H.g||0;o.jp=pl.size}if(orin)o.o=orin;return o}
function ekH(){const q=Q[H.i],o={t:'h',f:H.f,i:H.i,n:Q.length,qulf:H.qulf,avto:H.avto!==false,g:H.g||0,on:onl(),jami:pl.size,jav:jav()};
  if(H.f=='x2'){o.no=H.i+2;o.qol=qoldi()}
  if(q&&H.f!='kutish'&&H.f!='x2'){o.x2=q.x>1;o.q=q.t;o.a=q.a;o.s=q.s;o.qol=qoldi();o.rj=q.r||0}
  if(q&&H.f=='natija'){o.c=q.c;o.e=q.e;o.san=q.a.map((_,k)=>{let n=0;for(const p of pl.values())if(p.j&&p.j.i==H.i&&p.j.a==k)n++;return n})}
  if(H.f=='jadval')o.top=saf().slice(0,5).map(p=>({id:p.k,n:p.n,r:p.r,b:p.b,x:p.j&&p.j.i==H.i?p.j.x:0}));
  if(H.f=='final'){o.top=saf().map(p=>({n:p.n,r:p.r,b:p.b}));o.q=null}
  if(H.f=='kutish')o.ism=[...pl.values()].map(p=>[p.k,p.n,p.s?1:0,p.r]);return o}
function tarqat(){let or=null;if(['natija','jadval','final'].includes(H.f)){or=new Map();saf().forEach((p,k)=>or.set(p.id,k+1))}
  for(const p of pl.values())if(p.s)yub(p.s,telH(p,or&&or.get(p.id)));hosts(ekH());saqla()}
// avtomatik o'tish: natija, jadval, g'oliblar
function avto(){if(!['natija','jadval','final'].includes(H.f))return;clearTimeout(tm);const k={natija:7500,jadval:4500,final:4000}[H.f];if(!(H.f=='final'&&H.g>=4))tm=setTimeout(keyingi,k)}
function faza(f){clearTimeout(tm);H.f=f;if(f!='final')H.g=0;
  if(f=='x2'){tugash=Date.now()+8000;tm=setTimeout(()=>faza('tayyor'),8000)}
  if(f=='tayyor'){H.i++;tugash=Date.now()+4000;tm=setTimeout(()=>faza('savol'),4000)}
  if(f=='savol'){const s=Q[H.i].s*1000;boshi=Date.now();tugash=boshi+s;tm=setTimeout(()=>faza('natija'),s+KECH)}
  if(f=='natija'){const q=Q[H.i];for(const p of pl.values()){const j=p.j;if(!j||j.i!=H.i||j.hs)continue;j.hs=1;j.x=j.a==q.c?(1000-Math.round(500*j.o/(q.s*1000)))*(q.x||1):0;p.b+=j.x;p.v+=j.o;if(j.x)p.t++}}
  tarqat();avto()}
let jt=0;const javX=()=>{if(!jt)jt=setTimeout(()=>{jt=0;hosts({t:'jav',n:jav(),on:onl()})},150)};
// telefonlardagi ishtirokchilar ro'yxati: faqat o'zgargani yuboriladi
let lt=0;const lq=new Map(),royX=(k,v)=>{if(H.f!='kutish')return;lq.set(k,v);if(!lt)lt=setTimeout(()=>{lt=0;const s=JSON.stringify({t:'is',l:[...lq].map(([k,v])=>v?[k,v.n,v.r]:[k])});lq.clear();if(H.f=='kutish')for(const p of pl.values())if(p.s)yub(p.s,s)},1200)};
let it=0;const ismX=()=>{if(H.f=='kutish'){if(!it)it=setTimeout(()=>{it=0;hosts(ekH())},250)}else javX()};
function keyingi(){
  if(H.f=='kutish'){if(pl.size)faza('tayyor')}
  else if(H.f=='savol')faza('natija');
  else if(H.f=='natija')faza(H.i>=Q.length-1?'final':'jadval');
  else if(H.f=='jadval')faza((Q[H.i+1]||{}).x>1?'x2':'tayyor'); // 5, 10, 15-savol oldidan X2 e'loni
  else if(H.f=='final'&&H.g<4){H.g++;hosts({t:'gol',g:H.g});if(H.g==4)tarqat();saqla();avto()}}
function yangidan(ism){clearTimeout(tm);H={f:'kutish',i:-1,qulf:false,avto:H.avto!==false,g:0};if(ism){for(const p of pl.values())if(p.s){yub(p.s,{t:'chiq'});p.s.p=null}pl.clear()}else for(const p of pl.values())Object.assign(p,{b:0,v:0,t:0,j:null});tarqat()}
// avatar va rang: [rasm 0-17, rang 0-7]
const rasmQoy=(p,r)=>{if(Array.isArray(r)&&Number.isInteger(r[0])&&Number.isInteger(r[1])&&r[0]>=0&&r[0]<18&&r[1]>=0&&r[1]<8)p.r=[r[0],r[1]]};
let kk=0;for(const p of pl.values())kk=Math.max(kk,p.k);
function qabul(s){s.tir=true;s.on('pong',()=>s.tir=true);s.on('error',()=>{});
  s.on('message',m=>{let d;try{d=JSON.parse(m)}catch{return}if(!d||typeof d!='object')return;
    if(d.t=='ek'){const a=Buffer.from(String(d.k)),b=Buffer.from(KOD);if(a.length!=b.length||!crypto.timingSafeEqual(a,b)){s.xato=(s.xato||0)+1;setTimeout(()=>yub(s,{t:'xato'}),400);if(s.xato>8)s.close();return}s.ek=1;ek.add(s);yub(s,ekH());return}
    if(s.ek){if(d.t=='key'&&d.f==H.f&&d.i==H.i)keyingi();else if(d.t=='qulf'){H.qulf=!H.qulf;hosts(ekH());saqla()}else if(d.t=='yangi')yangidan(!!d.ism);
      else if(d.t=='och'){for(const p of pl.values())if(p.k==d.k){if(p.s){yub(p.s,{t:'chiq'});p.s.p=null}pl.delete(p.id);royX(p.k,null);ismX();saqla()}}return}
    if(d.t=='kir'){const id=String(d.id||'').slice(0,40);if(id.length<8)return;let p=pl.get(id);
      if(!p){let n=String(d.n||'').normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g,'').replace(/\s+/g,' ').trim().slice(0,28);if(!n)return yub(s,{t:'ism'});
        if(H.qulf)return yub(s,{t:'yopiq'});if(pl.size>=MAX)return yub(s,{t:'toldi'});
        const bor=new Set([...pl.values()].map(x=>x.n.toLowerCase()));let m=n,k=2;while(bor.has(m.toLowerCase()))m=n+' '+k++;p={id,k:++kk,n:m,b:0,v:0,t:0,j:null,r:[0,0]};pl.set(id,p)}rasmQoy(p,d.r);
      if(p.s&&p.s!=s){const e=p.s;e.p=null;yub(e,{t:'boshqa'});setTimeout(()=>e.close(),1500)}p.s=s;s.p=p;yub(s,telH(p,['natija','jadval','final'].includes(H.f)?saf().indexOf(p)+1:0));royX(p.k,p);ismX();saqla();return}
    const p=s.p;if(!p)return;
    if(d.t=='av'){rasmQoy(p,d.r);royX(p.k,p);ismX();saqla();return}
    // javob: vaqt tugaguncha o'zgartirsa bo'ladi, oxirgisi hisob. Har biri tasdiqlanadi (yo'qolsa telefon qayta yuboradi)
    if(d.t=='j'&&H.f=='savol'&&d.i===H.i){const q=Q[H.i],a=d.a,n=d.n|0;if(!Number.isInteger(a)||a<0||a>=q.a.length)return;const e=p.j&&p.j.i==H.i?p.j:null;
      if(!e||n>e.n){const sv=Date.now()-boshi,o=Math.max(0,sv-2500,Math.min(sv,Number.isFinite(d.o)?d.o:sv));p.j={i:H.i,a,n,o:Math.min(q.s*1000,o),x:0};javX();saqla()}
      yub(s,{t:'ol',a:p.j.a,n,i:H.i})}
  });
  s.on('close',()=>{ek.delete(s);if(s.p&&s.p.s==s){s.p.s=null;ismX()}})}
w.on('connection',qabul);
// zaxira: jonli aloqa bloklangan tarmoqlar uchun oddiy so'rovlar (long polling)
const Z=new Map(),EE=require('events');
function zax(q,r,id){r.setHeader('cache-control','no-store');if(!/^[a-f0-9]{16,40}$/.test(id)){r.writeHead(400);return r.end()}
  let s=Z.get(id);if(!s){if(Z.size>=MAX){r.writeHead(503);return r.end()}s=new EE();Object.assign(s,{readyState:1,nav:[],r:null,ping(){},send(x){this.nav.push(x);this.ber()},ber(){if(this.r&&this.nav.length){const a=this.r;this.r=null;a.setHeader('content-type','application/json');a.end('['+this.nav.splice(0).join(',')+']')}},close(){if(this.readyState!=1)return;this.readyState=3;Z.delete(id);if(this.r){this.r.end('[]');this.r=null}this.emit('close')}});s.terminate=s.close;Z.set(id,s);qabul(s)}
  s.oxir=Date.now();if(q.method=='POST'){let b='';q.on('data',c=>{b+=c;if(b.length>2048)q.destroy()});q.on('end',()=>{s.emit('message',b);r.end('ok')});return}
  if(s.r)s.r.end('[]');s.r=r;s.bosh=Date.now();r.on('close',()=>{if(s.r==r)s.r=null});s.ber()}
setInterval(()=>{const t=Date.now();for(const s of Z.values()){if(s.r&&t-s.bosh>15000){s.r.end('[]');s.r=null}if(!s.r&&t-s.oxir>25000)s.close()}},3000);
setInterval(()=>{for(const s of w.clients){if(!s.tir){s.terminate();continue}s.tir=false;s.ping()}},20000);
srv.listen(PORT,()=>console.log('tayyor',PORT));
