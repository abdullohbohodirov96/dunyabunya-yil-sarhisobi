// 3D konstruktor sahnasi. Bir birlik = bitta tugmacha (stud).
const PX = { // 6x8 raqamlar
  2:['111111','111111','000011','111111','111111','110000','111111','111111'],
  0:['111111','111111','110011','110011','110011','110011','111111','111111'],
  6:['111111','111111','110000','111111','111111','110011','111111','111111'] };
const OQ = ['#ffffff','#f4f3f1','#fbfaf8'], ASF = ['#2e3239','#343942'], OLOVR = '#e97609';

function seeded(s) { return () => (s = (s*16807) % 2147483647) / 2147483647; }
// Raqam kataklarini 2x4, 2x2, 1x2 g'ishtlarga bo'ladi
function tile(cells, rand) {
  const free = new Set(cells.map(([x,y]) => x+','+y)), out = [];
  for (const [x,y] of cells) {
    if (!free.has(x+','+y)) continue;
    const opts = [[4,2],[2,4],[2,2],[3,2],[2,1],[1,2],[1,1]].filter(([w,h]) => { for (let i=0;i<w;i++) for (let j=0;j<h;j++) if (!free.has((x+i)+','+(y+j))) return false; return true; });
    const [w,h] = opts[Math.min(opts.length-1, Math.floor(rand()*1.6))];
    for (let i=0;i<w;i++) for (let j=0;j<h;j++) free.delete((x+i)+','+(y+j));
    out.push({ x, y, w, h });
  }
  return out;
}
function digits(places) { const cells = []; for (const [d,ox,oy] of places) PX[d].forEach((r,y) => [...r].forEach((c,x) => c==='1' && cells.push([ox+x,oy+y]))); return cells; }

const T = THREE, geos = {};
function studGeo(q) { const r=.31,h=.2,b=.045, g = new T.LatheGeometry([[r,-.02],[r,h-b],[r-b*.3,h-b*.3],[r-b,h],[0.001,h]].map(p => new T.Vector2(...p)), q); g.rotateX(Math.PI/2); return g; }
function brickGeo(w,h,d=.95,studs=true) {
  const k = [w,h,d,studs].join(); if (geos[k]) return geos[k];
  const body = new T.RoundedBoxGeometry(w-.05,h-.05,d,2,.075); body.translate(0,0,d/2);
  const all = [body];
  if (studs) for (let i=0;i<w;i++) for (let j=0;j<h;j++) { let s = studGeo(20).toNonIndexed(); s.translate(i-(w-1)/2, j-(h-1)/2, d); all.push(s); }
  return geos[k] = T.mergeGeometries(all.map(g => g.index ? g.toNonIndexed() : g));
}
const mats = {}, mat = c => mats[c] ??= new T.MeshStandardMaterial({ color:c, roughness:.32, metalness:0 });

