/* =========================================================
   Студия — графический редактор для дизайна
   Слои, кисти, заливка, пипетка, фигуры, текст, симметрия,
   направляющие композиции, проверки ч/б и «прищура»
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = window.Play || { add(){}, unlock(){}, once(){}, save(){}, toast(){}, confetti(){}, state:{ gallery:[] } };
const toast = (m, ms) => P.toast ? P.toast(m, ms) : null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DPR = Math.min(2, window.devicePixelRatio || 1);
const PROJ_KEY = 'design-studio-project';

/* ---------- цвет ---------- */
const hex2rgb = h => { const m = String(h).replace('#', '').match(/^([0-9a-f]{6})$/i); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
function hsv2rgb(h, s, v){ const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5) * 255, f(3) * 255, f(1) * 255]; }
function rgb2hsv(r, g, b){ r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx]; }
function hsl2hex(h, s, l){ h = ((h % 360) + 360) % 360; s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l); const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return rgb2hex(f(0) * 255, f(8) * 255, f(4) * 255); }
const lum = c => { const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const rgba = (hex, a) => { const [r, g, b] = hex2rgb(hex); return `rgba(${r},${g},${b},${a})`; };

/* ---------- документ ---------- */
let W = 1080, H = 1080, layers = [], active = 0, uid = 1;
const temp = document.createElement('canvas'), tctx = temp.getContext('2d');
const comp = document.createElement('canvas'), cctx = comp.getContext('2d');
function mkLayer(name){
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const t = document.createElement('canvas'); t.width = W >= H ? 88 : Math.max(8, Math.round(88 * W / H)); t.height = H >= W ? 88 : Math.max(8, Math.round(88 * H / W));
  return { id:uid++, name, c, ctx:c.getContext('2d', { willReadFrequently:true }), t, visible:true, opacity:1, blend:'source-over', locked:false };
}
function updThumb(L){ const k = L.t.getContext('2d'); k.clearRect(0, 0, L.t.width, L.t.height); k.drawImage(L.c, 0, 0, L.t.width, L.t.height); }
const cur = () => layers[active];

/* ---------- состояние инструментов ---------- */
let tool = 'pen', color = '#16140F', prevColor = '#E8432E', alpha = 1, hsv = [0, 0, .08];
const SIZES = { pen:14, pencil:3, marker:28, soft:80, air:60, callig:22, eraser:40, line:8, rect:8, ellipse:8, tri:8, star:8, arrow:10 };
let opacity = 1, stab = .35, tol = 32, fillShapes = false, usePressure = true;
let sym = 'none', symN = 6;
const guides = {};
let zoom = 1, panX = 0, panY = 0, flipView = false;
const SHAPES = ['line','rect','ellipse','tri','star','arrow'], BRUSHES = ['pen','pencil','marker','soft','air','callig','eraser'];
const TOOL_NAMES = { pen:'Кисть', pencil:'Карандаш', marker:'Маркер', soft:'Мягкая кисть', air:'Аэрограф', callig:'Каллиграфическое перо', eraser:'Ластик', fill:'Заливка', picker:'Пипетка', line:'Линия', rect:'Прямоугольник', ellipse:'Эллипс', tri:'Треугольник', star:'Звезда', arrow:'Стрелка', text:'Текст', move:'Перемещение слоя', hand:'Рука' };
const size = () => SIZES[tool] || 10;

/* ---------- отмена ---------- */
const undoStack = [], redoStack = [], MAXU = 24;
const snap = L => ({ L, data:L.ctx.getImageData(0, 0, W, H) });
function pushUndo(L){ undoStack.push(snap(L)); if (undoStack.length > MAXU) undoStack.shift(); redoStack.length = 0; }
function undo(){ let s; while ((s = undoStack.pop()) && !layers.includes(s.L)); if (!s) return hint('Нечего отменять'); redoStack.push(snap(s.L)); s.L.ctx.putImageData(s.data, 0, 0); after(s.L); }
function redo(){ let s; while ((s = redoStack.pop()) && !layers.includes(s.L)); if (!s) return hint('Нечего повторять'); undoStack.push(snap(s.L)); s.L.ctx.putImageData(s.data, 0, 0); after(s.L); }
function after(L){ if (L) updThumb(L); renderLayers(); dirty(); saveSoon(); }

/* ---------- вид ---------- */
const stage = $('#stage'), view = $('#view'), vctx = view.getContext('2d'), over = $('#over'), octx = over.getContext('2d');
const chk = document.createElement('canvas'); chk.width = chk.height = 16;
(k => { k.fillStyle = '#fff'; k.fillRect(0, 0, 16, 16); k.fillStyle = '#E4E0D8'; k.fillRect(0, 0, 8, 8); k.fillRect(8, 8, 8, 8); })(chk.getContext('2d'));
let chkPat = null;
function resize(){
  const r = stage.getBoundingClientRect();
  [view, over].forEach(c => { c.width = Math.max(1, r.width * DPR); c.height = Math.max(1, r.height * DPR); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; });
  chkPat = null; dirty();
}
function fit(){
  const r = stage.getBoundingClientRect();
  zoom = Math.min((r.width - 60) / W, (r.height - 60) / H, 4); if (!(zoom > 0)) zoom = .5;
  panX = (r.width - W * zoom) / 2; panY = (r.height - H * zoom) / 2; zoomUI(); dirty();
}
function zoomAt(nz, mx, my){ nz = clamp(nz, .05, 32); panX = mx - (mx - panX) * nz / zoom; panY = my - (my - panY) * nz / zoom; zoom = nz; zoomUI(); dirty(); }
function zoomUI(){ $('#zoomVal').textContent = Math.round(zoom * 100) + '%'; }

let live = false, liveAlpha = 1, liveComp = 'source-over', needDraw = false, needOver = false;
function dirty(){ if (!needDraw) { needDraw = true; requestAnimationFrame(draw); } }
function dirtyOver(){ if (!needOver && !needDraw) { needOver = true; requestAnimationFrame(() => { needOver = false; drawOverlay(); }); } }
function draw(){
  needDraw = false;
  vctx.setTransform(1, 0, 0, 1, 0, 0); vctx.clearRect(0, 0, view.width, view.height);
  vctx.setTransform(DPR * zoom, 0, 0, DPR * zoom, DPR * panX, DPR * panY);
  vctx.fillStyle = 'rgba(0,0,0,.35)'; vctx.fillRect(10 / zoom, 10 / zoom, W, H);
  if (!chkPat) chkPat = vctx.createPattern(chk, 'repeat');
  vctx.fillStyle = chkPat; vctx.fillRect(0, 0, W, H);
  vctx.imageSmoothingEnabled = zoom < 2.5;
  layers.forEach((L, i) => {
    if (!L.visible) return;
    let src = L.c;
    if (live && i === active) {
      cctx.globalAlpha = 1; cctx.globalCompositeOperation = 'source-over'; cctx.clearRect(0, 0, W, H); cctx.drawImage(L.c, 0, 0);
      cctx.globalAlpha = liveAlpha; cctx.globalCompositeOperation = liveComp; cctx.drawImage(temp, 0, 0);
      cctx.globalAlpha = 1; cctx.globalCompositeOperation = 'source-over'; src = comp;
    }
    vctx.globalAlpha = L.opacity; vctx.globalCompositeOperation = L.blend; vctx.drawImage(src, 0, 0);
  });
  vctx.globalAlpha = 1; vctx.globalCompositeOperation = 'source-over';
  drawOverlay();
}
let cursorPt = null;
function drawOverlay(){
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, over.width, over.height);
  octx.setTransform(DPR * zoom, 0, 0, DPR * zoom, DPR * panX, DPR * panY);
  const lw = 1 / zoom, line = (x1, y1, x2, y2) => { octx.beginPath(); octx.moveTo(x1, y1); octx.lineTo(x2, y2); octx.stroke(); };
  octx.lineWidth = lw;
  if (guides.grid) {
    let step = 8; while (step * zoom < 7) step *= 2;
    octx.strokeStyle = 'rgba(35,80,224,.18)'; octx.beginPath();
    for (let x = step; x < W; x += step) { octx.moveTo(x, 0); octx.lineTo(x, H); }
    for (let y = step; y < H; y += step) { octx.moveTo(0, y); octx.lineTo(W, y); }
    octx.stroke();
  }
  if (guides.cols) {
    const m = W * .05, g = W * .016, cw = (W - 2 * m - 11 * g) / 12;
    octx.fillStyle = 'rgba(232,67,46,.10)'; octx.strokeStyle = 'rgba(232,67,46,.45)';
    for (let i = 0; i < 12; i++) { const x = m + i * (cw + g); octx.fillRect(x, 0, cw, H); octx.strokeRect(x, 0, cw, H); }
  }
  octx.setLineDash([6 / zoom, 5 / zoom]);
  if (guides.thirds) { octx.strokeStyle = '#E8432E'; octx.lineWidth = 1.5 * lw; [1, 2].forEach(k => { line(W * k / 3, 0, W * k / 3, H); line(0, H * k / 3, W, H * k / 3); }); octx.fillStyle = '#E8432E'; [1, 2].forEach(a => [1, 2].forEach(b => { octx.beginPath(); octx.arc(W * a / 3, H * b / 3, 5 * lw, 0, 7); octx.fill(); })); }
  if (guides.golden) { octx.strokeStyle = '#D9A400'; octx.lineWidth = 1.5 * lw; [.382, .618].forEach(k => { line(W * k, 0, W * k, H); line(0, H * k, W, H * k); }); }
  if (guides.center) { octx.strokeStyle = '#14A06B'; octx.lineWidth = lw; line(W / 2, 0, W / 2, H); line(0, H / 2, W, H / 2); line(0, 0, W, H); line(W, 0, 0, H); }
  if (guides.safe) { octx.strokeStyle = '#7A5CFF'; octx.lineWidth = 1.5 * lw; octx.strokeRect(W * .05, H * .05, W * .9, H * .9); }
  if (sym !== 'none') {
    octx.strokeStyle = 'rgba(122,92,255,.8)'; octx.lineWidth = 1.5 * lw;
    if (sym === 'v' || sym === 'vh') line(W / 2, 0, W / 2, H);
    if (sym === 'h' || sym === 'vh') line(0, H / 2, W, H / 2);
    if (sym === 'radial' || sym === 'kaleido') { const R = Math.hypot(W, H); for (let k = 0; k < symN; k++) { const a = k * 2 * Math.PI / symN - Math.PI / 2; line(W / 2, H / 2, W / 2 + R * Math.cos(a), H / 2 + R * Math.sin(a)); } }
  }
  octx.setLineDash([]);
  octx.strokeStyle = 'rgba(0,0,0,.5)'; octx.lineWidth = 2 * lw; octx.strokeRect(0, 0, W, H);
  if (cursorPt && (BRUSHES.includes(tool)) && !panning) {
    const r = size() / 2; octx.lineWidth = lw * 1.5;
    octx.strokeStyle = 'rgba(255,255,255,.9)'; octx.beginPath(); octx.arc(cursorPt[0], cursorPt[1], Math.max(r, 2 * lw), 0, 7); octx.stroke();
    octx.strokeStyle = 'rgba(0,0,0,.8)'; octx.lineWidth = lw * .8; octx.beginPath(); octx.arc(cursorPt[0], cursorPt[1], Math.max(r, 2 * lw) + lw, 0, 7); octx.stroke();
  }
}

