// Osmon, kraterlar va telefon qimirlashi
{
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const hero = $('hero'), sky = $('osmon'), oyq = $('oyq'), kr = $('krater'), matn = $('matn'), c = sky.getContext('2d'), k = kr.getContext('2d');
// harflarga va so'zlarga bo'lish
document.querySelectorAll('[data-harf],[data-soz]').forEach(e => { const t = e.textContent, w = 'soz' in e.dataset; e.setAttribute('aria-label', t); let i = 0;
  e.replaceChildren(...t.split(' ').flatMap((q,n,all) => { const g = document.createElement('span'); g.style.cssText = 'display:inline-block;white-space:nowrap'; g.ariaHidden = 'true'; for (const x of w ? [q] : [...q]) { const h = document.createElement('span'); h.className = 'h'; h.style.setProperty('--i', i++); h.textContent = x; g.append(h); } return n < all.length-1 ? [g,' '] : [g]; })); });
let warp = still ? 0 : 1;
let W, H, D, stars = [], meteors = [], dust = [], craters = [], on = true, raf = 0;
const tilt = { x:0, y:0, tx:0, ty:0 }; let sway = matchMedia('(pointer:coarse)').matches && !still, held = 0;
// ovoz va titrash
let ac; function sound(f0, f1, len, vol, type = 'sine') { try { ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+len); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+len); } catch {} }
const wide = () => innerWidth / innerHeight >= 1;
// oy doirasi rasm ichida: kenglikka nisbatan markaz va radius
const geo = () => wide() ? { w:2400, h:1100, cx:1200, cy:3370, R:3100 } : { w:1100, h:1100, cx:550, cy:1410, R:1200 };
function size() {
  D = Math.min(2, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight; sky.width = W*D; sky.height = H*D; c.setTransform(D,0,0,D,0,0);
  const n = Math.min(320, W*H/2300); let s = 7; const r = () => (s = s*16807 % 2147483647)/2147483647;
  stars = Array.from({ length:n }, () => { const b = r(); return { x:r()*(W+80)-40, y:r()*(H*.8+60)-30, r:.35+b*b*1.5, a:.25+b*.75, p:r()*6.3, z:.25+b, o:r() > .75 }; });
  kr.width = oyq.clientWidth*D; kr.height = oyq.clientHeight*D; k.setTransform(D,0,0,D,0,0); craters.forEach(drawCrater); wake();
}
function drawCrater(q) {
  const w = oyq.clientWidth, g = geo(), s = w/g.w, x = q.u*w, y = q.v*w, dx = (x/s-g.cx)/g.R, dy = (y/s-g.cy)/g.R, z = Math.sqrt(Math.max(.02, 1-dx*dx-dy*dy)), r = q.r*w, fy = Math.max(.22, z);
  k.save(); k.translate(x,y); k.rotate(Math.atan2(dx,-dy)); k.scale(1,fy);
  let e = k.createRadialGradient(0,0,r*.7,0,0,r*1.75); e.addColorStop(0,'rgba(236,226,214,.55)'); e.addColorStop(.3,'rgba(214,204,194,.34)'); e.addColorStop(1,'rgba(214,204,194,0)'); k.fillStyle = e; k.beginPath(); k.arc(0,0,r*1.75,0,7); k.fill();
  e = k.createLinearGradient(r*.6,-r*.8,-r*.6,r*.8); e.addColorStop(0,'rgba(18,18,21,.96)'); e.addColorStop(.5,'rgba(62,60,60,.92)'); e.addColorStop(1,'rgba(196,184,172,.95)'); k.fillStyle = e; k.beginPath(); k.arc(0,0,r,0,7); k.fill();
  k.lineWidth = r*.13; k.strokeStyle = e = k.createLinearGradient(r,-r,-r,r); e.addColorStop(0,'rgba(255,246,234,.95)'); e.addColorStop(.55,'rgba(190,180,170,.5)'); e.addColorStop(1,'rgba(30,29,30,.7)'); k.beginPath(); k.arc(0,0,r*1.04,0,7); k.stroke(); k.restore();
}
function onMoon(px,py) { const b = oyq.getBoundingClientRect(), g = geo(), s = b.width/g.w; const x = (px-b.left)/s, y = (py-b.top)/s; return Math.hypot(x-g.cx,y-g.cy) < g.R-14 ? { u:(px-b.left)/b.width, v:(py-b.top)/b.width } : null; }
function tap(px,py) {
  const h = hero.getBoundingClientRect(), m = onMoon(px,py);
  if (m) { m.r = (wide() ? .009 : .026)*(.7+Math.random()*.9); craters.push(m); if (craters.length > 60) { craters.shift(); k.clearRect(0,0,kr.width,kr.height); craters.forEach(drawCrater); } else drawCrater(m);
    for (let i = 0; i < 22; i++) { const a = -Math.PI*(.1+.8*Math.random()), v = 40+Math.random()*130; dust.push({ x:px-h.left, y:py-h.top, vx:Math.cos(a)*v, vy:Math.sin(a)*v, r:.8+Math.random()*2.2, l:1 }); }
    navigator.vibrate?.(18); sound(120,38,.28,.5); }
  else { const a = Math.PI*(.72+Math.random()*.16); meteors.push({ x:px-h.left, y:py-h.top, vx:Math.cos(a)*620, vy:Math.sin(a)*620, l:1 }); navigator.vibrate?.(6); sound(1900,500,.35,.05,'triangle'); }
  wake();
}
let last = 0, began = 0;
function frame(t) {
  const dt = Math.max(.001, Math.min(.05,(t-last)/1000)); last = t; raf = 0;
  if (sway && t > held) { tilt.tx = Math.sin(t/1900)*.6; tilt.ty = Math.cos(t/2500)*.5; }
  tilt.x += (tilt.tx-tilt.x)*.09; tilt.y += (tilt.ty-tilt.y)*.09; const m = Math.min(W,900)*.03;
  oyq.style.transform = `translate3d(${-tilt.x*m}px,${tilt.y*m*.35}px,0)`; matn.style.transform = `translate3d(${tilt.x*m*.45}px,${tilt.y*m*.3}px,0)`;
  c.clearRect(0,0,W,H);
  for (const s of stars) { c.globalAlpha = s.a*(still ? 1 : .72+.28*Math.sin(t/700+s.p)); c.fillStyle = s.o ? '#ffd9b0' : '#fff'; c.beginPath(); const X = s.x+tilt.x*m*s.z*.9, Y = s.y+tilt.y*m*s.z*.7;
    if (warp > .01) { const f = warp*warp*1.5*s.z, dx = X-W/2, dy = Y-H*.45; c.globalAlpha *= 1-warp*.35; c.strokeStyle = c.fillStyle; c.lineWidth = s.r*1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(X+dx*f*.9,Y+dy*f*.9); c.lineTo(X+dx*f*.45,Y+dy*f*.45); c.stroke(); }
    else { c.arc(X, Y, s.r, 0, 7); c.fill(); } }
  if (began && warp > 0) warp = Math.max(0, warp-dt*.62);
  c.globalAlpha = 1;
  meteors = meteors.filter(q => (q.l -= dt*1.1) > 0); for (const q of meteors) { q.x += q.vx*dt; q.y += q.vy*dt; const g = c.createLinearGradient(q.x,q.y,q.x-q.vx*.22,q.y-q.vy*.22); g.addColorStop(0,`rgba(255,240,220,${q.l})`); g.addColorStop(.25,`rgba(240,138,30,${q.l*.7})`); g.addColorStop(1,'rgba(233,118,9,0)'); c.strokeStyle = g; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x,q.y); c.lineTo(q.x-q.vx*.22,q.y-q.vy*.22); c.stroke(); }
  dust = dust.filter(q => (q.l -= dt*.8) > 0); dc.clearRect(0,0,W,H); for (const q of dust) { q.vy += 95*dt; q.x += q.vx*dt; q.y += q.vy*dt; dc.fillStyle = `rgba(226,214,202,${q.l*.9})`; dc.beginPath(); dc.arc(q.x,q.y,q.r,0,7); dc.fill(); }
  if (on && !document.hidden && (!still || dust.length || meteors.length)) raf = requestAnimationFrame(frame);
}
// chang oyning ustida ko'rinadi
const dcv = document.createElement('canvas'); dcv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; hero.insertBefore(dcv, matn); const dc = dcv.getContext('2d');
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
let lw = 0, lh = 0; new ResizeObserver(() => { const w = hero.clientWidth, h = hero.clientHeight; if (w === lw && Math.abs(h-lh) < 90) return; lw = w; lh = h; size(); dcv.width = W*D; dcv.height = H*D; dc.setTransform(D,0,0,D,0,0); }).observe(hero);
new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) wake(); }).observe(hero); document.addEventListener('visibilitychange', wake);
hero.addEventListener('click', e => { if (!e.target.closest('button,a')) tap(e.clientX,e.clientY); });
hero.addEventListener('pointermove', e => { held = performance.now()+1500; tilt.tx = e.clientX/innerWidth*2-1; tilt.ty = e.clientY/innerHeight*2-1; wake(); });
$('uy').onclick = e => { const u = e.currentTarget; u.classList.remove('sak'); void u.offsetWidth; u.classList.add('sak'); navigator.vibrate?.(10); sound(300,720,.4,.14); };
const spin = i => { const a = (parseFloat(i.dataset.a) || parseFloat(i.style.getPropertyValue('--a')) || 0)+360; i.dataset.a = a; i.style.transform = `rotate(${a}deg)`; navigator.vibrate?.(8); sound(420,840,.3,.08); };
document.querySelectorAll('.moon button').forEach(b => b.onclick = () => spin(b.querySelector('img'))); document.querySelectorAll('.faz li').forEach(l => l.onclick = () => spin(l.querySelector('img')));
// telefonni qimirlatish (iPhone birinchi bosishda ruxsat so'raydi)
let zero = null; const motion = e => { if (e.gamma == null || still) return; sway = false; const land = Math.abs(screen.orientation?.angle ?? window.orientation ?? 0) % 180 === 90, a = land ? e.beta : e.gamma, b = land ? e.gamma : e.beta; zero ??= [a,b]; zero[0] += (a-zero[0])*.004; zero[1] += (b-zero[1])*.004; const f = v => Math.max(-1.4, Math.min(1.4, v/18)); tilt.tx = f(a-zero[0]); tilt.ty = f(b-zero[1]); };
const DO = window.DeviceOrientationEvent; if (DO?.requestPermission) hero.addEventListener('click', () => DO.requestPermission().then(p => p === 'granted' && addEventListener('deviceorientation', motion)).catch(() => {}), { once:true }); else if (DO) addEventListener('deviceorientation', motion);
// hisoblagich: 30-dekabr 19:00, Toshkent vaqti
const end = Date.parse('2026-12-30T19:00:00+05:00'), cells = [...$('san').querySelectorAll('b')], two = n => String(n).padStart(2,'0');
const tick = () => { let s = Math.floor((end-Date.now())/1000); if (s <= 0) { $('sar').ariaLabel = $('sar').textContent = s > -18000 ? 'Oqshom boshlandi!' : 'Oqshom bo‘lib o‘tdi. Rahmat!'; $('san').hidden = true; $('san').style.display = 'none'; clearInterval(tm); return; } [Math.floor(s/86400), two(Math.floor(s/3600)%24), two(Math.floor(s/60)%60), two(s%60)].forEach((v,i) => { const b = cells[i]; if (b.textContent !== String(v)) { b.textContent = v; b.classList.remove('al'); void b.offsetWidth; b.classList.add('al'); } }); };
const tm = setInterval(tick,1000); tick();
// --- kirish: oy rasmi yuklangach boshlanadi ---
const puff = () => { const h = hero.getBoundingClientRect(), u = $('uy').getBoundingClientRect(); for (let i = 0; i < 46; i++) { const s = i%2 ? 1 : -1, v = 30+Math.random()*150; dust.push({ x:u.left-h.left+u.width/2+s*u.width*(.3+Math.random()*.2), y:u.bottom-h.top, vx:s*v, vy:-Math.random()*75, r:.8+Math.random()*2.4, l:1.15 }); } wake(); };
const boshla = () => { if (began) return; began = 1; hero.classList.add('bosh'); wake(); if (still) return;
  const y = $('yil'); y.style.minWidth = y.offsetWidth+'px'; y.style.textAlign = 'right'; y.textContent = '1'; for (let i = 2; i < 15; i++) setTimeout(() => y.textContent = i, 1250+i*70);
  setTimeout(puff, 3830); const h = () => hero.clientWidth; setTimeout(() => { meteors.push({ x:h()*.98, y:H*.06, vx:-560, vy:190, l:1.2 }); wake(); }, 4700); };
const im = oyq.querySelector('img.yuz'); (im.decode ? im.decode() : Promise.resolve()).then(boshla, boshla); setTimeout(boshla, 3500);
document.querySelectorAll('.san div').forEach((d,i) => d.style.setProperty('--i', i)); document.querySelectorAll('.faz li').forEach((d,i) => d.style.setProperty('--k', wide() ? i : 0));
const kor = new IntersectionObserver(e => e.forEach(x => { if (x.isIntersecting) { x.target.classList.add('kor'); kor.unobserve(x.target); } }), { threshold:.25, rootMargin:'0px 0px -6% 0px' }); document.querySelectorAll('.j').forEach(x => kor.observe(x));
}