function makeStage(renderer, W, H) {
  const s = new T.Scene();
  // Muhit yorug'ligi bir marta hisoblanadi, qayta qurishda takror ishlatiladi
  if (!renderer.envTex) { const pm = new T.PMREMGenerator(renderer); renderer.envTex = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); }
  s.environment = renderer.envTex;
  s.environmentIntensity = .3;
  s.background = new T.Color(OLOVR);
  s.add(new T.HemisphereLight('#fff','#ffd9b0',.55));
  const l = new T.DirectionalLight('#fff',1.75); l.position.set(-14,17,13); l.castShadow = true;
  const m = Math.max(W,H)/2+3; Object.assign(l.shadow.camera,{left:-m,right:m,top:m,bottom:-m,near:1,far:60});
  l.shadow.mapSize.set(...(Math.min(innerWidth,innerHeight) < 700 ? [1536,1536] : [2048,2048])); l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.radius = 4; s.add(l);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const root = new T.Group(); s.add(root);
  const pw = W+1, ph = H+1, plate = new T.Mesh(new T.PlaneGeometry(pw*2,ph*2), mat(OLOVR)); plate.receiveShadow = true; root.add(plate);
  const n = W*H, st = new T.InstancedMesh(studGeo(16), mat(OLOVR), n), o = new T.Object3D(); let i = 0;
  for (let x=0;x<W;x++) for (let y=0;y<H;y++) { o.position.set(x-W/2+.5, y-H/2+.5, 0); o.updateMatrix(); st.setMatrixAt(i++,o.matrix); }
  st.castShadow = st.receiveShadow = true; root.add(st);
  // katak (chapdan, tepadan) -> dunyo
  const put = (x,y,w,h,color,opt={}) => { const b = new T.Mesh(brickGeo(w,h,opt.d,opt.studs), mat(color)); b.castShadow = b.receiveShadow = true;
    b.position.set(x+w/2-W/2, H/2-y-h/2, 0); root.add(b); return b; };
  const free = () => { l.shadow.dispose(); l.dispose(); plate.geometry.dispose(); st.geometry.dispose(); st.dispose(); };
  return { s, root, put, plate, W, H, free };
}
function logoTile(st, tex, x, y, w, h) {
  const b = st.put(x,y,w,h,'#2e3239',{studs:false,d:.5});
  const lw = w-1.1, p = new T.Mesh(new T.PlaneGeometry(lw, lw*136/870), new T.MeshBasicMaterial({ map:tex, transparent:true })); p.position.z = .512; b.add(p); return b;
}
async function logoTex(src) { const t = await new T.TextureLoader().loadAsync(src); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

// --- bosh sahifadagi jonli sahna ---
async function heroScene(cv, src, onTap, onState) {
  const tex = await logoTex(src), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new T.WebGLRenderer({ canvas:cv, antialias:true, powerPreference:'high-performance' });
  let st, cam, items, raf = 0, last = 0, added = 0, tilt = {x:0,y:0,tx:0,ty:0};
  const ray = new T.Raycaster(), rand = seeded(2026);
  function build() {
    const w = cv.clientWidth, h = cv.clientHeight, wide = w/h > 1.4;
    const CW = wide ? 33 : 17, CH = wide ? 14.5 : 23; // ko'rinishi shart bo'lgan kataklar
    const per = Math.max(CW/w, CH/h), W = Math.ceil(w*per/2+4)*2, H = Math.ceil(h*per/2+4)*2;
    st?.free(); st = makeStage(r, W, H); items = []; added = 0;
    const cx = W/2, y0 = Math.round(H/2 - (wide ? 6 : 10)), lw = wide ? 10 : 10;
    const add = (m,opt) => { m.userData = { z:0, v:0, at:0, ...opt }; items.push(m); return m; };
    add(logoTile(st, tex, cx-lw/2, y0, lw, 2), { at:.05 });
    const D = wide ? [[2,cx-15,y0+3],[0,cx-7,y0+3],[2,cx+1,y0+3],[6,cx+9,y0+3]] : [[2,cx-7,y0+3],[0,cx+1,y0+3],[2,cx-7,y0+12],[6,cx+1,y0+12]];
    tile(digits(D), rand).forEach(b => add(st.put(b.x,b.y,b.w,b.h,OQ[rand()*3|0]), { at:.15+(b.y-y0)*.035+rand()*.45 }));
    cam = new T.PerspectiveCamera(26, w/h, 1, 200);
    cam.userData.d = h*per/2/Math.tan(13*Math.PI/180); cam.position.z = cam.userData.d;
    r.setPixelRatio(Math.min(devicePixelRatio||1, 2)); r.setSize(w,h,false);
    st.root.rotation.set(-.2, .1, 0); r.render(st.s, cam); check();
  }
  // Ochilganda g'ishtlar chapdan o'ngga bir sakraydi: bosish mumkinligi bilinadi
  function wave() { if (!still) items.forEach(m => setTimeout(() => { m.userData.v = 24; wake(); }, 350 + (m.position.x+st.W/2)*45 + m.position.y*-14 + 150)); }
  // 3D haqiqatan chizildimi? Oq raqam va olov rang fon ikkalasi ham ko'rinishi kerak, aks holda tayyor rasm qoladi
  let shown = false, inView = true, sway = matchMedia('(pointer:coarse)').matches && !still, t0 = 0;
  function check() {
    const gl = r.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(4); let white = 0, orange = 0;
    if (!gl.isContextLost()) for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { gl.readPixels(w*i/14|0, h*j/14|0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (px[2] > 170) white++; else if (px[0] > 150 && px[2] < 130) orange++; }
    const ok = white > 8 && orange > 20;
    if (ok && !shown) wave();
    shown = ok; onState(ok); if (ok) wake();
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); shown = false; onState(false); });
  cv.addEventListener('webglcontextrestored', () => { r.envTex = null; build(); });
  function frame(t) {
    const dt = Math.max(.001, Math.min(.05, (t-last)/1000 || .016)); last = t; let live = false;
    for (const m of items) { const u = m.userData;
      if (u.z === 0 && u.v === 0) continue;
      if (u.land) { u.v -= 60*dt; u.z += u.v*dt; if (u.z <= 0) { u.z = 0; u.v = 3.2; u.land = 0; } }
      else { u.v += (-420*u.z - 17*u.v)*dt; u.z += u.v*dt; if (Math.abs(u.z) < .004 && Math.abs(u.v) < .05) u.z = u.v = 0; }
      m.position.z = u.z; live = true; }
    // Telefonda sekin tebranish; giroskop yoki barmoq ishlasa, o'shanga bo'ysunadi
    if (sway && inView && !down) { tilt.tx = Math.sin(t/1700)*.55; tilt.ty = Math.cos(t/2300)*.45; live = true; }
    tilt.x += (tilt.tx-tilt.x)*.12; tilt.y += (tilt.ty-tilt.y)*.12;
    if (Math.abs(tilt.tx-tilt.x)+Math.abs(tilt.ty-tilt.y) > .002) live = true;
    st.root.rotation.set(-.2+tilt.y*.2, .1+tilt.x*.26, 0);
    r.render(st.s, cam); raf = live ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function hit(e, place) {
    const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1, 1-(e.clientY-b.top)/b.height*2), cam);
    const h = ray.intersectObjects([...items, st.plate], false)[0]; if (!h) return null;
    if (h.object !== st.plate) { h.object.userData.v = -9; wake(); return h.object; }
    if (!place) return null;
    const p = st.root.worldToLocal(h.point.clone()), x = Math.floor(p.x+st.W/2), y = Math.floor(st.H/2-p.y);
    const m = st.put(x,y,1,1,ASF[added%2]); m.userData = { z:9, v:-14, land:1, extra:1 }; m.position.z = 9; items.push(m); added++;
    const ex = items.filter(i => i.userData.extra); if (ex.length > 70) { st.root.remove(ex[0]); items.splice(items.indexOf(ex[0]),1); }
    wake(); return m;
  }
  let down = null, over = null;
  cv.addEventListener('pointerdown', e => { down = [e.clientX,e.clientY]; const o = hit(e,false); over = o; if (o) onTap(); });
  cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); tilt.tx = (e.clientX-b.left)/b.width*2-1; tilt.ty = (e.clientY-b.top)/b.height*2-1; wake();
    if (down) { const o = hitTest(e); if (o && o !== over) { hit(e,false); onTap(); } over = o; } });
  const hitTest = e => { const b = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1, 1-(e.clientY-b.top)/b.height*2), cam); const h = ray.intersectObjects(items,false)[0]; return h ? h.object : null; };
  cv.addEventListener('pointerup', e => { if (down && !over && Math.hypot(e.clientX-down[0],e.clientY-down[1]) < 10) { if (hit(e,true)) onTap(); } down = null; });
  cv.addEventListener('pointercancel', () => down = null);
  let size = '', timer;
  const fitView = () => { const k = cv.clientWidth+'x'+cv.clientHeight; if (k !== size && cv.clientWidth > 40 && cv.clientHeight > 40) { size = k; build(); } };
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(fitView, size ? 160 : 0); }).observe(cv);
  new IntersectionObserver(e => { inView = e[0].isIntersecting; if (inView) wake(); }).observe(cv);
  // Telefonni qimirlatish: boshlang'ich holatga nisbatan og'ish
  let zero = null;
  const motion = e => { if (e.gamma == null || still) return; sway = false; const land = Math.abs(screen.orientation?.angle ?? window.orientation ?? 0) % 180 === 90;
    const a = land ? e.beta : e.gamma, b = land ? e.gamma : e.beta; zero ??= [a,b]; zero[0] += (a-zero[0])*.004; zero[1] += (b-zero[1])*.004;
    if (down) return; const c = v => Math.max(-1.3, Math.min(1.3, v/22)); tilt.tx = c(a-zero[0]); tilt.ty = c(b-zero[1]); if (inView && Math.abs(tilt.tx-tilt.x)+Math.abs(tilt.ty-tilt.y) > .01) wake(); };
  const DO = window.DeviceOrientationEvent;
  if (DO?.requestPermission) cv.addEventListener('click', () => DO.requestPermission().then(p => p === 'granted' && addEventListener('deviceorientation', motion)).catch(() => {}), { once:true }); // iPhone ruxsat so'raydi
  else if (DO) addEventListener('deviceorientation', motion);
  document.addEventListener('visibilitychange', () => document.hidden || wake());
}