/* ---------- симметрия ---------- */
function symTs(){
  const cx = W / 2, cy = H / 2, id = p => p;
  switch (sym) {
    case 'v': return [id, p => [W - p[0], p[1]]];
    case 'h': return [id, p => [p[0], H - p[1]]];
    case 'vh': return [id, p => [W - p[0], p[1]], p => [p[0], H - p[1]], p => [W - p[0], H - p[1]]];
    case 'radial': case 'kaleido': {
      const out = [];
      for (let k = 0; k < symN; k++) {
        const a = k * 2 * Math.PI / symN, c = Math.cos(a), s = Math.sin(a);
        out.push(p => { const x = p[0] - cx, y = p[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; });
        if (sym === 'kaleido') out.push(p => { const x = -(p[0] - cx), y = p[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; });
      }
      return out;
    }
    default: return [id];
  }
}
let TS = [p => p];

/* ---------- кисти ---------- */
function seg(k, a, b, pr){
  const base = size(), w = Math.max(.6, base * (usePressure && pr != null ? (.2 + pr * 1.2) : 1));
  k.fillStyle = k.strokeStyle = tool === 'eraser' ? '#000' : color;
  switch (tool) {
    case 'pen': case 'pencil': case 'marker': case 'eraser':
      k.lineCap = tool === 'marker' ? 'square' : 'round'; k.lineJoin = 'round'; k.lineWidth = tool === 'pencil' ? Math.max(1, base) : w;
      k.beginPath(); k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); k.stroke(); break;
    case 'soft': {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), step = Math.max(1, w * .12);
      for (let t = 0; t <= d; t += step) {
        const x = a[0] + (b[0] - a[0]) * (d ? t / d : 0), y = a[1] + (b[1] - a[1]) * (d ? t / d : 0);
        const g = k.createRadialGradient(x, y, 0, x, y, w / 2); g.addColorStop(0, rgba(color, .16)); g.addColorStop(1, rgba(color, 0));
        k.fillStyle = g; k.fillRect(x - w / 2, y - w / 2, w, w);
      }
      break;
    }
    case 'air': {
      const n = Math.ceil(w * .45);
      for (let i = 0; i < n; i++) { const ang = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w / 2; k.fillRect(b[0] + Math.cos(ang) * r, b[1] + Math.sin(ang) * r, 1.6, 1.6); }
      break;
    }
    case 'callig': {
      const ang = -Math.PI / 4, dx = Math.cos(ang) * w / 2, dy = Math.sin(ang) * w / 2;
      k.beginPath(); k.moveTo(a[0] + dx, a[1] + dy); k.lineTo(b[0] + dx, b[1] + dy); k.lineTo(b[0] - dx, b[1] - dy); k.lineTo(a[0] - dx, a[1] - dy); k.closePath(); k.fill();
      k.lineWidth = 1; k.stroke(); break;
    }
  }
}
const stamp = (a, b, pr) => TS.forEach(T => seg(tctx, T(a), T(b), pr));

