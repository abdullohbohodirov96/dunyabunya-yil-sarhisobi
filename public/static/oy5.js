// MOON taklifnomasi: jonli 3D oy (NASA LRO / LOLA ma'lumotlari), osmon, animatsiyalar
{
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches, tel = matchMedia('(pointer:coarse)').matches || innerWidth < 700; // tel: telefon uchun yengil rejim
const hero = $('hero'), sky = $('osmon'), glc = $('oy3d'), oyq = $('oyq'), matn = $('matn'), dcv = $('chang'), c = sky.getContext('2d'), dc = dcv.getContext('2d');
const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v)), mix = (a,b,t) => a+(b-a)*t, ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2, norm = v => { const l = Math.hypot(...v); return v.map(x => x/l); };
// harflarga bo'lish
document.querySelectorAll('[data-harf],[data-soz]').forEach(e => { const t = e.textContent, w = 'soz' in e.dataset; e.setAttribute('aria-label', t); let i = 0;
  e.replaceChildren(...t.split(' ').flatMap((q,n,all) => { const g = document.createElement('span'); g.style.cssText = 'display:inline-block;white-space:nowrap'; g.ariaHidden = 'true'; for (const x of w ? [q] : [...q]) { const h = document.createElement('span'); h.className = 'h'; h.style.setProperty('--i', i++); h.textContent = x; g.append(h); } return n < all.length-1 ? [g,' '] : [g]; })); });

