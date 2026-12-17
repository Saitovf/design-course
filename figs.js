/* =========================================================
   Иллюстрации курса — рисованные SVG (без внешних картинок)
   FIGS.<name>() → строка <svg>
   ========================================================= */
window.FIGS = (() => {
const K='#16140F',R='#E8432E',Y='#FFC21A',B='#2350E0',G='#14A06B',P='#FF77B0',V='#7A5CFF',O='#FF8A1F',T='#00A3B4',M='#5E5A52',S='#E9E1D2',W='#FFFDF8',BG='#F6F1E7',LG='#CFC8BA';
const svg = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Manrope, sans-serif" role="img">${DEFS}${b}</svg>`;
const DEFS = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${K}"/></marker><pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.2" fill="${K}"/></pattern></defs>`;
const tx = (x, y, s, t, o = {}) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${o.w || 700}" fill="${o.c || K}" text-anchor="${o.a || 'middle'}"${o.f ? ` font-family="${o.f}"` : ''}${o.st ? ` font-style="${o.st}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${t}</text>`;
const rc = (x, y, w, h, f, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 0}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 3}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.tr ? ` transform="${o.tr}"` : ''}/>`;
const ci = (x, y, r, f, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 3}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}/>`;
const ln = (x1, y1, x2, y2, c = K, w = 3, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const ar = (x1, y1, x2, y2, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#ah)"/>`;
const pg = (pts, f, o = {}) => `<polygon points="${pts}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 3}" stroke-linejoin="round"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const pa = (d, f, o = {}) => `<path d="${d}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 3}" stroke-linecap="round" stroke-linejoin="round"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const bars = (x, y, w, n, gap = 12, h = 6, c = LG) => Array.from({ length:n }, (_, i) => rc(x, y + i * gap, i === n - 1 ? w * .55 : w * (.82 + ((i * 37) % 17) / 100), h, c, { r:3 })).join('');
const pill = (x, y, w, h, f, t, tc = '#fff', fs = 14) => rc(x, y, w, h, f, { r:h / 2, s:K, sw:2.5 }) + tx(x + w / 2, y + h / 2 + fs * .36, fs, t, { c:tc, w:800 });
const onC = c => [Y, P, O, S, W, BG, LG].includes(c) ? K : '#fff';

return {
/* ---------- НЕДЕЛЯ 1 ---------- */
designMap(){
  const it = [['Графический',R],['UX/UI',B],['Продуктовый',V],['Промышленный',Y],['Среда',G],['Моушн',P],['Шрифтовой',O],['Сервисный',T]];
  const cx = 350, cy = 175; let b = rc(0, 0, 700, 350, BG), n = '';
  it.forEach(([t, c], i) => {
    const a = i / it.length * Math.PI * 2 - Math.PI / 2, x = cx + 255 * Math.cos(a), y = cy + 128 * Math.sin(a);
    b += ln(cx, cy, x, y, K, 2, { d:'5 6' });
    n += ci(x, y, 46, c, { s:K }) + tx(x, y + 5, 12, t, { c:onC(c), w:800 });
  });
  return svg(700, 350, b + n + ci(cx, cy, 64, K) + tx(cx, cy + 7, 18, 'ДИЗАЙН', { c:Y, w:800, f:'Unbounded, sans-serif' }));
},
triangle(){
  let b = rc(0, 0, 600, 330, BG) + pg('300,58 112,268 488,268', 'none', { s:K, sw:3 }).replace('/>', ' stroke-dasharray="9 7"/>');
  b += ci(300, 198, 60, Y, { s:K }) + tx(300, 195, 15, 'РЕШЕНИЕ', { w:800 }) + tx(300, 214, 11, 'на пересечении', { w:600, c:M });
  [[300, 58, 'Цель', R], [112, 268, 'Аудитория', B], [488, 268, 'Ограничения', G]].forEach(([x, y, t, c]) => b += pill(x - 72, y - 24, 144, 48, c, t, '#fff', 16));
  b += tx(300, 318, 13, 'Вокруг — контекст: где, когда и как это увидят', { c:M, w:700 });
  return svg(600, 330, b);
},
remotes(){
  let b = rc(0, 0, 640, 330, BG) + rc(90, 24, 150, 266, '#2C2B28', { r:30, s:K });
  const cols = [R, Y, B, G, '#8A857C', '#5F5B55'];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) b += rc(106 + c * 21, 46 + r * 28, 16, 16, cols[(r * 6 + c * 5) % 6], { r:4 });
  b += rc(400, 24, 150, 266, W, { r:30, s:K }) + ci(475, 108, 48, S, { s:K }) + ci(475, 108, 20, R, { s:K });
  b += ci(440, 210, 18, W, { s:K }) + tx(440, 216, 18, '−', { w:800 }) + ci(510, 210, 18, W, { s:K }) + tx(510, 216, 18, '+', { w:800 }) + rc(445, 248, 60, 18, K, { r:9 });
  b += tx(165, 318, 15, '48 кнопок', { w:800 }) + tx(475, 318, 15, '5 кнопок', { w:800 }) + tx(320, 172, 56, '≠', { c:R, w:800 });
  return svg(640, 330, b);
},
doors(){
  const door = (x, pull) => {
    let s = rc(x, 26, 170, 232, '#C99A6B', { s:K, r:4 }) + rc(x + 14, 40, 142, 92, '#D8AE80', { s:K, sw:2, r:3 }) + rc(x + 14, 146, 142, 98, '#D8AE80', { s:K, sw:2, r:3 });
    s += pull ? rc(x + 130, 104, 14, 76, '#A9A49C', { s:K, sw:2.5, r:7 }) : rc(x + 116, 118, 44, 54, '#BDB8B0', { s:K, sw:2.5, r:4 });
    return s;
  };
  let b = rc(0, 0, 640, 310, BG) + door(70, true) + door(400, false);
  b += ar(250, 142, 290, 142) + tx(275, 128, 12, 'на себя', { c:M });
  b += ar(380, 142, 340, 142) + tx(358, 128, 12, 'от себя', { c:M });
  b += tx(155, 288, 15, 'Скоба просит «возьми и тяни»', { w:800 }) + tx(485, 288, 15, 'Пластина просит «толкай»', { w:800 });
  return svg(640, 310, b);
},
stages(){
  let b = rc(0, 0, 640, 350, BG);
  const box = (x, y, t, c) => rc(x, y, 140, 44, c, { r:22, s:K }) + tx(x + 70, y + 28, 14.5, t, { c:'#fff', w:800 });
  b += rc(250, 146, 140, 60, K, { r:30 }) + tx(320, 183, 18, 'МИР', { c:Y, w:800 });
  b += box(250, 18, 'Цель', R);
  b += box(60, 86, 'План', B) + box(60, 166, 'Уточнение', B) + box(60, 246, 'Действие', B);
  b += box(440, 246, 'Восприятие', G) + box(440, 166, 'Интерпретация', G) + box(440, 86, 'Сравнение', G);
  b += ar(250, 46, 166, 84) + ar(130, 130, 130, 162) + ar(130, 210, 130, 242) + ar(200, 268, 262, 200);
  b += ar(378, 200, 448, 244) + ar(510, 246, 510, 214) + ar(510, 166, 510, 134) + ar(470, 86, 392, 46);
  b += tx(130, 322, 13, 'Пропасть исполнения:', { c:B }) + tx(130, 340, 12, '«как это сделать?»', { c:M, w:600 });
  b += tx(510, 322, 13, 'Пропасть оценки:', { c:G }) + tx(510, 340, 12, '«что произошло?»', { c:M, w:600 });
  return svg(640, 350, b);
},
mapping(){
  const stove = (x, good) => {
    let s = rc(x, 24, 250, 160, W, { s:K, r:12 });
    [[x + 75, 66], [x + 175, 66], [x + 75, 138], [x + 175, 138]].forEach(([bx, by], i) => s += ci(bx, by, i === 1 ? 30 : 24, 'none', { s:K, sw:4 }) + ci(bx, by, 8, i === 1 ? R : K));
    s += rc(x, 190, 250, 78, S, { s:K, r:12 });
    const knobs = good ? [[x + 105, 210], [x + 145, 210], [x + 105, 246], [x + 145, 246]] : [[x + 50, 229], [x + 100, 229], [x + 150, 229], [x + 200, 229]];
    knobs.forEach(([kx, ky], i) => s += ci(kx, ky, 13, i === 1 ? R : W, { s:K }));
    return s;
  };
  let b = rc(0, 0, 640, 320, BG) + stove(40, false) + stove(350, true);
  b += tx(165, 298, 14, 'Какая ручка — правая задняя?', { w:800 }) + tx(475, 298, 14, 'Ручки повторяют конфорки', { w:800 });
  b += tx(165, 315, 12, 'приходится гадать или читать подписи', { c:R, w:700 }) + tx(475, 315, 12, 'естественное соответствие', { c:G, w:700 });
  return svg(640, 320, b);
},
figureGround(){
  const right = [[300,24],[398,24],[364,44],[350,66],[370,92],[348,108],[354,126],[340,138],[350,152],[332,176],[320,196],[318,232],[352,262],[364,286],[300,286]];
  const left = right.slice().reverse().map(([x, y]) => [600 - x, y]);
  const d = 'M' + [...right, ...left].map(p => p.join(' ')).join(' L') + 'Z';
  let b = rc(0, 0, 640, 310, BG) + rc(160, 24, 280, 262, K, { r:6 }) + pa(d, W);
  b += rc(470, 60, 150, 190, K, { r:6 }) + pg('495,140 560,140 560,112 600,155 560,198 560,170 495,170', BG);
  b += tx(300, 304, 13, 'Ваза Рубина (1915): ваза или два профиля?', { w:800 }) + tx(545, 280, 13, 'Стрелка из пустоты', { w:800 });
  return svg(640, 310, b);
},
weight(){
  let b = rc(0, 0, 720, 260, BG);
  const cols = ['Размер', 'Цвет', 'Контраст', 'Изоляция', 'Сложность'];
  cols.forEach((t, i) => {
    const cx = 72 + i * 144;
    b += rc(cx - 64, 20, 128, 170, W, { r:14, s:K, sw:2 });
    if (i === 0) b += ci(cx - 30, 105, 13, M) + ci(cx + 24, 105, 32, M);
    if (i === 1) b += ci(cx - 30, 105, 22, '#BDB7AC') + ci(cx + 26, 105, 22, R);
    if (i === 2) b += rc(cx - 52, 84, 42, 42, '#E2DCD0') + rc(cx + 8, 84, 42, 42, K);
    if (i === 3) { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) b += ci(cx - 44 + c * 14, 92 + r * 14, 5, M); b += ci(cx + 30, 106, 5, M); }
    if (i === 4) b += ci(cx - 30, 105, 20, M) + pg(`${cx+26},77 ${cx+33},96 ${cx+52},96 ${cx+37},108 ${cx+43},128 ${cx+26},116 ${cx+9},128 ${cx+15},108 ${cx},96 ${cx+19},96`, M);
    b += tx(cx + 26, 170, 11, 'тяжелее', { c:R, w:800 }) + tx(cx, 222, 15, t, { w:800 });
  });
  return svg(720, 240, b);
},
scanPatterns(){
  let b = rc(0, 0, 640, 320, BG);
  b += rc(40, 20, 260, 250, W, { s:K, r:10 }) + rc(60, 40, 160, 14, K, { r:4 });
  for (let i = 0; i < 9; i++) b += rc(60, 70 + i * 20, 220 - (i % 3) * 30, 7, LG, { r:3 });
  b += rc(56, 34, 230, 26, R, { op:.28, r:6 }) + rc(56, 84, 150, 22, R, { op:.28, r:6 }) + rc(56, 34, 40, 220, R, { op:.28, r:6 });
  b += rc(340, 20, 260, 250, W, { s:K, r:10 }) + rc(360, 38, 60, 14, K, { r:4 }) + rc(520, 40, 60, 10, LG, { r:4 });
  b += rc(470, 76, 110, 100, S, { r:8 }) + bars(360, 84, 90, 3, 16, 8, LG) + rc(360, 210, 90, 28, B, { r:14 }) + rc(500, 214, 80, 20, LG, { r:10 });
  b += `<polyline points="372,46 560,46 380,196 556,222" fill="none" stroke="${B}" stroke-width="5" stroke-linejoin="round" opacity=".8" marker-end="url(#ah)"/>`;
  b += tx(170, 296, 14, 'F-паттерн: статьи, выдача поиска', { w:800 }) + tx(470, 296, 14, 'Z-паттерн: промо, простые экраны', { w:800 });
  return svg(640, 310, b);
},
moodboard(){
  let b = rc(0, 0, 640, 350, BG);
  b += `<defs><linearGradient id="mbw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB36B"/><stop offset="1" stop-color="#E8432E"/></linearGradient><linearGradient id="mbc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD7EA"/><stop offset="1" stop-color="#7A9CC6"/></linearGradient></defs>`;
  b += rc(20, 20, 180, 150, 'url(#mbw)', { r:10, s:K, sw:2 }) + ci(110, 120, 34, Y) + rc(20, 140, 180, 30, '#8E3B2F', { r:0 });
  ['#8E3B2F', '#C8553D', '#F2A65A', '#F6E7CB', '#2C2B28'].forEach((c, i) => b += rc(210 + i * 50, 20, 50, 70, c, { s:K, sw:2 }));
  b += rc(470, 20, 150, 150, K, { r:10 }) + tx(545, 118, 64, 'Аа', { c:Y, w:800, f:'Unbounded, sans-serif' });
  b += rc(210, 100, 250, 70, 'url(#dots)', { r:10, s:K, sw:2, op:.9 });
  b += rc(20, 180, 140, 150, W, { r:10, s:K, sw:2 }) + ci(70, 240, 34, R) + rc(82, 252, 54, 54, B, { op:.85 }) + ci(116, 220, 12, Y);
  b += rc(170, 180, 200, 150, 'url(#mbc)', { r:10, s:K, sw:2 }) + pg('170,330 240,240 290,300 320,265 370,330', '#3E4C8A');
  b += rc(380, 180, 240, 150, W, { r:10, s:K, sw:2 }) + tx(400, 214, 13, 'КЛЮЧЕВЫЕ СЛОВА', { a:'start', c:M, w:800 }) + tx(400, 248, 22, 'тепло · ремесло', { a:'start', w:800 }) + tx(400, 280, 22, 'утро · зерно', { a:'start', w:800 }) + bars(400, 300, 190, 2, 12, 5);
  [['Фото', 30, 32], ['Палитра', 216, 32], ['Шрифт', 478, 32], ['Фактура', 216, 112], ['Форма', 30, 192], ['Фото', 180, 192]].forEach(([t, x, y]) => b += rc(x, y - 2, t.length * 8 + 18, 20, W, { r:10, s:K, sw:1.5 }) + tx(x + (t.length * 8 + 18) / 2, y + 12, 11, t, { w:800 }));
  return svg(640, 350, b);
},
analysis(){
  let b = rc(0, 0, 640, 360, BG) + rc(60, 20, 240, 320, W, { s:K, r:6 });
  b += ci(220, 110, 62, R) + rc(80, 40, 140, 16, K) + rc(80, 62, 100, 16, K) + rc(80, 230, 200, 10, LG, { r:4 }) + rc(80, 248, 170, 10, LG, { r:4 }) + rc(80, 266, 190, 10, LG, { r:4 }) + rc(80, 300, 80, 20, Y, { s:K, sw:2, r:10 });
  for (let i = 0; i < 4; i++) b += ln(80 + i * 66, 20, 80 + i * 66, 340, B, 1, { d:'4 4', op:.6 });
  const call = [[1, 150, 48, 'Заголовок — первая точка входа'], [2, 250, 140, 'Круг-акцент уравновешивает текст'], [3, 180, 254, 'Текст по левой линии сетки'], [4, 120, 310, 'Кнопка-повтор жёлтого цвета']];
  call.forEach(([n, x, y, t], i) => { const ty = 60 + i * 74; b += ln(x, y, 360, ty, K, 2) + ci(x, y, 6, K) + ci(380, ty, 18, Y, { s:K, sw:2.5 }) + tx(380, ty + 6, 15, n, { w:800 }) + tx(408, ty + 5, 14, t, { a:'start', w:700 }); });
  return svg(640, 360, b);
},

/* ---------- НЕДЕЛЯ 2 ---------- */
pointLinePlane(){
  let b = rc(0, 0, 720, 260, BG);
  ['Точка', 'Линия', 'Плоскость'].forEach((t, i) => b += rc(20 + i * 230, 20, 220, 190, W, { s:K, r:12, sw:2 }) + tx(130 + i * 230, 240, 16, t, { w:800 }));
  b += ci(160, 80, 16, R) + ci(70, 160, 5, K) + ci(84, 168, 5, K) + ci(76, 180, 5, K) + ci(92, 150, 5, K);
  b += ln(270, 60, 420, 60, K, 3) + ln(270, 90, 420, 90, K, 10) + ln(270, 120, 420, 120, K, 3, { d:'2 8' }) + pa('M270 170 Q 305 130 340 170 T 420 170', 'none', { s:B, sw:4 }) + ln(440, 190, 400, 40, R, 5);
  b += `<g style="isolation:isolate"><rect x="490" y="50" width="90" height="90" fill="${B}" style="mix-blend-mode:multiply"/><circle cx="600" cy="120" r="50" fill="${Y}" style="mix-blend-mode:multiply"/><polygon points="540,190 590,110 640,190" fill="${R}" style="mix-blend-mode:multiply"/></g>`;
  return svg(720, 255, b);
},
balance(){
  let b = rc(0, 0, 660, 290, BG);
  const sea = (x, l, r) => pg(`${x},230 ${x - 22},266 ${x + 22},266`, K) + rc(x - 140, 222, 280, 8, K, { r:4 }) + l + r;
  b += sea(170, rc(52, 162, 60, 60, R, { s:K }), rc(228, 162, 60, 60, R, { s:K }));
  b += sea(490, rc(392, 142, 80, 80, B, { s:K }), rc(592, 192, 30, 30, Y, { s:K }));
  b += tx(170, 40, 16, 'Симметричный', { w:800 }) + tx(170, 62, 12, 'покой, порядок, официальность', { c:M, w:600 });
  b += tx(490, 40, 16, 'Асимметричный', { w:800 }) + tx(490, 62, 12, 'движение, энергия, современность', { c:M, w:600 });
  return svg(660, 290, b);
},
thirds(){
  let b = `<defs><linearGradient id="thsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FC3E6"/><stop offset="1" stop-color="#FCE3C4"/></linearGradient></defs>`;
  b += rc(0, 0, 600, 340, BG) + rc(40, 20, 520, 300, 'url(#thsky)', { r:8 }) + rc(40, 220, 520, 100, '#7DB37A') + ci(387, 120, 30, Y, { s:O, sw:3 });
  b += rc(203, 168, 10, 52, '#6B4A2B') + ci(208, 158, 30, G);
  [213, 387].forEach(x => b += ln(x, 20, x, 320, R, 2, { d:'7 6' }));
  [120, 220].forEach(y => b += ln(40, y, 560, y, R, 2, { d:'7 6' }));
  [[213, 120], [387, 120], [213, 220], [387, 220]].forEach(([x, y]) => b += ci(x, y, 6, R));
  b += rc(40, 20, 520, 300, 'none', { r:8, s:K });
  b += tx(300, 336, 13, 'Горизонт на нижней трети, солнце и дерево на пересечениях', { w:800 });
  return svg(600, 345, b);
},
golden(){
  let x = 112, y = 32, w = 377, h = 233, b = rc(0, 0, 600, 300, BG), sq = '', d = `M ${x} ${y + h}`;
  const fills = ['#FDE7A6', '#FFD2C6', '#CFE0FF', '#CDEEDD', '#E7DDFF', '#FFE0CC', '#D3F1F4', '#FDE7A6'];
  for (let i = 0; i < 8; i++) {
    const dir = i % 4; let s, sx, sy, ex, ey;
    if (dir === 0) { s = h; sx = x; sy = y; ex = x + s; ey = y; x += s; w -= s; }
    else if (dir === 1) { s = w; sx = x; sy = y; ex = x + s; ey = y + s; y += s; h -= s; }
    else if (dir === 2) { s = h; sx = x + w - s; sy = y; ex = sx; ey = y + s; w -= s; }
    else { s = w; sx = x; sy = y + h - s; ex = x; ey = sy; h -= s; }
    sq += rc(sx, sy, s, s, fills[i], { s:K, sw:2 });
    d += ` A ${s} ${s} 0 0 1 ${ex} ${ey}`;
  }
  b += sq + pa(d, 'none', { s:R, sw:4 }) + tx(300, 292, 14, 'Золотой прямоугольник 1 : 1,618 и спираль', { w:800 });
  return svg(600, 300, b);
},
focal(){
  let b = rc(0, 0, 660, 260, BG) + rc(20, 20, 300, 200, W, { s:K, r:12, sw:2 }) + rc(340, 20, 300, 200, W, { s:K, r:12, sw:2 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) b += ci(58 + c * 38, 58 + r * 40, 12, r === 2 && c === 4 ? R : '#B8B2A6');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const big = r === 1 && c === 2; b += rc(372 + c * 38 - (big ? 10 : 0), 46 + r * 40 - (big ? 10 : 0), big ? 44 : 24, big ? 44 : 24, big ? K : '#B8B2A6', { r:4 }); }
  b += tx(170, 248, 14, 'Акцент цветом', { w:800 }) + tx(490, 248, 14, 'Акцент размером', { w:800 });
  return svg(660, 260, b);
},
whitespace(){
  let b = rc(0, 0, 660, 270, BG);
  b += rc(20, 20, 290, 190, W, { s:K, r:8 }) + rc(26, 26, 200, 14, K) + rc(26, 44, 150, 10, M);
  for (let i = 0; i < 9; i++) b += rc(26, 60 + i * 13, 278, 7, LG);
  b += rc(26, 182, 278, 22, B);
  b += rc(350, 20, 290, 190, W, { s:K, r:8 }) + rc(380, 50, 150, 16, K, { r:3 }) + rc(380, 76, 100, 10, M, { r:3 }) + bars(380, 104, 220, 3, 15, 7) + rc(380, 162, 110, 28, B, { r:14 });
  b += tx(165, 245, 15, 'Тесно: всё кричит одновременно', { w:800, c:R }) + tx(495, 245, 15, 'Воздух: спокойно и дорого', { w:800, c:G });
  return svg(660, 260, b);
},
rhythm(){
  let b = rc(0, 0, 680, 290, BG);
  const row = (y, t) => tx(20, y + 8, 14, t, { a:'start', w:800 });
  b += row(56, 'Регулярный');
  for (let i = 0; i < 8; i++) b += rc(190 + i * 58, 32, 40, 40, B, { r:6 });
  b += row(146, 'Чередующийся');
  for (let i = 0; i < 8; i++) b += i % 2 ? ci(210 + i * 58, 142, 20, R) : rc(190 + i * 58, 122, 40, 40, K, { r:6 });
  b += row(236, 'Нарастающий');
  for (let i = 0; i < 7; i++) { const s = 12 + i * 8; b += ci(205 + i * 66 - 0, 232, s / 2 + 4, G); }
  b += ln(180, 100, 660, 100, LG, 2, { d:'4 6' }) + ln(180, 190, 660, 190, LG, 2, { d:'4 6' });
  return svg(680, 280, b);
},
logoTypes(){
  let b = rc(0, 0, 720, 250, BG);
  const tile = (i, inner, t) => { const x = 16 + i * 140; b += rc(x, 20, 128, 150, W, { s:K, r:14, sw:2 }) + inner(x + 64, 95) + tx(x + 64, 200, 13, t, { w:800 }); };
  const bean = (cx, cy, s = 1) => `<g transform="translate(${cx},${cy}) scale(${s}) rotate(-25)"><ellipse cx="0" cy="0" rx="22" ry="30" fill="#6B3E26"/><path d="M0 -28 C -10 -10, 10 10, 0 28" fill="none" stroke="${BG}" stroke-width="4" stroke-linecap="round"/></g>`;
  tile(0, (x, y) => tx(x, y + 8, 22, 'зерно', { w:800, f:'Unbounded, sans-serif' }), 'Надпись');
  tile(1, (x, y) => rc(x - 34, y - 34, 68, 68, K, { r:14 }) + tx(x, y + 12, 32, 'ЗК', { c:Y, w:800, f:'Unbounded, sans-serif' }), 'Монограмма');
  tile(2, (x, y) => bean(x, y, 1.3), 'Знак');
  tile(3, (x, y) => bean(x, y - 18, .9) + tx(x, y + 38, 18, 'зерно', { w:800, f:'Unbounded, sans-serif' }), 'Комбинированный');
  tile(4, (x, y) => ci(x, y, 48, 'none', { s:K, sw:3 }) + ci(x, y, 40, 'none', { s:K, sw:1.5 }) + tx(x, y + 2, 15, 'ЗЕРНО', { w:800, f:'Unbounded, sans-serif' }) + tx(x, y + 20, 9, 'КОФЕЙНЯ · 2026', { c:M, w:800 }), 'Эмблема');
  return svg(720, 220, b);
},
pictos(){
  let b = rc(0, 0, 660, 230, BG);
  const icons = [
    ['Человек', '<circle cx="12" cy="4.5" r="2.4"/><path d="M12 8v7M12 10l-4 3M12 10l4 3M12 15l-3 6M12 15l3 6"/>'],
    ['Кофе', '<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3v3M11 3v3M14 3v3"/>'],
    ['Выход', '<path d="M4 4h9v16H4z"/><path d="M10 12h10M17 9l3 3-3 3"/>'],
    ['Wi-Fi', '<path d="M3 9a13 13 0 0 1 18 0"/><path d="M6 12.5a8.5 8.5 0 0 1 12 0"/><path d="M9 16a4 4 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>'],
  ];
  icons.forEach(([t, p], i) => {
    const x = 30 + i * 160, y = 20;
    let grid = ''; for (let k = 0; k <= 24; k += 2) grid += `<line x1="${k}" y1="0" x2="${k}" y2="24" stroke="#D8D1C3" stroke-width=".12"/><line x1="0" y1="${k}" x2="24" y2="${k}" stroke="#D8D1C3" stroke-width=".12"/>`;
    b += rc(x - 6, y - 6, 132, 132, W, { s:K, r:12, sw:2 }) + `<g transform="translate(${x},${y}) scale(5)">${grid}<g fill="none" stroke="${K}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</g></g>` + tx(x + 60, y + 160, 14, t, { w:800 });
  });
  return svg(660, 200, b);
},
posterSteps(){
  let b = rc(0, 0, 720, 270, BG);
  const xs = [20, 196, 372, 548];
  xs.forEach((x, i) => { b += rc(x, 20, 152, 200, W, { s:K, r:8, sw:2 }); if (i < 3) b += ar(x + 156, 120, x + 172, 120, 2.5); });
  b += pa('M40 60 q20 -14 40 0 t40 0 M40 90 h100 M50 120 c20 30 60 -20 80 20 M40 170 h60', 'none', { s:'#8A857C', sw:2.5 }) + ci(120, 160, 22, 'none', { s:'#8A857C', sw:2.5 });
  for (let i = 0; i < 4; i++) b += rc(208 + i * 34, 32, 26, 176, R, { op:.13 });
  b += ln(196, 60, 348, 60, B, 1, { d:'3 4' }) + ln(196, 130, 348, 130, B, 1, { d:'3 4' });
  b += rc(384, 36, 90, 30, '#9C968B') + rc(384, 72, 60, 12, '#BDB7AC') + ci(480, 120, 34, '#BDB7AC') + bars(384, 170, 120, 3, 12, 6, '#BDB7AC');
  b += rc(548, 20, 152, 200, Y, { s:K, r:8, sw:2 }) + ci(650, 100, 40, R) + rc(560, 34, 100, 22, K) + rc(560, 62, 70, 22, K) + rc(560, 180, 128, 10, K) + rc(560, 196, 90, 8, K);
  ['1. Эскизы', '2. Сетка', '3. Вёрстка', '4. Цвет и финал'].forEach((t, i) => b += tx(xs[i] + 76, 250, 14, t, { w:800 }));
  return svg(720, 265, b);
},

/* ---------- НЕДЕЛЯ 3 ---------- */
rgbcmyk(){
  let b = rc(0, 0, 640, 300, BG) + rc(20, 20, 290, 240, '#000', { r:14 }) + rc(330, 20, 290, 240, '#fff', { r:14, s:K, sw:2 });
  b += `<g style="isolation:isolate"><circle cx="135" cy="115" r="62" fill="#FF0000" style="mix-blend-mode:screen"/><circle cx="195" cy="115" r="62" fill="#00FF00" style="mix-blend-mode:screen"/><circle cx="165" cy="168" r="62" fill="#0000FF" style="mix-blend-mode:screen"/></g>`;
  b += `<g style="isolation:isolate"><circle cx="445" cy="115" r="62" fill="#00FFFF" style="mix-blend-mode:multiply"/><circle cx="505" cy="115" r="62" fill="#FF00FF" style="mix-blend-mode:multiply"/><circle cx="475" cy="168" r="62" fill="#FFFF00" style="mix-blend-mode:multiply"/></g>`;
  b += tx(165, 288, 14, 'RGB: свет складывается → белый', { w:800 }) + tx(475, 288, 14, 'CMY(K): краска вычитает → тёмный', { w:800 });
  return svg(640, 300, b);
},
hsl(){
  let b = `<defs><linearGradient id="gH"><stop offset="0" stop-color="hsl(0 85% 55%)"/><stop offset=".17" stop-color="hsl(60 85% 55%)"/><stop offset=".33" stop-color="hsl(120 85% 45%)"/><stop offset=".5" stop-color="hsl(180 85% 45%)"/><stop offset=".67" stop-color="hsl(240 85% 60%)"/><stop offset=".83" stop-color="hsl(300 85% 55%)"/><stop offset="1" stop-color="hsl(360 85% 55%)"/></linearGradient><linearGradient id="gS"><stop offset="0" stop-color="hsl(8 0% 52%)"/><stop offset="1" stop-color="hsl(8 90% 52%)"/></linearGradient><linearGradient id="gL"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="hsl(8 85% 52%)"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`;
  b += rc(0, 0, 660, 260, BG);
  [['gH', 'Тон · Hue', '0° … 360°: положение на круге'], ['gS', 'Насыщенность · Saturation', '0% серый … 100% чистый'], ['gL', 'Светлота · Lightness', '0% чёрный … 100% белый']].forEach(([g, t, d], i) => {
    const y = 26 + i * 76; b += tx(20, y + 12, 15, t, { a:'start', w:800 }) + tx(640, y + 12, 12, d, { a:'end', c:M, w:700 }) + rc(20, y + 24, 620, 30, `url(#${g})`, { r:15, s:K, sw:2.5 });
  });
  return svg(660, 250, b);
},
harmonies(){
  const base = 12; let b = rc(0, 0, 720, 210, BG);
  const wheel = (cx, cy, r, marks) => {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const a1 = (i * 30 - 15 - 90) * Math.PI / 180, a2 = (i * 30 + 15 - 90) * Math.PI / 180;
      s += pa(`M${cx} ${cy} L${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(a2)} ${cy + r * Math.sin(a2)}Z`, `hsl(${i * 30} 80% 55%)`);
    }
    s += ci(cx, cy, r * .42, BG) + ci(cx, cy, r, 'none', { s:K, sw:2 });
    marks.forEach((m, k) => { const a = ((base + m) - 90) * Math.PI / 180; s += ci(cx + r * .72 * Math.cos(a), cy + r * .72 * Math.sin(a), k ? 6 : 8, k ? '#fff' : K, { s:k ? K : '#fff', sw:2.5 }); });
    return s;
  };
  [['Комплементарная', [0, 180]], ['Аналоговая', [0, -30, 30]], ['Триада', [0, 120, 240]], ['Расщеплённая', [0, 150, 210]], ['Тетрада', [0, 90, 180, 270]], ['Монохромная', [0]]].forEach(([t, m], i) => {
    const cx = 62 + i * 119; b += wheel(cx, 86, 50, m) + tx(cx, 170, 12.5, t, { w:800 });
  });
  return svg(720, 190, b);
},
sevenContrasts(){
  let b = rc(0, 0, 720, 250, BG);
  const tiles = [
    ['Тон', x => rc(x, 20, 32, 120, R) + rc(x + 32, 20, 32, 120, Y) + rc(x + 64, 20, 32, 120, B)],
    ['Светлота', x => rc(x, 20, 96, 120, K) + rc(x + 28, 52, 40, 56, '#fff')],
    ['Холод-тепло', x => rc(x, 20, 48, 120, '#2D6CDF') + rc(x + 48, 20, 48, 120, '#FF8A1F')],
    ['Дополнительный', x => rc(x, 20, 48, 120, '#D9342B') + rc(x + 48, 20, 48, 120, '#2E9E5B')],
    ['Симультанный', x => rc(x, 20, 96, 120, '#1F9C66') + rc(x + 28, 58, 40, 44, '#8C8C8C')],
    ['Насыщенность', x => rc(x, 20, 48, 120, '#E8432E') + rc(x + 48, 20, 48, 120, '#A8746C')],
    ['Площадь', x => rc(x, 20, 96, 120, '#6B3FA0') + rc(x + 34, 66, 28, 28, '#FFD21A')],
  ];
  tiles.forEach(([t, f], i) => { const x = 12 + i * 101; b += f(x) + rc(x, 20, 96, 120, 'none', { s:K, sw:2.5 }) + tx(x + 48, 166, 12, t, { w:800 }); });
  b += tx(360, 210, 13, 'Семь контрастов Иоханнеса Иттена — карта всех способов «столкнуть» цвета', { c:M, w:700 });
  return svg(720, 225, b);
},
temperature(){
  let b = rc(0, 0, 660, 250, BG);
  const warm = ['#8E3B2F', '#C8553D', '#E8432E', '#FF8A1F', '#FFC21A', '#F6D58E'], cool = ['#1E2A5A', '#2350E0', '#7A9CC6', '#00A3B4', '#14A06B', '#BFE3DA'];
  warm.forEach((c, i) => b += rc(20 + i * 70, 40, 62, 62, c, { s:K, sw:2, r:10 }));
  cool.forEach((c, i) => b += rc(20 + i * 70, 150, 62, 62, c, { s:K, sw:2, r:10 }));
  b += tx(20, 28, 15, 'Тёплые', { a:'start', w:800, c:R }) + tx(20, 138, 15, 'Холодные', { a:'start', w:800, c:B });
  b += tx(450, 64, 13, 'энергия, аппетит, близость', { a:'start', w:700 }) + tx(450, 84, 13, 'кажутся ближе к зрителю', { a:'start', c:M, w:600 });
  b += tx(450, 174, 13, 'спокойствие, доверие, техника', { a:'start', w:700 }) + tx(450, 194, 13, 'кажутся дальше, «отступают»', { a:'start', c:M, w:600 });
  return svg(660, 230, b);
},
ratio603010(){
  let b = rc(0, 0, 660, 270, BG) + rc(20, 20, 360, 230, '#F2ECE1', { s:K, r:14 });
  b += rc(44, 44, 200, 14, K, { r:4 }) + rc(44, 66, 140, 10, M, { r:4 }) + rc(44, 100, 312, 120, '#1E3A8A', { r:12 }) + bars(66, 124, 160, 3, 16, 7, '#9BB0E0') + rc(66, 180, 110, 28, '#FF8A1F', { r:14 });
  b += tx(520, 46, 15, 'Как распределить цвет', { w:800 });
  [['60%', 'основной фон', '#F2ECE1', 166], ['30%', 'вторичный: блоки', '#1E3A8A', 83], ['10%', 'акцент: кнопки', '#FF8A1F', 28]].forEach(([p, t, c, w], i) => {
    const y = 76 + i * 56; b += rc(410, y, w, 36, c, { s:K, sw:2, r:6 }) + tx(410 + w + 10, y + 16, 15, p, { a:'start', w:800 }) + tx(410 + w + 10, y + 32, 12, t, { a:'start', c:M, w:700 });
  });
  return svg(660, 270, b);
},
anatomy(){
  let b = rc(0, 0, 660, 240, '#fff');
  [[66, R], [96, B], [190, G]].forEach(([y, c]) => b += ln(20, y, 640, y, c, 2, { d:'6 6' }));
  b += ln(20, 160, 640, 160, K, 2);
  b += tx(180, 160, 130, 'Шрифт', { a:'start', f:"'PT Serif', Georgia, serif", w:400 });
  b += tx(22, 60, 11, 'ЛИНИЯ ЗАГЛАВНЫХ', { a:'start', c:R, w:800 }) + tx(22, 90, 11, 'ВЫСОТА СТРОЧНЫХ (x-height)', { a:'start', c:B, w:800 }) + tx(22, 154, 11, 'БАЗОВАЯ ЛИНИЯ', { a:'start', w:800 }) + tx(22, 210, 11, 'НИЖНИЕ ВЫНОСНЫЕ (р, у, ф)', { a:'start', c:G, w:800 });
  b += tx(640, 60, 11, 'ВЕРХНИЙ ВЫНОСНОЙ (ф, б)', { a:'end', c:M, w:800 });
  return svg(660, 230, b);
},
serifs(){
  let b = rc(0, 0, 660, 290, '#fff');
  b += tx(165, 230, 210, 'Н', { f:"'PT Serif', Georgia, serif", w:400 }) + tx(495, 230, 210, 'Н', { f:'Manrope, sans-serif', w:600 });
  b += ci(97, 222, 26, 'none', { s:R, sw:3 }) + ln(97, 248, 97, 262, R, 2) + tx(97, 278, 13, 'засечка', { c:R, w:800 });
  b += ln(140, 140, 214, 140, B, 2) + tx(240, 112, 12, 'тонкий штрих', { c:B, w:800 }) + ln(234, 116, 210, 136, B, 2);
  b += tx(240, 186, 12, 'толстый штрих', { c:B, w:800 }) + ln(226, 182, 210, 170, B, 2);
  b += tx(165, 24, 14, 'Антиква: засечки и контраст', { w:800 }) + tx(495, 24, 14, 'Гротеск: без засечек, ровный штрих', { w:800 });
  return svg(660, 290, b);
},
measure(){
  let b = rc(0, 0, 680, 300, BG);
  b += rc(20, 24, 140, 104, W, { s:K, r:8, sw:2 }) + bars(32, 36, 116, 6, 15, 7);
  b += rc(190, 24, 300, 104, W, { s:K, r:8, sw:2 }) + bars(204, 40, 272, 4, 20, 8);
  b += rc(20, 170, 640, 70, W, { s:K, r:8, sw:2 }) + bars(34, 186, 612, 2, 22, 8);
  b += tx(90, 150, 13, '≈ 25 знаков', { w:800, c:R }) + tx(340, 150, 13, '≈ 60 знаков — комфортно', { w:800, c:G }) + tx(340, 268, 13, '≈ 120 знаков: глаз теряет начало следующей строки', { w:800, c:R });
  return svg(680, 285, b);
},
leading(){
  let b = rc(0, 0, 690, 250, BG);
  [[7, '1,0 — тесно', R], [13, '1,5 — комфортно', G], [21, '2,2 — разваливается', R]].forEach(([g, t, c], i) => {
    const x = 20 + i * 225; b += rc(x, 20, 210, 170, W, { s:K, r:8, sw:2 });
    for (let k = 0; k < 6; k++) { const y = 40 + k * (g + 6); if (y < 180) b += rc(x + 14, y, k === 5 ? 110 : 182 - (k % 2) * 14, 6, LG, { r:3 }); }
    b += tx(x + 105, 222, 14, t, { w:800, c });
  });
  return svg(690, 240, b);
},
rag(){
  let b = rc(0, 0, 720, 260, BG);
  const panel = (x, ws, t, c, justify) => {
    let s = rc(x, 20, 220, 180, W, { s:K, r:8, sw:2 });
    ws.forEach((w, i) => {
      const y = 38 + i * 21;
      if (justify) { let cx = x + 14; [0.18, .14, .22, .1, .2].forEach((p, k) => { const sw = 192 * p; s += rc(cx, y, sw, 7, LG, { r:2 }); cx += sw + (k === 1 || k === 3 ? 14 : 4); }); s += ci(x + 14 + 192 * .32 + 22, y + 3, 0, 'none'); }
      else s += rc(x + 14, y, 192 * w, 7, LG, { r:3 });
    });
    if (justify) s += pa(`M${x + 84} 34 L${x + 86} 60 L${x + 82} 100 L${x + 88} 150 L${x + 85} 190`, 'none', { s:R, sw:2, op:.7 });
    return s + tx(x + 110, 232, 14, t, { w:800, c });
  };
  b += panel(20, [1, .4, .98, .42, 1, .35, .9, .45], 'Лесенка: длинная-короткая', R);
  b += panel(250, [.96, .88, 1, .9, .84, .95, .89, .6], 'Мягкий рваный край', G);
  b += panel(480, [1, 1, 1, 1, 1, 1, 1, 1], 'По ширине без переносов: «реки»', R, true);
  return svg(720, 250, b);
},
gridAnatomy(){
  let b = rc(0, 0, 680, 370, BG) + rc(40, 20, 320, 330, W, { s:K, r:4 });
  const m = 24, g = 12, cw = (320 - 2 * m - 3 * g) / 4, rh = (330 - 2 * m - 3 * g) / 4;
  for (let c = 0; c < 4; c++) b += rc(40 + m + c * (cw + g), 20 + m, cw, 330 - 2 * m, R, { op:.12 });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) b += rc(40 + m + c * (cw + g), 20 + m + r * (rh + g), cw, rh, 'none', { s:R, sw:1, op:.6 });
  b += rc(40 + m + cw + g, 20 + m + rh + g, cw, rh, Y, { s:K, sw:2.5 });
  b += rc(40, 20, 320, 330, 'none', { s:B, sw:1, d:'3 3' }) + rc(40 + m, 20 + m, 320 - 2 * m, 330 - 2 * m, 'none', { s:B, sw:1.5, d:'6 4' });
  const lab = [[52, 34, 'Поле (margin)', 60], [40 + m + cw / 2, 30 + m, 'Колонка', 120], [40 + m + cw + g / 2, 300, 'Средник (gutter)', 180], [40 + m + cw * 1.5 + g, 20 + m + rh * 1.5 + g, 'Модуль', 240], [40 + m + 3 * (cw + g), 20 + m + rh / 2, 'Строка модулей', 300]];
  lab.forEach(([x, y, t, ty]) => b += ln(x, y, 400, ty, K, 1.5) + ci(x, y, 4, K) + ci(400, ty, 4, K) + tx(412, ty + 5, 15, t, { a:'start', w:800 }));
  return svg(680, 370, b);
},
gridTypes(){
  let b = rc(0, 0, 720, 270, BG);
  const xs = [20, 200, 380, 560];
  xs.forEach(x => b += rc(x, 20, 150, 200, W, { s:K, r:6, sw:2 }));
  b += rc(40, 36, 80, 12, K) + bars(40, 60, 110, 10, 14, 6);
  for (let c = 0; c < 3; c++) b += rc(216 + c * 42, 36, 34, 168, B, { op:.15 }) + bars(218 + c * 42, 44, 30, 9, 16, 5);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b += rc(396 + c * 42, 36 + r * 42, 34, 34, (r + c) % 3 ? '#DCD6CA' : Y, { r:2 });
  b += rc(576, 36, 118, 40, K, { r:2 }) + rc(576, 84, 70, 70, R, { r:2 }) + rc(652, 84, 42, 30, '#DCD6CA', { r:2 }) + rc(652, 120, 42, 34, '#DCD6CA', { r:2 }) + rc(576, 162, 118, 42, '#DCD6CA', { r:2 });
  ['Блочная', 'Колоночная', 'Модульная', 'Иерархическая'].forEach((t, i) => b += tx(xs[i] + 75, 248, 14, t, { w:800 }));
  return svg(720, 262, b);
},
breakpoints(){
  let b = rc(0, 0, 700, 290, BG);
  const dev = (x, y, w, h, n, t, r) => {
    let s = rc(x, y, w, h, W, { s:K, r });
    const pad = w * .06, gap = w * .025, cw = (w - 2 * pad - (n - 1) * gap) / n;
    for (let i = 0; i < n; i++) s += rc(x + pad + i * (cw + gap), y + 14, cw, h - 28, R, { op:.16 });
    return s + tx(x + w / 2, y + h + 26, 13, t, { w:800 });
  };
  b += dev(20, 30, 340, 200, 12, '1440 px · 12 колонок', 10) + dev(390, 40, 160, 190, 8, '768 px · 8 колонок', 14) + dev(580, 60, 96, 170, 4, '390 px · 4 колонки', 16);
  return svg(700, 270, b);
},
spacing8(){
  let b = rc(0, 0, 660, 300, BG);
  [[4, 'xs'], [8, 's'], [12, ''], [16, 'm'], [24, 'l'], [32, 'xl'], [48, '2xl'], [64, '3xl']].forEach(([v, n], i) => {
    const y = 22 + i * 33; b += tx(70, y + 17, 13, (n ? n + ' · ' : '') + v, { a:'end', w:800 }) + rc(84, y, v * 7, 24, i % 2 ? B : R, { r:5, op:v % 8 === 0 || v === 4 ? 1 : .45 });
  });
  b += tx(560, 140, 13, 'шаг 8 (и 4 для мелочей)', { c:M, w:700 });
  return svg(660, 290, b);
},
crop(){
  const scene = `<rect width="300" height="200" fill="#BFD7EA"/><circle cx="235" cy="50" r="22" fill="${Y}"/><path d="M0 150 Q 80 105 160 140 T 300 128 V200 H0z" fill="#7DB37A"/><rect x="58" y="96" width="8" height="48" fill="#6B4A2B"/><circle cx="62" cy="88" r="24" fill="${G}"/><circle cx="170" cy="96" r="10" fill="#E0B48A"/><rect x="160" y="106" width="20" height="34" rx="6" fill="${R}"/><rect x="161" y="138" width="7" height="18" fill="${K}"/><rect x="172" y="138" width="7" height="18" fill="${K}"/><rect x="146" y="112" width="40" height="5" rx="2" fill="#E0B48A"/>`;
  let b = rc(0, 0, 720, 270, BG);
  b += `<svg x="20" y="20" width="300" height="200" viewBox="0 0 300 200">${scene}</svg>` + rc(20, 20, 300, 200, 'none', { s:K });
  b += `<svg x="350" y="20" width="140" height="200" viewBox="128 70 84 120" preserveAspectRatio="xMidYMid slice">${scene}</svg>` + rc(350, 20, 140, 200, 'none', { s:K });
  b += `<svg x="520" y="20" width="180" height="200" viewBox="150 82 40 44" preserveAspectRatio="xMidYMid slice">${scene}</svg>` + rc(520, 20, 180, 200, 'none', { s:K });
  b += tx(170, 248, 14, 'Общий план: история и место', { w:800 }) + tx(420, 248, 14, 'Портрет: герой', { w:800 }) + tx(610, 248, 14, 'Деталь: эмоция', { w:800 });
  return svg(720, 260, b);
},
iconStyles(){
  const P = { home:'<path d="M3 11 12 3l9 8v10H3z"/><path d="M10 21v-6h4v6"/>', search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>', heart:'<path d="M12 20s-7-4.6-9-9.2C1.6 7.4 4 4 7.4 4c2 0 3.4 1.2 4.6 2.8C13.2 5.2 14.6 4 16.6 4 20 4 22.4 7.4 21 10.8 19 15.4 12 20 12 20z"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>', bell:'<path d="M6 17v-6a6 6 0 0 1 12 0v6"/><path d="M4 17h16M10 20.5h4"/>' };
  const keys = Object.keys(P);
  let b = rc(0, 0, 660, 260, BG) + rc(20, 20, 620, 96, W, { s:K, r:12, sw:2 }) + rc(20, 136, 620, 96, W, { s:K, r:12, sw:2 });
  keys.forEach((k, i) => b += `<g transform="translate(${70 + i * 115},38) scale(2.5)" fill="none" stroke="${K}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[k]}</g>`);
  const bad = [['#16140F', 'none', 3.2], [B, 'none', .9], [R, R, 1.5], ['#16140F', 'none', 2.6], [O, O, 1.2]];
  keys.forEach((k, i) => { const [c, f, w] = bad[i]; b += `<g transform="translate(${70 + i * 115 + (i % 2 ? 6 : -4)},${156 + (i % 2) * 6}) scale(${i % 2 ? 2.1 : 2.7})" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="${i % 2 ? 'butt' : 'round'}" stroke-linejoin="round">${P[k]}</g>`; });
  b += tx(640, 16, 12, '✓ одна толщина, одна сетка', { a:'end', c:G, w:800 }) + tx(640, 254, 12, '✕ разные стили, толщины, заливки', { a:'end', c:R, w:800 });
  return svg(660, 260, b);
},
textOnImage(){
  const photo = id => `<defs><linearGradient id="ti${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6D58E"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#9FC3E6"/></linearGradient></defs><rect width="300" height="200" fill="url(#ti${id})"/><circle cx="80" cy="60" r="40" fill="#fff" opacity=".9"/><rect x="170" y="30" width="90" height="120" fill="#F2B880" opacity=".7"/><circle cx="220" cy="150" r="50" fill="#BFE3DA" opacity=".8"/>`;
  let b = rc(0, 0, 680, 270, BG);
  b += `<svg x="20" y="20" width="300" height="200" viewBox="0 0 300 200">${photo('a')}<text x="20" y="120" font-size="28" font-weight="800" fill="#fff" font-family="Unbounded, sans-serif">Летний</text><text x="20" y="154" font-size="28" font-weight="800" fill="#fff" font-family="Unbounded, sans-serif">фестиваль</text></svg>` + rc(20, 20, 300, 200, 'none', { s:K });
  b += `<svg x="360" y="20" width="300" height="200" viewBox="0 0 300 200">${photo('b')}<defs><linearGradient id="tiov" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient></defs><rect width="300" height="200" fill="url(#tiov)"/><text x="20" y="150" font-size="28" font-weight="800" fill="#fff" font-family="Unbounded, sans-serif">Летний</text><text x="20" y="184" font-size="28" font-weight="800" fill="#fff" font-family="Unbounded, sans-serif">фестиваль</text></svg>` + rc(360, 20, 300, 200, 'none', { s:K });
  b += tx(170, 250, 14, '✕ белый текст на пёстром светлом фото', { w:800, c:R }) + tx(510, 250, 14, '✓ затемняющий градиент снизу', { w:800, c:G });
  return svg(680, 262, b);
},
uxPlanes(){
  let b = rc(0, 0, 680, 330, BG);
  const L = [['Поверхность', 'цвет, шрифт, изображения', R], ['Компоновка', 'расположение элементов на экране', O], ['Структура', 'навигация, сценарии, связи экранов', Y], ['Возможности', 'какие функции и контент нужны', G], ['Стратегия', 'цели бизнеса и потребности людей', B]];
  L.forEach(([t, d, c], i) => { const y = 24 + i * 58; b += pg(`${60},${y + 40} ${100},${y} ${330},${y} ${290},${y + 40}`, c, { s:K, sw:2.5 }) + tx(195, y + 26, 15, t, { c:onC(c), w:800 }) + tx(350, y + 26, 14, d, { a:'start', w:700 }); });
  b += ar(30, 300, 30, 40) + `<text x="20" y="180" font-size="12" font-weight="800" fill="${M}" transform="rotate(-90 20 180)" text-anchor="middle">от абстрактного к конкретному</text>`;
  return svg(680, 320, b);
},
userflow(){
  let b = rc(0, 0, 720, 230, BG);
  const steps = [['Главная', B], ['Каталог', B], ['Карточка', B], ['Корзина', O], ['Оплата', O], ['Готово!', G]];
  steps.forEach(([t, c], i) => { const x = 14 + i * 118; b += rc(x, 60, 100, 52, c, { s:K, r:12 }) + tx(x + 50, 92, 14, t, { c:'#fff', w:800 }); if (i < 5) b += ar(x + 102, 86, x + 116, 86, 2.5); });
  b += rc(132, 160, 100, 46, W, { s:K, r:23, d:'6 4' }) + tx(182, 188, 14, 'Поиск', { w:800 }) + ar(100, 112, 140, 160, 2) + ar(232, 170, 268, 116, 2);
  b += rc(486, 160, 140, 46, '#FFE2DC', { s:R, r:12 }) + tx(556, 188, 13, 'Ошибка оплаты', { c:R, w:800 }) + ar(560, 112, 556, 158, 2);
  b += tx(360, 34, 14, 'Сценарий «купить кофе онлайн»: каждый лишний шаг теряет часть людей', { w:800 });
  return svg(720, 225, b);
},
wireframe(){
  let b = rc(0, 0, 640, 360, BG);
  b += rc(80, 20, 190, 320, W, { s:K, r:24 }) + rc(100, 46, 150, 90, '#E7E2D8', { s:'#9A948A', sw:2 }) + ln(100, 46, 250, 136, '#9A948A', 2) + ln(250, 46, 100, 136, '#9A948A', 2);
  b += rc(100, 150, 120, 14, '#9A948A') + rc(100, 172, 150, 8, '#CFC8BA') + rc(100, 186, 130, 8, '#CFC8BA') + rc(100, 212, 70, 54, '#E7E2D8', { s:'#9A948A', sw:2 }) + rc(180, 212, 70, 54, '#E7E2D8', { s:'#9A948A', sw:2 }) + rc(100, 290, 150, 30, 'none', { s:'#9A948A', sw:2, r:6 });
  b += rc(370, 20, 190, 320, W, { s:K, r:24 }) + rc(390, 46, 150, 90, '#F2B880', { r:10 }) + ci(500, 80, 22, Y) + pg('390,136 450,92 500,136', '#8E3B2F');
  b += tx(390, 164, 16, 'Капучино', { a:'start', w:800, f:'Unbounded, sans-serif' }) + rc(390, 172, 150, 8, '#CFC8BA', { r:4 }) + rc(390, 186, 120, 8, '#CFC8BA', { r:4 }) + rc(390, 212, 70, 54, '#FFE7C2', { r:10 }) + rc(470, 212, 70, 54, '#DDE7FF', { r:10 }) + rc(390, 290, 150, 30, B, { r:15 }) + tx(465, 310, 13, 'В корзину', { c:'#fff', w:800 });
  b += tx(175, 356, 14, 'Вайрфрейм: структура', { w:800 }) + tx(465, 356, 14, 'Макет: внешний вид', { w:800 });
  return svg(640, 365, b);
},
buttonStates(){
  let b = rc(0, 0, 720, 170, BG);
  const st = [['Обычная', B, '#fff', ''], ['Наведение', '#1A3FB8', '#fff', ''], ['Нажатие', '#132F8A', '#fff', 'press'], ['Фокус', B, '#fff', 'focus'], ['Неактивна', '#D9D4CA', '#8A857C', '']];
  st.forEach(([t, c, tc, k], i) => {
    const x = 20 + i * 140, y = k === 'press' ? 54 : 50;
    if (k === 'focus') b += rc(x - 6, y - 6, 132, 56, 'none', { s:O, sw:3, r:28 });
    b += rc(x, y, 120, 44, c, { r:22, s:k === 'press' ? '' : '' }) + tx(x + 60, y + 27, 14, 'Купить', { c:tc, w:800 }) + tx(x + 60, 140, 13, t, { w:800 });
  });
  return svg(720, 160, b);
},
formAnatomy(){
  let b = rc(0, 0, 680, 380, BG) + rc(40, 20, 300, 340, W, { s:K, r:16 });
  b += tx(64, 58, 18, 'Регистрация', { a:'start', w:800 });
  b += tx(64, 92, 12, 'Эл. почта', { a:'start', w:800 }) + rc(64, 100, 252, 40, '#fff', { s:'#B8B2A6', sw:2, r:8 }) + tx(78, 125, 13, 'name@mail.ru', { a:'start', c:'#A8A296', w:600 });
  b += tx(64, 164, 12, 'Пароль', { a:'start', w:800 }) + rc(64, 172, 252, 40, '#FFF5F3', { s:R, sw:2, r:8 }) + tx(78, 197, 13, '••••', { a:'start', w:800 }) + tx(64, 230, 11.5, 'Минимум 8 символов', { a:'start', c:R, w:700 });
  b += rc(64, 246, 18, 18, B, { r:4 }) + tx(76, 260, 12, '✓', { c:'#fff', w:900 }) + tx(92, 260, 12, 'Согласен с условиями', { a:'start', w:600 });
  b += rc(64, 290, 252, 44, B, { r:22 }) + tx(190, 317, 14, 'Создать аккаунт', { c:'#fff', w:800 });
  const call = [[140, 92, 'Метка над полем — всегда видна', 70], [230, 120, 'Подсказка внутри (плейсхолдер)', 128], [316, 192, 'Ошибка: цвет + текст рядом', 186], [180, 230, 'Сообщение объясняет, как исправить', 244], [316, 312, 'Одна главная кнопка во всю ширину', 312]];
  call.forEach(([x, y, t, ty]) => b += ln(x, y, 372, ty, K, 1.5) + ci(x, y, 4, K) + ci(372, ty, 4, K) + tx(382, ty + 5, 13, t, { a:'start', w:700 }));
  return svg(680, 380, b);
},
iteration(){
  let b = rc(0, 0, 600, 320, BG);
  const n = [['Сделай', B, 300, 50], ['Покажи', O, 500, 160], ['Собери отзывы', G, 300, 270], ['Улучши', R, 100, 160]];
  n.forEach(([t, c, x, y]) => b += rc(x - 75, y - 26, 150, 52, c, { s:K, r:26 }) + tx(x, y + 6, 15, t, { c:'#fff', w:800 }));
  b += pa('M378 60 Q 470 70 490 128', 'none', { s:K, sw:3 }).replace('/>', ' marker-end="url(#ah)"/>') + pa('M490 190 Q 470 255 380 266', 'none', { s:K, sw:3 }).replace('/>', ' marker-end="url(#ah)"/>');
  b += pa('M222 266 Q 130 255 110 192', 'none', { s:K, sw:3 }).replace('/>', ' marker-end="url(#ah)"/>') + pa('M110 128 Q 130 70 222 58', 'none', { s:K, sw:3 }).replace('/>', ' marker-end="url(#ah)"/>');
  b += tx(300, 166, 22, '×10', { w:800, c:M, f:'Unbounded, sans-serif' });
  return svg(600, 320, b);
},
caseStructure(){
  let b = rc(0, 0, 720, 230, BG);
  const s = [['🎯', 'Задача', 'контекст и цель'], ['🔍', 'Исследование', 'что узнали'], ['💡', 'Идеи', 'эскизы, варианты'], ['🎨', 'Решение', 'финальные макеты'], ['📈', 'Результат', 'что изменилось']];
  s.forEach(([e, t, d], i) => { const x = 16 + i * 140; b += rc(x, 30, 124, 150, [R, Y, B, G, V][i], { s:K, r:16, op:1 }) + tx(x + 62, 88, 34, e) + tx(x + 62, 130, 15, t, { c:onC([R, Y, B, G, V][i]), w:800 }) + tx(x + 62, 152, 11, d, { c:onC([R, Y, B, G, V][i]), w:700 }); if (i < 4) b += ar(x + 126, 105, x + 138, 105, 2.5); });
  b += tx(360, 214, 13, 'Кейс — это история: от проблемы к результату, а не просто красивые картинки', { c:M, w:700 });
  return svg(720, 225, b);
},
};
})();