/* ---------- фигуры ---------- */
function shapePts(a, b, shift){
  let [x1, y1] = a, [x2, y2] = b;
  if (tool === 'line' || tool === 'arrow') {
    if (shift) { const ang = Math.round(Math.atan2(y2 - y1, x2 - x1) / (Math.PI / 4)) * Math.PI / 4, l = Math.hypot(x2 - x1, y2 - y1); x2 = x1 + Math.cos(ang) * l; y2 = y1 + Math.sin(ang) * l; }
    if (tool === 'line') return { pts:[[x1, y1], [x2, y2]], open:true };
    const L = Math.hypot(x2 - x1, y2 - y1), th = Math.atan2(y2 - y1, x2 - x1), s = size(), hl = Math.min(L * .4, s * 3 + 24), hw = s * 2.4 + 18;
    const loc = [[0, -s / 2], [L - hl, -s / 2], [L - hl, -hw / 2], [L, 0], [L - hl, hw / 2], [L - hl, s / 2], [0, s / 2]];
    return { pts:loc.map(([x, y]) => [x1 + x * Math.cos(th) - y * Math.sin(th), y1 + x * Math.sin(th) + y * Math.cos(th)]), forceFill:true };
  }
  if (shift) { const d = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); x2 = x1 + Math.sign(x2 - x1 || 1) * d; y2 = y1 + Math.sign(y2 - y1 || 1) * d; }
  const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1), cx = x + w / 2, cy = y + h / 2;
  if (tool === 'rect') return { pts:[[x, y], [x + w, y], [x + w, y + h], [x, y + h]] };
  if (tool === 'tri') return { pts:[[cx, y], [x + w, y + h], [x, y + h]] };
  if (tool === 'ellipse') return { pts:Array.from({ length:72 }, (_, i) => { const t = i / 72 * 6.2832; return [cx + w / 2 * Math.cos(t), cy + h / 2 * Math.sin(t)]; }) };
  if (tool === 'star') return { pts:Array.from({ length:10 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .45 : 1; return [cx + w / 2 * r * Math.cos(t), cy + h / 2 * r * Math.sin(t)]; }) };
  return { pts:[] };
}
function drawShape(k, a, b, shift){
  const sh = shapePts(a, b, shift);
  k.fillStyle = k.strokeStyle = color; k.lineWidth = size(); k.lineJoin = 'round'; k.lineCap = 'round';
  TS.forEach(T => {
    const p = sh.pts.map(T); if (!p.length) return;
    k.beginPath(); k.moveTo(p[0][0], p[0][1]); p.slice(1).forEach(q => k.lineTo(q[0], q[1]));
    if (sh.open) { k.stroke(); return; }
    k.closePath(); if (fillShapes || sh.forceFill) k.fill(); else k.stroke();
  });
}

/* ---------- заливка ---------- */
function flood(L, pt){
  const x0 = pt[0] | 0, y0 = pt[1] | 0; if (x0 < 0 || y0 < 0 || x0 >= W || y0 >= H) return false;
  const img = L.ctx.getImageData(0, 0, W, H), d = img.data, i0 = (y0 * W + x0) * 4;
  /* раскраска: если поверх лежит контур, границы заливки берём с видимой картинки целиком */
  const ref = layers.some(o => o !== L && o.visible && o.name === 'Контур' && o.blend === 'multiply');
  const s = ref ? flatten('#ffffff').getContext('2d').getImageData(0, 0, W, H).data : d;
  const t0 = s[i0], t1 = s[i0 + 1], t2 = s[i0 + 2], t3 = s[i0 + 3];
  const [r, g, b] = hex2rgb(color), a = Math.round(alpha * 255);
  if (!ref && t0 === r && t1 === g && t2 === b && t3 === a) return false;
  const m = i => Math.abs(s[i] - t0) <= tol && Math.abs(s[i + 1] - t1) <= tol && Math.abs(s[i + 2] - t2) <= tol && Math.abs(s[i + 3] - t3) <= tol;
  const seen = new Uint8Array(W * H), st = [x0, y0];
  while (st.length) {
    const y = st.pop(); let x = st.pop(), i = y * W + x;
    while (x >= 0 && !seen[i] && m(i * 4)) { x--; i--; }
    x++; i++; let up = false, dn = false;
    while (x < W && !seen[i] && m(i * 4)) {
      seen[i] = 1; const q = i * 4; d[q] = r; d[q + 1] = g; d[q + 2] = b; d[q + 3] = a;
      if (y > 0) { const j = i - W; if (!seen[j] && m(j * 4)) { if (!up) { st.push(x, y - 1); up = true; } } else up = false; }
      if (y < H - 1) { const j = i + W; if (!seen[j] && m(j * 4)) { if (!dn) { st.push(x, y + 1); dn = true; } } else dn = false; }
      x++; i++;
    }
  }
  L.ctx.putImageData(img, 0, 0); return true;
}

/* ---------- пипетка ---------- */
function pick(pt){
  const x = pt[0] | 0, y = pt[1] | 0; if (x < 0 || y < 0 || x >= W || y >= H) return;
  const c = document.createElement('canvas'); c.width = c.height = 1; const k = c.getContext('2d');
  layers.forEach(L => { if (!L.visible) return; k.globalAlpha = L.opacity; k.globalCompositeOperation = L.blend; k.drawImage(L.c, x, y, 1, 1, 0, 0, 1, 1); });
  const d = k.getImageData(0, 0, 1, 1).data;
  if (!d[3]) return hint('Здесь прозрачно');
  setColor(rgb2hex(d[0], d[1], d[2])); hint('💧 Взят цвет ' + color);
}

/* ---------- указатель ---------- */
let mode = null, start = null, last = null, smooth = null, moveSrc = null, lastScr = null, panning = false, spaceDown = false, airTimer = null, firstDrawDone = false;
const pointers = new Map(); let pinch = null;
function docPt(e){ const r = stage.getBoundingClientRect(); let x = e.clientX - r.left; if (flipView) x = r.width - x; return [(x - panX) / zoom, (e.clientY - r.top - panY) / zoom]; }
const prOf = e => e.pointerType === 'pen' && e.pressure ? e.pressure : null;