// ---------- 3D oy ----------
const E0 = [-0.2419219,0.97029573,0], N0 = [0.54258248,0.13528101,0.82903757], P0 = [0.80441161,0.20056234,-0.5591929], AM = 78*Math.PI/180;
const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const PACK = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,x,y,z;uniform float hz;void main(){o=vec4(texture(a,v).r,texture(x,v).r,texture(y,v).r,hz>.5?texture(z,v).r:1.);}`;
const HEAD = `#version 300 es
precision highp float;out vec4 o;uniform sampler2D S,Q;uniform vec2 C;uniform float R,W,T,dim;uniform vec3 L,K;
const float PI=3.14159265;
vec2 sl(vec4 t){vec2 s=t.yz*2.-1.;return .6*s*abs(s);}
vec4 sph(vec3 d){float u=atan(d.y,d.x)/(2.*PI)+.5,w=.5-asin(clamp(d.z,-1.,1.))/PI;vec2 a=vec2(u,w),b=vec2(fract(u+.5),w);vec2 gx=dFdx(a),gy=dFdy(a),hx=dFdx(b),hy=dFdy(b);if(abs(hx.x)<abs(gx.x))gx=hx;if(abs(hy.x)<abs(gy.x))gy=hy;return textureGrad(S,a,gx,gy);}
float refl(vec3 n,vec3 l,float mu){float m=max(dot(n,l),0.);return m*(1.1/(m+mu+.12)+.55);}
vec3 tone(vec3 c){c=1.-exp(-c*1.55);return pow(c,vec3(1./2.2));}
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`;
const BIG = HEAD+`uniform float th,psi,qw,H,al;uniform vec4 cr[10];uniform int nc;uniform vec3 E,N,P0;const float AM=${AM.toFixed(6)};
vec2 puv(vec2 c){return .5+.5*vec2(c.x,-c.y)/AM;}
void main(){
 vec2 p=(gl_FragCoord.xy-C)/R;float r=length(p),r0=r;
 vec3 A=vec3(1,0,0),P=vec3(0,cos(th),sin(th)),B=vec3(0,sin(th),-cos(th));float cs=cos(psi),sn=sin(psi);mat2 M=mat2(cs,sn,-sn,cs);
 if(r>.96&&r<1.03&&qw>0.){vec3 e=vec3(p/r,0);vec2 q=M*vec2(dot(e,A),dot(e,B));float ro=acos(clamp(dot(e,P),-1.,1.));if(ro<AM*.97){float h=textureLod(Q,puv(q/max(length(q),1e-4)*ro),0.).a;p/=1.+(h-.52)*.022*qw;r=length(p);}}
 float out_=(r0-1.)*R/H,up=clamp(.35+.65*p.y/max(r,.001),0.,1.);
 float g=(exp(-max(out_,0.)*9.)*.42+exp(-max(out_,0.)*34.)*.42+exp(-max(out_,0.)*210.)*.5)*up*W*(.55+.45*exp(-p.x*p.x*2.2));
 vec3 glow=vec3(1.,.47,.1)*g;glow+=vec3(1.,.8,.5)*exp(-max(out_,0.)*120.)*W*up*.35*exp(-p.x*p.x*5.);
 float aa=clamp((1.-r)*R+.5,0.,1.);vec3 col=vec3(0);
 if(aa>0.){
  if(r>.9995)p*=.9995/r;vec3 n=vec3(p,sqrt(max(0.,1.-dot(p,p))));
  float cr_=clamp(dot(n,P),-1.,1.),ro=acos(cr_);vec2 qv=vec2(dot(n,A),dot(n,B));float sr=max(length(qv),1e-5);vec2 qh=qv/sr,qt=M*qv,h=qt/sr,pc=h*ro;
  vec3 er=cr_*(qh.x*A+qh.y*B)-sr*P,ea=-qh.y*A+qh.x*B,U=h.x*er-h.y*ea,V=h.y*er+h.x*ea;
  float w=qw*smoothstep(AM*.97,AM*.88,ro);float alb=0.;vec3 gr=vec3(0);float sh=1.;
  if(w<1.){vec3 d=qt.x*E+qt.y*N+cr_*P0;vec4 t=sph(d);vec2 s=sl(t);float cl=max(length(d.xy),.02);vec3 lo=vec3(-d.y,d.x,0)/cl,la=cross(d,lo);
   vec3 m=s.x*lo+s.y*la;vec2 z=vec2(dot(m,E),dot(m,N))*M;alb=t.x*(1.-w);gr=(z.x*A+z.y*B+dot(m,P0)*P)*(1.-w);}
  if(w>0.){vec2 uv=puv(pc);vec4 t=texture(Q,uv);vec2 s=sl(t);float a=t.x;
   vec2 f=fract(uv*5.3)*2.-1.,f2=.2+.6*abs(f);vec4 t2=texture(Q,f2);s+=sl(t2)*sign(f)*.5;a+=(t2.x-.5)*.10;
${tel ? '' : `   f=fract(uv*17.+.37)*2.-1.;s+=sl(texture(Q,.2+.6*abs(f)))*sign(f)*.38;`}
   if(nc>0)for(int i=0;i<10;i++){if(i>=nc)break;if(cr[i].w<=0.)continue;vec2 q=pc-cr[i].xy;float rr=cr[i].z,l=length(q),k=l/rr;if(k<2.6){vec2 dr=q/max(l,1e-5);float g_=k<1.?.75*k*smoothstep(1.02,.86,k):-.42*exp(-(k-1.)*3.4);s=mix(s,s*.3,smoothstep(1.2,.8,k))+dr*g_*cr[i].w*vec2(1,1);a+=.2*cr[i].w*exp(-abs(k-1.05)*2.2);}}
   vec2 lp=vec2(dot(L,U),dot(L,V));float ll=max(length(lp),.001),te=dot(L,n)/ll;lp/=ll;float h0=t.a,oc=0.;
   for(int i=1;i<${tel ? 5 : 9};i++){float q=float(i)+.35*rnd(gl_FragCoord.xy);float ds=q*q*${tel ? '.0030' : '.00085'};float hh=textureLod(Q,puv(pc+lp*ds),1.).a;oc=max(oc,(hh-h0)*.0092*2.8-ds*te);}
   sh=1.-.92*smoothstep(0.,.0022,oc)*w;alb+=a*w;gr+=(s.x*U+s.y*V)*w;}
  vec3 nn=normalize(n-gr*2.7);float mu=max(n.z,.03);float al2=pow(clamp(alb,0.,1.3),1.9)*1.15;
  float k=refl(nn,L,mu)*sh*smoothstep(-.06,.08,dot(n,L));vec3 LW=normalize(vec3(.1,.86,-.5));
  col=al2*(K*k*1.25+vec3(1.,.4,.07)*W*refl(nn,LW,.35)*.95*smoothstep(.35,1.,dot(n,LW))+vec3(.012,.014,.02));
  float rim=pow(1.-n.z,7.);col+=vec3(1.,.45,.1)*rim*W*.55*(.4+al2)*up;col=tone(col);
 }
 vec3 res=col*aa+glow*(1.-aa);float a=mix(clamp(g*1.1,0.,1.),1.,aa);res+=(rnd(gl_FragCoord.xy+T)-.5)/200.*a;o=vec4(clamp(res,0.,1.),a)*al;}`;
const SMALL = HEAD+`uniform mat3 M;uniform vec3 am,rc;uniform float V;
void main(){vec2 p=(gl_FragCoord.xy-C)/R;float r=length(p),aa=clamp((1.-r)*R+.5,0.,1.);if(aa<=0.){o=vec4(0);return;}if(r>.999)p*=.999/r;
 vec3 n=vec3(p,sqrt(1.-dot(p,p))),d=M*n;vec4 t=sph(d);vec2 s=sl(t);float cl=max(length(d.xy),.02);vec3 lo=vec3(-d.y,d.x,0)/cl,la=cross(d,lo);
 vec3 nn=normalize(n-(s.x*lo+s.y*la)*M*2.6);float a=pow(t.x,1.5)*1.05,mu=max(n.z,.03);
 vec3 c=a*(K*refl(nn,L,mu)*1.25*smoothstep(-.06,.1,dot(n,L))+am);c+=rc*pow(1.-n.z,4.)*(.25+a)*smoothstep(-.5,.7,dot(n,L)+.2);
 o=vec4(tone(c),1)*aa;}`;
const img = n => fetch('/static/'+n+'.webp').then(r => { if (!r.ok) throw n; return r.blob(); }).then(b => createImageBitmap(b));
function kit(cv) {
  const g = cv.getContext('webgl2', { alpha:true, antialias:false, powerPreference:'high-performance' }); if (!g) return null;
  const prog = f => { const p = g.createProgram(); for (const [t,s] of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,f]]) { const q = g.createShader(t); g.shaderSource(q,s); g.compileShader(q); if (!g.getShaderParameter(q,g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(q)); g.attachShader(p,q); } g.bindAttribLocation(p,0,'p'); g.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p,n) }; };
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  let pk; const pack = (bs, wrap) => { pk ??= prog(PACK); const w = bs[0].width, h = bs[0].height, ts = bs.map((b,i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0+4+i); g.bindTexture(g.TEXTURE_2D,t); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,b); for (const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D,k,v); return t; });
    const o = g.createTexture(); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D,o); g.texStorage2D(g.TEXTURE_2D, Math.floor(Math.log2(Math.max(w,h)))+1, g.RGBA8, w, h); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,wrap ? g.REPEAT : g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE); const an = g.getExtension('EXT_texture_filter_anisotropic'); if (an) g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER,f); g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,o,0); g.viewport(0,0,w,h); g.useProgram(pk.p); ['a','x','y','z'].forEach((n,i) => g.uniform1i(pk.u(n),4+Math.min(i,ts.length-1))); g.uniform1f(pk.u('hz'),ts.length > 3 ? 1 : 0); g.drawArrays(g.TRIANGLES,0,3); g.bindFramebuffer(g.FRAMEBUFFER,null); g.deleteFramebuffer(f); g.generateMipmap(g.TEXTURE_2D); ts.forEach(t => g.deleteTexture(t)); return o; };
  return { g, prog, pack };
}
let W = 1, H = 1, D = 1, gs = Math.min(tel ? 1.5 : 2, devicePixelRatio || 1), big = null, small = null, tS = null, tQ = null, qw = 0, oyT = -1, psi = 2.2, vel = 0, drag = null, slow = 0;
let craters = [], view = null; const tilt = { x:0, y:0, tx:0, ty:0 };
const wide = () => innerWidth/innerHeight >= 1, limb = () => H*(wide() ? .74 : .69), RB = () => W*(wide() ? 1 : 1.2);
function initBig() { const k = kit(glc); if (!k) return false; k.m = k.prog(BIG); big = k; return true; }
const smc = document.createElement('canvas'); smc.width = smc.height = 512;
function initSmall() { const k = kit(smc); if (!k) return false; k.m = k.prog(SMALL); small = k; return true; }
async function load() {
  const nx = () => new Promise(r => setTimeout(r, 0));
  if (tel) { // telefon: kichik teksturalar, hammasi animatsiyadan oldin tayyor bo'ladi
    const q = Promise.all(['tqa','tqx','tqy','tqz'].map(img)), s = await Promise.all(['tsa','tsx','tsy'].map(img)), t = big.pack(s,true); small.t = small.pack(s,true); await nx();
    let z = await Promise.race([q, new Promise(r => setTimeout(r, 2500))]); if (z) { tQ = big.pack(z,false); qw = 1; await nx(); }
    tS = t; oyT = -2; if (!z) { z = await q; tQ = big.pack(z,false); } return;
  }
  const s = await Promise.all(['sha','shx','shy'].map(img)); tS = big.pack(s,true); small.t = small.pack(s,true); oyT = -2;
  const q = await Promise.all(['q1a','q1x','q1y','q1z'].map(img)); tQ = big.pack(q,false);
  if (navigator.connection?.saveData || big.g.getParameter(big.g.MAX_TEXTURE_SIZE) < 4096) return;
  await new Promise(r => setTimeout(r, still ? 0 : 4500)); const z = await Promise.all(['q2a','q2x','q2y','q2z'].map(img)); const old = tQ; tQ = big.pack(z,false); big.g.deleteTexture(old); if (still) wake();
}
function drawBig(now, dt) {
  if (!big || !tS || big.g.isContextLost()) return; if (oyT === -2) oyT = now;
  const s = (now-oyT)/1000, p = still ? 1 : clamp(s/4.2), e = ease(p); if (tQ) qw = still ? 1 : Math.min(1, qw+dt*.9);
  const R0 = .37*Math.min(W, H*.62), l0 = H*.45-R0, R = Math.exp(mix(Math.log(R0),Math.log(RB()),e)), mv = Math.min(W,900)*.03;
  const cx = W/2-tilt.x*mv*.8, cy = mix(l0,limb(),e)+tilt.y*mv*.3+R, th = mix(1.2,0,e)-tilt.y*.03;
  if (!drag) { psi += (still ? 0 : dt*(mix(.42,.065,clamp(s/5))+vel)); vel *= Math.pow(.2,dt); }
  const az = Math.sin(now/5200)*.22+tilt.x*.45, l1 = [Math.sin(1.5+az)*.95,.25,Math.cos(1.5+az)*.95], L = norm([-.95,.2,-.32].map((v,i) => mix(v,l1[i],clamp(e*1.05)))), w = still ? 1 : clamp((s-2.1)/2.2), warm = .12+w*w*(3-2*w)*.88*(1+.06*Math.sin(now/1300));
  view = { cx, cy, R, th, psi:psi+tilt.x*.12 };
  const { g, m } = big, u = m.u; g.viewport(0,0,glc.width,glc.height); g.useProgram(m.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,tS); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,tQ || tS); g.uniform1i(u('S'),0); g.uniform1i(u('Q'),1);
  g.uniform2f(u('C'),cx*gs,(H-cy)*gs); g.uniform1f(u('R'),R*gs); g.uniform1f(u('H'),H*gs); g.uniform1f(u('W'),warm); g.uniform1f(u('T'),now%997); g.uniform1f(u('th'),th); g.uniform1f(u('psi'),view.psi); g.uniform1f(u('qw'),tQ ? qw : 0); g.uniform1f(u('al'),still ? 1 : clamp(s/.9));
  g.uniform3fv(u('L'),L); g.uniform3f(u('K'),1,.96,.91); g.uniform3fv(u('E'),E0); g.uniform3fv(u('N'),N0); g.uniform3fv(u('P0'),P0);
  const f = new Float32Array(40); craters.forEach((q,i) => { q.w = Math.min(1,q.w+dt*5); f.set([q.x,q.y,q.r,q.w],i*4); }); g.uniform4fv(u('cr'),f); g.uniform1i(u('nc'),craters.length);
  g.disable(g.BLEND); g.drawArrays(g.TRIANGLES,0,3);
  oyq.style.transform = `translate3d(${(cx-W/2)}px,${tilt.y*mv*.3}px,0)`;
}
// kichik oylar
const oys = [...document.querySelectorAll('canvas[data-oy]')].map((cv,i) => ({ cv, x:cv.getContext('2d'), k:cv.dataset.oy, a:i*1.3-.2, v:0, on:false, t0:0 }));
const PH = { o:[.95], t:[2.2], m:[.75], 1:[2.2], 2:[1.35], 3:[.3] };
function drawSmall(now, dt) {
  if (!small?.t || small.g.isContextLost()) return; const { g, m, t } = small, u = m.u; let set = false;
  for (const o of oys) { if (!o.on || !o.cv.clientWidth) continue; const px = Math.min(512, Math.round(o.cv.clientWidth*Math.min(tel ? 2 : 3, devicePixelRatio || 1))); if (o.cv.width !== px) o.cv.width = o.cv.height = px;
    if (!set) { g.useProgram(m.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,t); g.uniform1i(u('S'),0); set = true; }
    o.t0 ||= now; const hr = o.k === 'o' || o.k === 't', st = still ? 9 : (now-o.t0)/1000-(hr ? 2.5 : .25), e = 1-Math.pow(1-clamp(st/2.4),3); if (!o.d) { o.a += still ? 0 : dt*(.34+o.v); o.v *= Math.pow(.25,dt); }
    const ph = mix(3.05,PH[o.k][0],e)+(still ? 0 : Math.sin(now/2600+o.a*.05)*.13)-tilt.x*.3, sd = o.k === 't' ? -1 : 1, L = norm([Math.sin(ph)*sd,.22,Math.cos(ph)]);
    const ca = Math.cos(o.a), sa = Math.sin(o.a), tl = .16+tilt.y*.15, ct = Math.cos(tl), sl = Math.sin(tl); // ko'rinish -> oy koordinatasi: z=yuqori
    // ustunlar: x, y, z ekran o'qlari oy tizimida
    g.uniformMatrix3fv(u('M'),false,[-sa,ca,0, -sl*ca,-sl*sa,ct, ct*ca,ct*sa,sl]);
    g.viewport(0,0,px,px); g.clearColor(0,0,0,0); g.uniform2f(u('C'),px/2,px/2); g.uniform1f(u('R'),px*.5-.6); g.uniform3fv(u('L'),L); const og = o.k === 't'; g.uniform3fv(u('K'),og ? [2.6,1.05,.26] : [1.12,1.07,1]); g.uniform3fv(u('am'),og ? [.085*e,.024*e,.009*e] : [.012,.014,.02]); g.uniform3fv(u('rc'),og ? [2.2*e,.85*e,.15*e] : o.k === '3' || o.k === 'm' ? [1.1*e,.45*e,.08*e] : [0,0,0]);
    g.drawArrays(g.TRIANGLES,0,3); o.x.clearRect(0,0,px,px); o.x.drawImage(smc,0,512-px,px,px,0,0,px,px); }
}
const ko = new IntersectionObserver(es => es.forEach(x => { const o = oys.find(q => q.cv === x.target); o.on = x.isIntersecting; wake(); }), { rootMargin:'60px' }); oys.forEach(o => { ko.observe(o.cv);
  let lx = 0; o.cv.onpointerdown = e => { o.d = 1; lx = e.clientX; o.cv.setPointerCapture?.(e.pointerId); }; o.cv.onpointermove = e => { if (!o.d) return; const dx = e.clientX-lx; lx = e.clientX; o.a -= dx/(o.cv.clientWidth*.5); o.v = clamp(-dx*.35,-7,7); }; o.cv.onpointerup = o.cv.onpointercancel = () => { if (o.d && Math.abs(o.v) < .3) o.v = 5; o.d = 0; navigator.vibrate?.(8); }; });

// ---------- osmon ----------
let stars = [], meteors = [], dust = [], on = true, raf = 0, next = 700, SW = 1, SH = 1;
function sizeSky() { D = Math.min(tel ? 1.5 : 2, devicePixelRatio || 1); SW = sky.clientWidth; SH = sky.clientHeight; sky.width = SW*D; sky.height = SH*D; c.setTransform(D,0,0,D,0,0); const n = Math.min(340, SW*SH/1900); let s = 7; const r = () => (s = s*16807 % 2147483647)/2147483647;
  stars = Array.from({ length:n }, () => { const b = r(); return { x:r()*(SW+80)-40, y:r()*(SH+60)-30, r:.35+b*b*b*1.5, a:.2+b*.8, p:r()*6.3, z:.25+b, o:r() > .78, q:.6+r()*1.8 }; }); }
function size() { W = hero.clientWidth; H = hero.clientHeight; glc.width = Math.round(W*gs); glc.height = Math.round(H*gs); dcv.width = W*D; dcv.height = H*D; dc.setTransform(D,0,0,D,0,0); oyq.style.top = limb()+'px'; wake(); }
// uchar yulduz: uchi yorqin, dumi so'nib boradi
function meteor(x, y, z = Math.random()) { const a = Math.PI*(.70+Math.random()*.13), v = 380+z*560; meteors.push({ x, y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, l:0, d:.75+Math.random()*.6, w:.8+z*1.9, len:.16+z*.16, o:Math.random() > .45 }); }
let lock = false, was = 0, gwas = 0, par = 0; const resGl = () => { glc.width = Math.round(W*gs); glc.height = Math.round(H*gs); };
function drawSky(t, dt) {
  c.clearRect(0,0,SW,SH); const m = Math.min(SW,900)*.03, sy = scrollY*.06, dim = 1-.45*clamp(scrollY/SH);
  for (const s of stars) { const tw = (still ? 1 : .62+.38*Math.sin(t/900*s.q+s.p))*dim; c.globalAlpha = s.a*tw; c.fillStyle = s.o ? '#ffd9b0' : '#fff'; const X = s.x+tilt.x*m*s.z*.9, Y = ((s.y+tilt.y*m*s.z*.7-sy*s.z) % (SH+60)+SH+60) % (SH+60)-30; c.beginPath(); c.arc(X,Y,s.r,0,7); c.fill(); }
  c.globalAlpha = 1;
  if (!still && (next -= dt*1000) < 0) { meteor(SW*(.25+Math.random()*1.0), SH*(-.06+Math.random()*.42)); if (Math.random() < .22) meteor(SW*(.4+Math.random()*.8), SH*(-.06+Math.random()*.3)); next = 420+Math.random()*1000; }
  meteors = meteors.filter(q => (q.l += dt/q.d) < 1); c.lineCap = 'round';
  for (const q of meteors) { q.x += q.vx*dt; q.y += q.vy*dt; const f = Math.sin(Math.PI*Math.pow(q.l,.7)), tx = q.x-q.vx*q.len*(.35+f*.65), ty = q.y-q.vy*q.len*(.35+f*.65), g = c.createLinearGradient(q.x,q.y,tx,ty), k = q.o ? '255,176,96' : '205,222,255'; g.addColorStop(0,`rgba(255,250,242,${f})`); g.addColorStop(.12,`rgba(${k},${f*.75})`); g.addColorStop(1,`rgba(${k},0)`); c.strokeStyle = g; c.lineWidth = q.w; c.beginPath(); c.moveTo(q.x,q.y); c.lineTo(tx,ty); c.stroke();
    const h = c.createRadialGradient(q.x,q.y,0,q.x,q.y,q.w*4.5); h.addColorStop(0,`rgba(255,250,240,${f*.9})`); h.addColorStop(.25,`rgba(${k},${f*.4})`); h.addColorStop(1,`rgba(${k},0)`); c.fillStyle = h; c.beginPath(); c.arc(q.x,q.y,q.w*4.5,0,7); c.fill(); }
}
let pd = 0, sway = matchMedia('(pointer:coarse)').matches && !still, held = 0, last = 0, fr = 0, had = false;
function frame(t) {
  raf = 0; const ms = t-last, dt = clamp(ms/1000,.001,.05); last = t;
  // sekin telefonda aniqlikni o'zi pasaytiradi
  if (on && oyT > 0 && t-oyT > 900 && ms < 200 && !lock) { slow = slow ? slow*.95+ms*.05 : ms; if (++fr > 50) { fr = 0;
    if (was && slow > was*.93) { gs = gwas; lock = true; resGl(); } // sekinlik bizdan emas (masalan, batareya tejash rejimi): sifatni qaytaramiz
    else if (slow > 19.5 && gs > .85) { was = slow; gwas = gs; gs = Math.max(.85,gs*.8); resGl(); } else was = 0; } }
  if (sway && t > held) { tilt.tx = Math.sin(t/2600)*.5; tilt.ty = Math.cos(t/3400)*.4; }
  tilt.x += (tilt.tx-tilt.x)*.07; tilt.y += (tilt.ty-tilt.y)*.07;
  drawSky(t,dt); if (on) { const m = Math.min(W,900)*.03; matn.style.transform = `translate3d(${tilt.x*m*.4}px,${tilt.y*m*.25}px,0)`; drawBig(t,dt); }
  pd += dt; if (!tel || (par ^= 1)) { drawSmall(t,pd); pd = 0; }
  dust = dust.filter(q => (q.l -= dt*(q.k || .6)) > 0); if (dust.length || had) dc.clearRect(0,0,W,H); had = dust.length > 0; for (const q of dust) { q.vy += (q.g ?? 70)*dt; q.vx *= 1-dt*1.1; q.x += q.vx*dt; q.y += q.vy*dt; dc.fillStyle = `rgba(232,214,194,${Math.min(1,q.l)*(q.s ? .1 : .85)})`; dc.beginPath(); dc.arc(q.x,q.y,q.r*(q.s ? 1+(1-q.l)*2 : 1),0,7); dc.fill(); }
  if (!document.hidden && !still) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
let ac; function sound(f0, f1, len, vol, type = 'sine') { try { ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+len); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+len); } catch {} }
// oyga bosilsa krater, osmonga bosilsa uchar yulduz
function tap(px, py) {
  const h = hero.getBoundingClientRect(), x = px-h.left, y = py-h.top, v = view;
  if (v && Math.hypot(x-v.cx,y-v.cy) < v.R-6) { const nx = (x-v.cx)/v.R, ny = -(y-v.cy)/v.R, nz = Math.sqrt(1-nx*nx-ny*ny), pr = ny*Math.cos(v.th)+nz*Math.sin(v.th), b = ny*Math.sin(v.th)-nz*Math.cos(v.th), q = Math.hypot(nx,b), ro = Math.acos(clamp(pr,-1,1)), cs = Math.cos(v.psi), sn = Math.sin(v.psi), qx = (cs*nx-sn*b)/q, qy = (sn*nx+cs*b)/q;
    craters.push({ x:qx*ro, y:qy*ro, r:(11+Math.random()*13)/v.R, w:.05 }); if (craters.length > 10) craters.shift();
    for (let i = 0; i < 30; i++) { const a = -Math.PI*(.08+.84*Math.random()), s = 40+Math.random()*150; dust.push({ x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s, r:.6+Math.random()*1.8, l:1, k:.75 }); } for (let i = 0; i < 8; i++) dust.push({ x, y, vx:(Math.random()-.5)*50, vy:-Math.random()*26, r:9, l:1, s:1, g:0 }); navigator.vibrate?.(18); sound(110,36,.3,.5); }
  else { meteor(px,py,1); navigator.vibrate?.(6); sound(1900,500,.35,.05,'triangle'); } wake();
}
let lw = 0, lh = 0; new ResizeObserver(() => { const w = hero.clientWidth, h = hero.clientHeight; if (w === lw && h === lh) return; if (w !== lw || !SW || Math.abs(sky.clientHeight-SH) > 1) sizeSky(); lw = w; lh = h; size(); }).observe(hero);
new IntersectionObserver(e => { on = e[0].isIntersecting; wake(); }).observe(hero); document.addEventListener('visibilitychange', wake); if (still) addEventListener('scroll', wake, { passive:true });
let moved = 0; hero.addEventListener('pointerdown', e => { moved = 0; if (!e.target.closest('button,a,canvas[data-oy]') && view && Math.hypot(e.clientX-view.cx, e.clientY-hero.getBoundingClientRect().top-view.cy) < view.R) drag = e.clientX; });
addEventListener('pointermove', e => { if (drag !== null) { const dx = e.clientX-drag; drag = e.clientX; moved += Math.abs(dx); const k = -dx/((view?.R || 500)*.62); psi += k; vel = clamp(k*40,-1.6,1.6); } if (e.pointerType === 'mouse') { held = performance.now()+1500; tilt.tx = e.clientX/innerWidth*2-1; tilt.ty = e.clientY/innerHeight*2-1; } });
for (const n of ['pointerup','pointercancel']) addEventListener(n, () => drag = null);
hero.addEventListener('click', e => { if (moved < 9 && !e.target.closest('button,a,canvas[data-oy]')) tap(e.clientX,e.clientY); });
$('uy').onclick = e => { const u = e.currentTarget; u.classList.remove('sak'); void u.offsetWidth; u.classList.add('sak'); setTimeout(() => puff(14),1250); navigator.vibrate?.(10); sound(240,560,.5,.12); };
let zero = null; const motion = e => { if (e.gamma == null || still) return; sway = false; const land = Math.abs(screen.orientation?.angle ?? window.orientation ?? 0) % 180 === 90, a = land ? e.beta : e.gamma, b = land ? e.gamma : e.beta; zero ??= [a,b]; zero[0] += (a-zero[0])*.004; zero[1] += (b-zero[1])*.004; const f = v => clamp(v/18,-1.4,1.4); tilt.tx = f(a-zero[0]); tilt.ty = f(b-zero[1]); };
const DO = window.DeviceOrientationEvent; if (DO?.requestPermission) hero.addEventListener('click', () => DO.requestPermission().then(p => p === 'granted' && addEventListener('deviceorientation', motion)).catch(() => {}), { once:true }); else if (DO) addEventListener('deviceorientation', motion);

// ---------- hisoblagich ----------
const end = Date.parse('2026-12-30T18:00:00+05:00'), cells = [...$('san').querySelectorAll('b')], two = n => String(n).padStart(2,'0');
const tick = () => { let s = Math.floor((end-Date.now())/1000); if (s <= 0) { $('sar').ariaLabel = $('sar').textContent = s > -18000 ? 'Oqshom boshlandi!' : 'Oqshom bo‘lib o‘tdi. Rahmat!'; $('san').style.display = 'none'; clearInterval(tm); return; } [Math.floor(s/86400), two(Math.floor(s/3600)%24), two(Math.floor(s/60)%60), two(s%60)].forEach((v,i) => { const b = cells[i]; if (b.textContent !== String(v)) { b.textContent = v; b.classList.remove('al'); void b.offsetWidth; b.classList.add('al'); } }); };
const tm = setInterval(tick,1000); tick();

// ---------- kirish ----------
function puff(n = 40) { const h = hero.getBoundingClientRect(), u = $('uy').getBoundingClientRect(); for (let i = 0; i < n; i++) { const s = i%2 ? 1 : -1, v = 20+Math.random()*95; dust.push({ x:u.left-h.left+u.width/2+s*u.width*(.2+Math.random()*.3), y:u.bottom-h.top-3, vx:s*v, vy:-Math.random()*22, r:i%3 ? .6+Math.random()*1.5 : 7, s:i%3 ? 0 : 1, g:i%3 ? 26 : 0, l:1.1, k:.5 }); } wake(); }
let began = 0; const boshla = () => { if (began) return; began = 1; oys.forEach(o => o.t0 = 0); hero.classList.add('bosh'); wake(); if (still) return; const y = $('yil'); y.style.minWidth = y.offsetWidth+'px'; y.style.textAlign = 'right'; y.textContent = '1'; for (let i = 2; i < 15; i++) setTimeout(() => y.textContent = i, 1900+Math.pow((i-1)/13,1.6)*1300); setTimeout(puff,4950); };
let ok = false; try { ok = initBig() && initSmall(); } catch (e) { console.error(e); }
if (ok) { load().then(() => still && wake()).catch(e => { console.error(e); if (!tS) { document.documentElement.classList.add('gl0'); boshla(); } }); const w = setInterval(() => { if (tS) { clearInterval(w); boshla(); } }, 40); for (const [cv,f] of [[glc,initBig],[smc,initSmall]]) { cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { tS = tQ = null; if (small) small.t = null; f(); if (!big.g.isContextLost() && !small.g.isContextLost()) load(); }); } }
else document.documentElement.classList.add('gl0'), boshla();
setTimeout(boshla, 5000);
document.querySelectorAll('.san div').forEach((d,i) => d.style.setProperty('--i', i)); document.querySelectorAll('.faz li').forEach((d,i) => d.style.setProperty('--k', wide() ? i : 0));
const kor = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('kor'); kor.unobserve(x.target); } }), { threshold:.2, rootMargin:'0px 0px -5% 0px' }); document.querySelectorAll('.j').forEach(x => kor.observe(x));
}