// --- rasm foni (taklifnoma va havola rasmi) bir marta render qilinadi ---
async function stillScene(cv, w, h, unit, src, layout) {
  const tex = await logoTex(src), r = new T.WebGLRenderer({ canvas:cv, antialias:true, preserveDrawingBuffer:true });
  const W = Math.ceil(w/unit/2+1)*2, H = Math.ceil(h/unit/2+1)*2, st = makeStage(r,W,H), rand = seeded(77);
  const ox = W/2 - w/unit/2, oy = H/2 - h/unit/2; // rasmning chap-tepa burchagi
  logoTile(st, tex, ox+layout.logo[0], oy+layout.logo[1], layout.logo[2], layout.logo[3]);
  tile(digits(layout.digits), rand).forEach(b => st.put(ox+b.x, oy+b.y, b.w, b.h, OQ[rand()*3|0]));
  for (const [x,y,bw,bh,c] of layout.extra||[]) st.put(ox+x,oy+y,bw,bh,c);
  for (const [x,y,bw,bh] of layout.tiles||[]) st.put(ox+x,oy+y,bw,bh,'#2e3239',{studs:false,d:.6});
  const a = w/unit/2, b = h/unit/2, cam = new T.OrthographicCamera(-a,a,b,-b,1,100); cam.position.z = 50;
  r.setPixelRatio(1); r.setSize(w,h,false); r.render(st.s,cam);
}