view.addEventListener('pointerdown', e => {
  pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pointers.size === 2) { startPinch(); return; }
  if (e.button === 2) return;
  view.setPointerCapture(e.pointerId);
  const p = docPt(e); lastScr = [e.clientX, e.clientY];
  if (tool === 'hand' || spaceDown || e.button === 1) { mode = 'pan'; panning = true; stage.classList.add('panning'); return; }
  if (tool === 'picker' || (e.altKey && BRUSHES.includes(tool))) { pick(p); return; }
  if (tool === 'text') { openText(e, p); return; }
  const L = cur();
  if (!L.visible) return hint('Слой скрыт — включи его 👁');
  if (L.locked) return hint('Слой заблокирован 🔒');
  if (tool === 'fill') { pushUndo(L); if (flood(L, p)) { after(L); drew(); addRecent(); } else undoStack.pop(); return; }
  if (tool === 'move') { pushUndo(L); mode = 'move'; moveSrc = document.createElement('canvas'); moveSrc.width = W; moveSrc.height = H; moveSrc.getContext('2d').drawImage(L.c, 0, 0); start = p; return; }
  pushUndo(L); TS = symTs(); live = true; tctx.clearRect(0, 0, W, H);
  liveComp = tool === 'eraser' ? 'destination-out' : tool === 'marker' ? 'multiply' : 'source-over';
  liveAlpha = (tool === 'eraser' ? opacity : opacity * alpha) * (tool === 'marker' ? .7 : 1);
  start = p; last = p.slice(); smooth = p.slice();
  if (SHAPES.includes(tool)) mode = 'shape';
  else {
    mode = 'stroke'; stamp(p, [p[0] + .01, p[1] + .01], prOf(e));
    if (tool === 'air') airTimer = setInterval(() => { stamp(last, last, null); dirty(); }, 35);
  }
  dirty();
});
window.addEventListener('pointermove', e => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch) { doPinch(); return; }
  if (e.target === view || mode) { cursorPt = docPt(e); const p = cursorPt; $('#stPos').textContent = `${Math.round(p[0])}, ${Math.round(p[1])}`; }
  if (!mode) { dirtyOver(); return; }
  if (mode === 'pan') { panX += (flipView ? -1 : 1) * (e.clientX - lastScr[0]); panY += e.clientY - lastScr[1]; lastScr = [e.clientX, e.clientY]; dirty(); return; }
  const p = docPt(e);
  if (mode === 'move') { const L = cur(); L.ctx.clearRect(0, 0, W, H); L.ctx.drawImage(moveSrc, Math.round(p[0] - start[0]), Math.round(p[1] - start[1])); dirty(); return; }
  if (mode === 'shape') { tctx.clearRect(0, 0, W, H); drawShape(tctx, start, p, e.shiftKey); dirty(); return; }
  if (mode === 'stroke') {
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents().length) ? e.getCoalescedEvents() : [e];
    const k = tool === 'pencil' ? 0 : stab;
    evs.forEach(ev => { const raw = docPt(ev); smooth = [smooth[0] + (raw[0] - smooth[0]) * (1 - k), smooth[1] + (raw[1] - smooth[1]) * (1 - k)]; stamp(last, smooth, prOf(ev)); last = smooth.slice(); });
    dirty();
  }
});
function endPointer(e){
  pointers.delete(e.pointerId);
  if (pinch) { if (pointers.size < 2) pinch = null; return; }
  if (!mode) return;
  const L = cur();
  if (mode === 'pan') { panning = false; stage.classList.remove('panning'); }
  else if (mode === 'move') { moveSrc = null; after(L); }
  else if (mode === 'stroke' || mode === 'shape') {
    clearInterval(airTimer);
    if (mode === 'stroke' && stab > 0 && e.clientX != null) { const raw = docPt(e); stamp(last, raw, null); }
    L.ctx.globalAlpha = liveAlpha; L.ctx.globalCompositeOperation = liveComp; L.ctx.drawImage(temp, 0, 0);
    L.ctx.globalAlpha = 1; L.ctx.globalCompositeOperation = 'source-over';
    live = false; tctx.clearRect(0, 0, W, H); after(L); drew(); if (tool !== 'eraser') addRecent();
  }
  mode = null;
}
window.addEventListener('pointerup', endPointer); window.addEventListener('pointercancel', endPointer);
view.addEventListener('pointerleave', () => { if (!mode) { cursorPt = null; dirtyOver(); } });
view.addEventListener('contextmenu', e => e.preventDefault());

function startPinch(){
  if (mode === 'stroke' || mode === 'shape') { clearInterval(airTimer); live = false; tctx.clearRect(0, 0, W, H); undo(); redoStack.pop(); }
  mode = null;
  const [a, b] = [...pointers.values()];
  pinch = { d:Math.hypot(a[0] - b[0], a[1] - b[1]), c:[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z:zoom, px:panX, py:panY };
}
function doPinch(){
  const [a, b] = [...pointers.values()]; if (!a || !b) return;
  const r = stage.getBoundingClientRect(), d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const nz = clamp(pinch.z * d / pinch.d, .05, 32), mx = pinch.c[0] - r.left, my = pinch.c[1] - r.top;
  zoom = nz; panX = mx - (mx - pinch.px) * nz / pinch.z + (c[0] - pinch.c[0]); panY = my - (my - pinch.py) * nz / pinch.z + (c[1] - pinch.c[1]);
  zoomUI(); dirty();
}
stage.addEventListener('wheel', e => {
  e.preventDefault();
  const r = stage.getBoundingClientRect();
  if (e.ctrlKey || !e.shiftKey) zoomAt(zoom * Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top);
  else { panX -= e.deltaY; dirty(); }
}, { passive:false });

function drew(){ if (!firstDrawDone) { firstDrawDone = true; P.unlock('first_draw'); } }

/* ---------- текст ---------- */
let textPt = null;
function openText(e, p){
  const r = stage.getBoundingClientRect(), box = $('#textbox');
  textPt = p; box.hidden = false;
  box.style.left = clamp(e.clientX - r.left, 8, r.width - 320) + 'px'; box.style.top = clamp(e.clientY - r.top, 8, r.height - 160) + 'px';
  $('#textIn').value = ''; $('#textIn').focus();
}
function commitText(){
  const txt = $('#textIn').value; $('#textbox').hidden = true;
  if (!txt.trim() || !textPt) return;
  const L = cur(); if (L.locked) return hint('Слой заблокирован 🔒');
  const fam = $('#textFont').value, sz = +$('#textSize').value || 72, wt = $('#textWeight').value, al = $('#textAlign').value;
  const font = `${wt} ${sz}px "${fam}"`;
  const put = () => {
    pushUndo(L); const k = L.ctx;
    k.font = font; k.fillStyle = color; k.globalAlpha = alpha; k.textBaseline = 'top'; k.textAlign = al;
    txt.split('\n').forEach((ln, i) => k.fillText(ln, textPt[0], textPt[1] + i * sz * 1.15));
    k.globalAlpha = 1; k.textAlign = 'left'; after(L); drew(); addRecent();
  };
  (document.fonts && document.fonts.load ? document.fonts.load(font) : Promise.resolve()).then(put, put);
}
$('#textOk').addEventListener('click', commitText);
$('#textCancel').addEventListener('click', () => { $('#textbox').hidden = true; });
$('#textIn').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) commitText(); if (e.key === 'Escape') $('#textbox').hidden = true; e.stopPropagation(); });

/* ---------- инструменты UI ---------- */
function setTool(t){
  tool = t; $$('#tools .tool').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  stage.classList.toggle('pan', t === 'hand'); stage.classList.toggle('pick', t === 'picker'); stage.classList.toggle('texting', t === 'text'); stage.classList.toggle('moving', t === 'move');
  $('#toolName').textContent = TOOL_NAMES[t]; $('#stTool').textContent = TOOL_NAMES[t];
  const has = SIZES[t] != null; $('#sizeIn').disabled = !has; if (has) { $('#sizeIn').value = SIZES[t]; $('#sizeV').textContent = SIZES[t]; }
  $('#tolWrap').style.display = t === 'fill' ? '' : 'none';
  if (t !== 'text') $('#textbox').hidden = true;
  dirtyOver();
}
$('#tools').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); });
const bindRange = (id, vid, fn, fmt = v => v) => { const el = $(id); el.addEventListener('input', () => { fn(+el.value); $(vid).textContent = fmt(+el.value); }); };
bindRange('#sizeIn', '#sizeV', v => { if (SIZES[tool] != null) SIZES[tool] = v; dirtyOver(); });
bindRange('#opIn', '#opV', v => opacity = v / 100, v => v + '%');
bindRange('#stabIn', '#stabV', v => stab = v / 100);
bindRange('#tolIn', '#tolV', v => tol = v);
$('#fillTog').addEventListener('click', e => { fillShapes = !fillShapes; e.currentTarget.classList.toggle('on', fillShapes); });
$('#pressTog').addEventListener('click', e => { usePressure = !usePressure; e.currentTarget.classList.toggle('on', usePressure); });

/* ---------- верхняя панель ---------- */
$('#symSel').addEventListener('change', e => { sym = e.target.value; $('#symNWrap').style.display = (sym === 'radial' || sym === 'kaleido') ? '' : 'none'; dirtyOver(); hint(sym === 'none' ? 'Симметрия выключена' : '🦋 ' + e.target.selectedOptions[0].text); });
$('#symN').addEventListener('input', e => { symN = clamp(+e.target.value || 6, 2, 24); dirtyOver(); });
$('#symNWrap').style.display = 'none';
$$('[data-guide]').forEach(b => b.addEventListener('click', () => { guides[b.dataset.guide] = !guides[b.dataset.guide]; b.classList.toggle('on', guides[b.dataset.guide]); dirtyOver(); }));
$$('[data-view]').forEach(b => b.addEventListener('click', () => {
  const v = b.dataset.view, on = !stage.classList.contains(v); stage.classList.toggle(v, on); b.classList.toggle('on', on);
  if (v === 'flip') flipView = on;
  if (on) hint(v === 'gray' ? '◐ Ч/Б: проверь контраст и иерархию' : v === 'flip' ? '⇋ Отражённый вид: ошибки композиции видны сразу' : '👓 Прищур: что видно первым?');
}));
const ACTS = {
  new: () => $('#newDlg').showModal(),
  import: () => $('#fileIn').click(),
  export: () => exportImg('png'), exportjpg: () => exportImg('jpg'),
  gallery: toGallery, undo, redo, fit,
  zoomin: () => { const r = stage.getBoundingClientRect(); zoomAt(zoom * 1.25, r.width / 2, r.height / 2); },
  zoomout: () => { const r = stage.getBoundingClientRect(); zoomAt(zoom / 1.25, r.width / 2, r.height / 2); },
};
$$('[data-act]').forEach(b => b.addEventListener('click', () => ACTS[b.dataset.act]()));
$('#panelsBtn').addEventListener('click', () => $('#panels').classList.toggle('open'));

/* ---------- слои ---------- */
const BLEND_RU = { 'source-over':'Обычный', multiply:'Умножение', screen:'Экран', overlay:'Перекрытие', darken:'Затемнение', lighten:'Осветление', 'color-dodge':'Осв. основы', 'color-burn':'Затемн. основы', 'hard-light':'Жёсткий свет', 'soft-light':'Мягкий свет', difference:'Разница', hue:'Тон', saturation:'Насыщенность', color:'Цветность', luminosity:'Яркость' };
function renderLayers(){
  const list = $('#lyList'); list.innerHTML = '';
  for (let i = layers.length - 1; i >= 0; i--) {
    const L = layers[i], row = document.createElement('div');
    row.className = 'ly' + (i === active ? ' on' : '');
    row.innerHTML = `<span class="tw"></span><span class="nm">${L.name.replace(/</g, '&lt;')}<small>${Math.round(L.opacity * 100)}% · ${BLEND_RU[L.blend]}</small></span><button data-v title="Видимость" class="${L.visible ? '' : 'off'}">👁</button><button data-l title="Блокировка" class="${L.locked ? '' : 'off'}">🔒</button>`;
    row.querySelector('.tw').appendChild(L.t);
    row.addEventListener('click', ev => {
      if (ev.target.closest('[data-v]')) { L.visible = !L.visible; renderLayers(); dirty(); return; }
      if (ev.target.closest('[data-l]')) { L.locked = !L.locked; renderLayers(); return; }
      active = i; renderLayers();
    });
    row.addEventListener('dblclick', () => { const n = prompt('Название слоя', L.name); if (n && n.trim()) { L.name = n.trim().slice(0, 40); renderLayers(); saveSoon(); } });
    list.appendChild(row);
  }
  const L = cur(); if (!L) return;
  $('#lyOp').value = Math.round(L.opacity * 100); $('#lyOpV').textContent = Math.round(L.opacity * 100) + '%'; $('#lyBlend').value = L.blend;
  $('#stLayer').textContent = `${L.name} · ${layers.length} ${layers.length === 1 ? 'слой' : layers.length < 5 ? 'слоя' : 'слоёв'}`;
}
$('#lyOp').addEventListener('input', e => { cur().opacity = +e.target.value / 100; $('#lyOpV').textContent = e.target.value + '%'; dirty(); });
$('#lyOp').addEventListener('change', () => { renderLayers(); saveSoon(); });
$('#lyBlend').addEventListener('change', e => { cur().blend = e.target.value; renderLayers(); dirty(); saveSoon(); });
let layerN = 1;
const LY = {
  add(){ if (layers.length >= 20) return hint('Максимум 20 слоёв'); layers.splice(active + 1, 0, mkLayer('Слой ' + (++layerN))); active++; },
  dup(){ if (layers.length >= 20) return hint('Максимум 20 слоёв'); const s = cur(), L = mkLayer(s.name + ' копия'); L.ctx.drawImage(s.c, 0, 0); L.opacity = s.opacity; L.blend = s.blend; updThumb(L); layers.splice(active + 1, 0, L); active++; },
  up(){ if (active < layers.length - 1) { [layers[active], layers[active + 1]] = [layers[active + 1], layers[active]]; active++; } },
  down(){ if (active > 0) { [layers[active], layers[active - 1]] = [layers[active - 1], layers[active]]; active--; } },
  merge(){ if (active === 0) return hint('Ниже нет слоя'); const L = cur(), B = layers[active - 1]; pushUndo(B); B.ctx.globalAlpha = L.opacity; B.ctx.globalCompositeOperation = L.blend; B.ctx.drawImage(L.c, 0, 0); B.ctx.globalAlpha = 1; B.ctx.globalCompositeOperation = 'source-over'; updThumb(B); layers.splice(active, 1); active--; hint('Слои объединены'); },
  clear(){ const L = cur(); if (L.locked) return hint('Слой заблокирован 🔒'); pushUndo(L); L.ctx.clearRect(0, 0, W, H); updThumb(L); hint('Слой очищен · Ctrl+Z, чтобы вернуть'); },
  del(){ if (layers.length === 1) return LY.clear(); if (!confirm(`Удалить слой «${cur().name}»? Это действие нельзя отменить.`)) return; layers.splice(active, 1); active = Math.max(0, active - 1); },
};
$$('[data-ly]').forEach(b => b.addEventListener('click', () => { LY[b.dataset.ly](); renderLayers(); dirty(); saveSoon(); }));

/* ---------- цвет ---------- */
const sv = $('#svBox'), svk = sv.getContext('2d'), hb = $('#hueBar'), hbk = hb.getContext('2d');
function drawSV(){
  const w = sv.width, h = sv.height;
  svk.fillStyle = `hsl(${hsv[0]} 100% 50%)`; svk.fillRect(0, 0, w, h);
  let g = svk.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); svk.fillStyle = g; svk.fillRect(0, 0, w, h);
  g = svk.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); svk.fillStyle = g; svk.fillRect(0, 0, w, h);
  const x = hsv[1] * w, y = (1 - hsv[2]) * h;
  svk.lineWidth = 2.5; svk.strokeStyle = '#fff'; svk.beginPath(); svk.arc(x, y, 7, 0, 7); svk.stroke(); svk.strokeStyle = '#000'; svk.lineWidth = 1; svk.beginPath(); svk.arc(x, y, 8.5, 0, 7); svk.stroke();
}
function drawHue(){
  const w = hb.width, h = hb.height, g = hbk.createLinearGradient(0, 0, w, 0);
  for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${i * 60} 100% 50%)`);
  hbk.fillStyle = g; hbk.fillRect(0, 0, w, h);
  const x = hsv[0] / 360 * w; hbk.fillStyle = '#fff'; hbk.strokeStyle = '#000'; hbk.lineWidth = 1.5; hbk.fillRect(x - 3, 0, 6, h); hbk.strokeRect(x - 3, .5, 6, h - 1);
}
function colorUI(){
  $('#swCur').style.setProperty('--sw', rgba(color, alpha)); $('#swPrev').style.setProperty('--sw', prevColor);
  if (document.activeElement !== $('#hexIn')) $('#hexIn').value = color;
  const c = hex2rgb(color), rw = ratio(c, [255, 255, 255]), rb = ratio(c, [0, 0, 0]);
  $('#cpContrast').innerHTML = `<span class="${rw >= 4.5 ? 'ok' : 'no'}">на белом ${rw.toFixed(1)}:1 ${rw >= 4.5 ? '✓ AA' : '✕'}</span><span class="${rb >= 4.5 ? 'ok' : 'no'}">на чёрном ${rb.toFixed(1)}:1 ${rb >= 4.5 ? '✓ AA' : '✕'}</span>`;
  drawSV(); drawHue(); if (palTab === 'harmony') renderPal();
  dirtyOver();
}
function setColor(hex, fromHsv){
  if (!hex2rgb(hex)) return;
  if (hex.toUpperCase() !== color) prevColor = color;
  color = hex.toUpperCase();
  if (!fromHsv) hsv = rgb2hsv(...hex2rgb(color));
  colorUI();
}
const fromHsv = () => setColor(rgb2hex(...hsv2rgb(hsv[0], hsv[1], hsv[2])), true);
function dragOn(el, fn){
  const go = e => { const r = el.getBoundingClientRect(); fn(clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); go(e); const mv = ev => go(ev), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); });
}
let prevOnDrag = null;
dragOn(sv, (x, y) => { hsv[1] = x; hsv[2] = 1 - y; const p = prevColor; fromHsv(); prevColor = p; });
dragOn(hb, x => { hsv[0] = x * 359.9; const p = prevColor; fromHsv(); prevColor = p; });
$('#hexIn').addEventListener('change', e => { let v = e.target.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (hex2rgb(v)) setColor(v); else e.target.value = color; });
$('#alphaIn').addEventListener('input', e => { alpha = +e.target.value / 100; colorUI(); });
$('#swPrev').addEventListener('click', () => { const c = prevColor; setColor(c); });

const COURSE_PAL = ['#16140F','#5E5A52','#B8B2A6','#E9E1D2','#F6F1E7','#FFFFFF','#8E3B2F','#E8432E','#FF8A1F','#FFC21A','#14A06B','#00A3B4','#2350E0','#1E2A5A','#7A5CFF','#FF77B0'];
let recent = []; try { recent = JSON.parse(localStorage.getItem('design-studio-recent') || '[]'); } catch (e) {}
function addRecent(){ recent = [color, ...recent.filter(c => c !== color)].slice(0, 16); try { localStorage.setItem('design-studio-recent', JSON.stringify(recent)); } catch (e) {} if (palTab === 'recent') renderPal(); }
let palTab = 'course';
function renderPal(){
  const box = $('#palBox'), sw = list => list.map(c => `<button style="background:${c}" data-c="${c}" title="${c}"></button>`).join('');
  if (palTab === 'course') box.innerHTML = sw(COURSE_PAL);
  if (palTab === 'recent') box.innerHTML = recent.length ? sw(recent) : '<span class="empty">Здесь появятся цвета, которыми ты рисуешь.</span>';
  if (palTab === 'gen') { let g = []; try { g = JSON.parse(localStorage.getItem('design-course-1-palette') || '[]'); } catch (e) {} box.innerHTML = g.length ? sw(g) : '<span class="empty">Собери палитру в генераторе гармоний (день 16 курса), и она появится здесь.</span>'; }
  if (palTab === 'harmony') {
    const h = hsv[0], s = Math.max(45, Math.round(hsv[1] * 100)), l = clamp(Math.round(hsv[2] * 55), 30, 60);
    const rows = [['Комплементарная', [h, h + 180]], ['Аналоговая', [h - 30, h, h + 30]], ['Триада', [h, h + 120, h + 240]], ['Расщеплённая', [h, h + 150, h + 210]], ['Тетрада', [h, h + 90, h + 180, h + 270]]];
    box.innerHTML = rows.map(([n, hs]) => `<span class="lbl">${n}</span>` + sw(hs.flatMap(x => [hsl2hex(x, s, l), hsl2hex(x, s, Math.min(88, l + 28))]))).join('')
      + '<span class="lbl">Монохромная</span>' + sw([15, 28, 40, 52, 64, 76, 88, 95].map(L => hsl2hex(h, s, L)));
  }
}
$('#palTabs').addEventListener('click', e => { const b = e.target.closest('[data-pal]'); if (!b) return; palTab = b.dataset.pal; $$('#palTabs button').forEach(x => x.classList.toggle('on', x === b)); renderPal(); });
$('#palBox').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setColor(b.dataset.c); });

/* ---------- новый холст, импорт, экспорт ---------- */
const PRESETS = [
  ['Пост', 1080, 1080, 'соцсети 1:1'], ['Вертикальный пост', 1080, 1350, '4:5'], ['Сторис', 1080, 1920, '9:16'], ['Плакат A-формат', 1240, 1754, '1:√2'],
  ['Слайд', 1920, 1080, '16:9'], ['Логотип', 1000, 1000, 'знак'], ['Иконка', 512, 512, 'приложение'], ['Баннер', 1500, 500, '3:1'],
  ['Визитка', 1050, 600, '90 × 50 мм'], ['Экран телефона', 780, 1688, '390 × 844 @2x'], ['Обложка книги', 1200, 1800, '2:3'], ['Скетч', 1600, 1200, '4:3'],
];
$('#presets').innerHTML = PRESETS.map(([n, w, h, d], i) => { const s = 54 / Math.max(w, h); return `<button class="preset" data-i="${i}"><i style="width:${Math.round(w * s)}px;height:${Math.round(h * s)}px"></i><b>${n}</b><small>${w} × ${h} · ${d}</small></button>`; }).join('');
$('#presets').addEventListener('click', e => { const b = e.target.closest('.preset'); if (!b) return; const p = PRESETS[+b.dataset.i]; $('#nW').value = p[1]; $('#nH').value = p[2]; $$('.preset').forEach(x => x.classList.toggle('on', x === b)); });
$('#nOk').addEventListener('click', () => { newDoc(clamp(+$('#nW').value || 1080, 16, 4096), clamp(+$('#nH').value || 1080, 16, 4096), $('#nBg').value); $('#newDlg').close(); });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

function newDoc(w, h, bg){
  W = w; H = h; temp.width = comp.width = W; temp.height = comp.height = H;
  uid = 1; layerN = 1; const b = mkLayer('Фон');
  if (bg) { b.ctx.fillStyle = bg; b.ctx.fillRect(0, 0, W, H); }
  layers = [b, mkLayer('Слой 1')]; active = 1; layers.forEach(updThumb);
  undoStack.length = 0; redoStack.length = 0;
  $('#stSize').textContent = `${W} × ${H}`; fit(); renderLayers(); saveSoon();
}
$('#fileIn').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f), img = new Image();
  img.onload = () => {
    if (layers.length >= 20) { hint('Максимум 20 слоёв'); return; }
    const L = mkLayer(f.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Картинка'), s = Math.min(W / img.width, H / img.height, 1);
    L.ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
    updThumb(L); layers.splice(active + 1, 0, L); active++; renderLayers(); dirty(); saveSoon(); URL.revokeObjectURL(url);
    hint('🖼 Картинка добавлена новым слоем — инструмент «двигать» поможет поставить её на место');
  };
  img.src = url; e.target.value = '';
});
function flatten(bg){
  const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d');
  if (bg) { k.fillStyle = bg; k.fillRect(0, 0, W, H); }
  layers.forEach(L => { if (!L.visible) return; k.globalAlpha = L.opacity; k.globalCompositeOperation = L.blend; k.drawImage(L.c, 0, 0); });
  return c;
}
function exportImg(type){
  const c = flatten(type === 'jpg' ? '#ffffff' : null);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `studio-${new Date().toISOString().slice(0, 10)}.${type}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }, type === 'jpg' ? 'image/jpeg' : 'image/png', .92);
  hint('⬇ Файл сохранён');
}
function toGallery(){
  const c = flatten('#ffffff'), tw = 600, th = Math.round(600 * H / W), t = document.createElement('canvas'); t.width = tw; t.height = Math.min(th, 900);
  t.getContext('2d').drawImage(c, 0, 0, tw, th);
  const S = P.state; S.gallery = S.gallery || [];
  S.gallery.unshift({ img:t.toDataURL('image/jpeg', .8), t:Date.now() }); S.gallery = S.gallery.slice(0, 9); P.save();
  P.add(20, 'Работа в галерее'); if (S.gallery.length >= 3) P.unlock('gallery3');
  toast('🖼 Сохранено в галерею курса');
}

/* ---------- автосохранение проекта ---------- */
let saveT, saveWarned = false;
function saveSoon(){ clearTimeout(saveT); saveT = setTimeout(saveProject, 1500); }
function saveProject(){
  try {
    const data = { W, H, active, layers:layers.map(L => ({ name:L.name, opacity:L.opacity, blend:L.blend, visible:L.visible, locked:L.locked, data:L.c.toDataURL('image/png') })) };
    localStorage.setItem(PROJ_KEY, JSON.stringify(data));
  } catch (e) { if (!saveWarned) { saveWarned = true; toast('Проект слишком большой для автосохранения — скачай PNG или сохрани в галерею', 4000); } }
}
function loadProject(){
  let d; try { d = JSON.parse(localStorage.getItem(PROJ_KEY) || 'null'); } catch (e) {}
  if (!d || !d.layers || !d.layers.length) return false;
  W = d.W; H = d.H; temp.width = comp.width = W; temp.height = comp.height = H; uid = 1;
  layers = d.layers.map(o => { const L = mkLayer(o.name); Object.assign(L, { opacity:o.opacity, blend:o.blend, visible:o.visible, locked:o.locked }); const img = new Image(); img.onload = () => { L.ctx.drawImage(img, 0, 0); updThumb(L); renderLayers(); dirty(); }; img.src = o.data; return L; });
  layerN = layers.length; active = clamp(d.active || 0, 0, layers.length - 1);
  $('#stSize').textContent = `${W} × ${H}`; fit(); renderLayers(); return true;
}

/* ---------- дизайн-бриф ---------- */
const BRIEFS = [
  { t:'Логотип кофейни «Зерно»', d:'Знак + надпись, не больше 2 цветов. Проверь в ч/б и в маленьком размере.', p:[1000, 1000], g:['center'] },
  { t:'Швейцарский плакат концерта', d:'Сетка 12 колонок, крупная типографика, один цветовой акцент, асимметрия.', p:[1240, 1754], g:['cols'] },
  { t:'Пост «Скидка 30%»', d:'Три уровня иерархии: цифра, условие, мелкий текст. Один акцент.', p:[1080, 1080], g:['thirds'] },
  { t:'Сторис открытия выставки', d:'Заголовок на верхней трети, важное — внутри безопасной зоны.', p:[1080, 1920], g:['thirds', 'safe'] },
  { t:'4 пиктограммы на сетке', d:'Кофе, Wi-Fi, выход, туалет. Одна толщина линии, общий стиль.', p:[1000, 1000], g:['grid'] },
  { t:'Обложка книги «Тишина»', d:'Много воздуха и один маленький элемент на золотом сечении.', p:[1200, 1800], g:['golden'] },
  { t:'Орнамент-калейдоскоп', d:'Включи «Калейдоскоп» на 8 лучей. Только 3 цвета из гармонии.', p:[1080, 1080], g:['center'], sym:'kaleido' },
  { t:'Композиция «Тревога»', d:'Только чёрные линии разной толщины. Никакого цвета.', p:[1080, 1080], g:[] },
  { t:'Плакат в духе конструктивизма', d:'Красный, чёрный и бумажный фон. Сильная диагональ и крупный шрифт.', p:[1240, 1754], g:['center'] },
  { t:'Иконка приложения «Погода»', d:'2–3 простые фигуры, читается в маленьком размере.', p:[512, 512], g:['safe', 'center'] },
  { t:'Визитка дизайнера', d:'Всё по левой линии, 2 уровня текста, много воздуха.', p:[1050, 600], g:['safe'] },
  { t:'Баннер с текстом на фото', d:'Импортируй фото, добавь затемняющий слой «Умножение» и заголовок.', p:[1920, 1080], g:['thirds'] },
  { t:'Монограмма из инициалов', d:'Две буквы в одном знаке. Попробуй зеркальную симметрию.', p:[1000, 1000], g:['center'], sym:'v' },
  { t:'Паттерн для упаковки чая', d:'Повтор и ритм: регулярная сетка элементов, 3 цвета.', p:[1080, 1080], g:['grid'] },
  { t:'Вайрфрейм экрана входа', d:'4 колонки, поля, метки над полями, одна главная кнопка.', p:[780, 1688], g:['cols', 'safe'] },
  { t:'Мудборд «Утро»', d:'Импортируй 4–6 картинок, добавь палитру из 5 цветов и 3 ключевых слова.', p:[1600, 1200], g:[] },
];
let brief = null, bTimer = null;
function newBrief(){ brief = BRIEFS[Math.floor(Math.random() * BRIEFS.length)]; $('#brief').innerHTML = `<b>${brief.t}</b>${brief.d}<small>Холст ${brief.p[0]} × ${brief.p[1]}${brief.g.length ? ' · направляющие включатся сами' : ''} · 15 минут</small>`; }
$('#briefNew').addEventListener('click', newBrief);
$('#briefStart').addEventListener('click', () => {
  if (bTimer) { clearInterval(bTimer); bTimer = null; $('#briefTimer').textContent = ''; $('#briefStart').textContent = '▶ Начать'; return; }
  if (!confirm(`Начать бриф «${brief.t}»? Будет создан новый холст ${brief.p[0]} × ${brief.p[1]}. Текущий рисунок сохрани заранее.`)) return;
  newDoc(brief.p[0], brief.p[1], '#ffffff');
  Object.keys(guides).forEach(k => guides[k] = false); brief.g.forEach(k => guides[k] = true);
  $$('[data-guide]').forEach(b => b.classList.toggle('on', !!guides[b.dataset.guide]));
  sym = brief.sym || 'none'; $('#symSel').value = sym; symN = sym === 'kaleido' ? 8 : 6; $('#symN').value = symN; $('#symNWrap').style.display = (sym === 'radial' || sym === 'kaleido') ? '' : 'none';
  let left = 15 * 60; const end = Date.now() + left * 1000; $('#briefStart').textContent = '⏹ Стоп'; $('#briefTimer').classList.add('run');
  bTimer = setInterval(() => {
    left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('#briefTimer').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    if (!left) { clearInterval(bTimer); bTimer = null; $('#briefStart').textContent = '▶ Начать'; $('#briefTimer').classList.remove('run'); P.add(40, 'Дизайн-бриф'); P.unlock('challenge'); if (P.confetti) P.confetti(); toast('⏰ Время брифа вышло! Сохрани работу в галерею', 4000); }
  }, 250);
  dirty(); hint('🎯 Бриф начат: 15 минут');
});

/* ---------- клавиатура ---------- */
const KEYS = { b:'pen', p:'pencil', m:'marker', s:'soft', a:'air', c:'callig', e:'eraser', g:'fill', i:'picker', l:'line', r:'rect', o:'ellipse', t:'text', v:'move', h:'hand',
  'и':'pen', 'з':'pencil', 'ь':'marker', 'ы':'soft', 'ф':'air', 'с':'callig', 'у':'eraser', 'п':'fill', 'ш':'picker', 'д':'line', 'к':'rect', 'щ':'ellipse', 'е':'text', 'м':'move', 'р':'hand' };
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod && (k === 'z' || k === 'я')) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && (k === 'y' || k === 'н')) { e.preventDefault(); redo(); return; }
  if (mod && (k === 's' || k === 'ы')) { e.preventDefault(); saveProject(); hint('💾 Проект сохранён в браузере'); return; }
  if (mod) return;
  if (e.code === 'Space') { if (!spaceDown) { spaceDown = true; stage.classList.add('pan'); } e.preventDefault(); return; }
  if (KEYS[k]) { setTool(KEYS[k]); return; }
  if (k === '[' || k === 'х') { if (SIZES[tool] != null) { SIZES[tool] = Math.max(1, Math.round(SIZES[tool] / 1.2)); setTool(tool); } return; }
  if (k === ']' || k === 'ъ') { if (SIZES[tool] != null) { SIZES[tool] = Math.min(300, Math.round(SIZES[tool] * 1.2 + 1)); setTool(tool); } return; }
  if (k === 'x' || k === 'ч') { setColor(prevColor); return; }
  if (k === '0') { fit(); return; }
  if (k === '+' || k === '=') { ACTS.zoomin(); return; }
  if (k === '-') { ACTS.zoomout(); return; }
  if (tool === 'move' && e.key.startsWith('Arrow')) {
    e.preventDefault(); const L = cur(); if (L.locked) return; const st = e.shiftKey ? 10 : 1;
    const dx = e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0, dy = e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0;
    pushUndo(L); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(L.c, 0, 0); L.ctx.clearRect(0, 0, W, H); L.ctx.drawImage(c, dx, dy); after(L);
  }
});
document.addEventListener('keyup', e => { if (e.code === 'Space') { spaceDown = false; stage.classList.toggle('pan', tool === 'hand'); } });

/* ---------- подсказка ---------- */
let hintT;
function hint(m){ const h = $('#hint'); h.textContent = m; h.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => h.classList.remove('on'), 1800); }

/* ---------- старт ---------- */
new ResizeObserver(() => { resize(); }).observe(stage);
resize();
const hadProject = loadProject();
if (!hadProject) newDoc(1080, 1080, '#ffffff');
setTool('pen'); setColor('#16140F'); renderPal(); newBrief();
/* раскраска из читалки: studio.html#paint=<url картинки с GitHub/Gutenberg> */
const paintUrl = new URLSearchParams(location.hash.slice(1)).get('paint');
if (paintUrl && /^https:\/\/raw\.githubusercontent\.com\//.test(paintUrl) && (!hadProject || confirm('Открыть раскраску? Текущий рисунок в Студии будет заменён — если он нужен, сначала сохрани его в PNG.'))) {
  history.replaceState(null, '', location.pathname);
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    const s = Math.min(1, 1600 / Math.max(img.width, img.height)), w = Math.round(img.width * s), h = Math.round(img.height * s);
    newDoc(w, h, '#ffffff');
    layers[1].name = 'Краска';
    const L = mkLayer('Контур'); L.blend = 'multiply'; L.locked = true; L.ctx.drawImage(img, 0, 0, w, h);
    layers.push(L); active = 1; layers.forEach(updThumb); renderLayers(); dirty(); saveSoon();
    setTool('pen'); setTimeout(() => hint('🎨 Раскраска готова! Рисуй на слое «Краска» — контур лежит сверху и не мешает'), 300);
  };
  img.onerror = () => hint('Не удалось загрузить картинку — проверь интернет');
  img.src = paintUrl;
} else
setTimeout(() => hint('Добро пожаловать в Студию! B — кисть, пробел — рука, колесо — масштаб'), 400);
addEventListener('beforeunload', saveProject);
})();
