/* =========================================================
   Игротека: ещё 13 мини-игр (регистрируются в Arcade)
   ========================================================= */
(() => {
'use strict';
const A = window.Arcade; if (!A || !A.el()) return;
const { finish, head, plural, ri, rnd, pick, shuffle, hslRgb, rgbHex, contrast } = A;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = () => A.el();
const CAT = { eye:'Цвет', match:'Цвет', ab:'Вкус', sprint:'Доступность', pixel:'Точность' };
A.GAMES.forEach(g => { g.cat = g.cat || CAT[g.id]; });
const msg = (t, ok) => { const m = $('#gMsg'); if (m) { m.innerHTML = t; m.className = 'game-msg ' + (ok == null ? '' : ok ? 'good' : 'bad'); } };
const optBtns = (opts, attr = 'data-o') => `<div class="opt-grid">${opts.map((o, i) => `<button class="btn opt" ${attr}="${i}">${o}</button>`).join('')}</div>`;
const hsl = (h, s, l) => rgbHex(hslRgb(((h % 360) + 360) % 360, s, l));

/* ───────── 1. Цветовой пазл ───────── */
const HUE = { id:'hue', icon:'🧩', name:'Цветовой пазл', cat:'Цвет', unit:' очк.', xp:1, ach:[80, 'puzzle'], desc:'Плитки градиента перемешаны. Нажимай на две плитки, чтобы поменять их местами, и собери плавный переход. Плитки с точкой закреплены.' };
A.register(HUE, () => {
  const C = 5, R = 6, h0 = ri(0, 359);
  const cs = [hslRgb(h0, 75, 62), hslRgb(h0 + 90, 70, 45), hslRgb(h0 + 200, 60, 72), hslRgb(((h0 + 290) % 360), 65, 35)];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const cols = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cols.push(rgbHex(mix(mix(cs[0], cs[1], c / (C - 1)), mix(cs[2], cs[3], c / (C - 1)), r / (R - 1)).map(Math.round)));
  const fixed = i => { const r = Math.floor(i / C), c = i % C; return (r === 0 || r === R - 1) && (c === 0 || c === C - 1); };
  const free = cols.map((_, i) => i).filter(i => !fixed(i));
  let order = cols.map((_, i) => i), sh = shuffle(free); free.forEach((pos, k) => order[pos] = sh[k]);
  let moves = 0, sel = null;
  const render = () => {
    el().innerHTML = head(HUE, `<span class="gs">Ходов <b>${moves}</b></span><span class="gs">На месте <b>${order.filter((v, i) => v === i).length}/${cols.length}</b></span>`) +
      `<div class="hue-grid" style="grid-template-columns:repeat(${C},1fr)">${order.map((ci, i) => `<button data-i="${i}" style="background:${cols[ci]}" class="${fixed(i) ? 'fx' : ''}${sel === i ? ' sel' : ''}"></button>`).join('')}</div><div class="game-msg" id="gMsg">Подсказка: начни с краёв, двигаясь от закреплённых углов.</div>`;
  };
  render();
  el().onclick = e => {
    const b = e.target.closest('.hue-grid button'); if (!b) return; const i = +b.dataset.i;
    if (fixed(i)) return;
    if (sel == null) { sel = i; render(); return; }
    if (sel !== i) { [order[sel], order[i]] = [order[i], order[sel]]; moves++; }
    sel = null; render();
    if (order.every((v, k) => v === k)) { el().onclick = null; const sc = Math.max(10, Math.round(140 - moves * 1.5)); setTimeout(() => finish('hue', sc, `Собрано за ${moves} ${plural(moves, 'ход', 'хода', 'ходов')}`, 'Ты тренировал чувство светлоты и тона — то, что нужно для плавных градиентов и палитр.'), 400); }
  };
  A.setCleanup(() => { el().onclick = null; });
});

/* ───────── 2. Найди центр ───────── */
const CEN = { id:'center', icon:'🎯', name:'Найди центр', cat:'Точность', unit:'%', xp:.5, ach:[90, 'sharp'], desc:'Нажми туда, где, по-твоему, находится центр тяжести фигуры. 8 фигур, считается точность.' };
A.register(CEN, () => {
  let n = 0; const sc = [];
  const poly = pts => { let a = 0, cx = 0, cy = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], f = p[0] * q[1] - q[0] * p[1]; a += f; cx += (p[0] + q[0]) * f; cy += (p[1] + q[1]) * f; }); a /= 2; return [cx / (6 * a), cy / (6 * a)]; };
  function round(){
    n++;
    const type = pick(['tri', 'tri', 'quad', 'quad', 'L']); let pts;
    if (type === 'tri') pts = [[ri(40, 320), ri(30, 90)], [ri(220, 330), ri(230, 330)], [ri(30, 140), ri(200, 330)]];
    else if (type === 'quad') { const c = [180, 180]; pts = [0, 1, 2, 3].map(k => { const a = k * Math.PI / 2 + rnd(-.5, .5), r = rnd(90, 150); return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }); }
    else { const w = ri(150, 240), h = ri(150, 240), t = ri(45, 80), x = ri(40, 360 - w - 20), y = ri(40, 360 - h - 20); pts = [[x, y], [x + t, y], [x + t, y + h - t], [x + w, y + h - t], [x + w, y + h], [x, y + h]]; }
    const c = poly(pts);
    el().innerHTML = head(CEN, `<span class="gs">Фигура <b>${n}</b>/8</span><span class="gs">Средняя <b>${sc.length ? Math.round(sc.reduce((a, b) => a + b) / sc.length) : '—'}</b>%</span>`) +
      `<svg class="click-stage" viewBox="0 0 360 360"><rect width="360" height="360" fill="#fff"/><polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="#16140F"/></svg><div class="game-msg" id="gMsg">Где центр?</div>`;
    const svg = $('.click-stage');
    svg.addEventListener('click', e => {
      const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * 360 / r.width, y = (e.clientY - r.top) * 360 / r.height;
      const d = Math.hypot(x - c[0], y - c[1]), s = Math.max(0, Math.round(100 - d * 1.6)); sc.push(s);
      svg.insertAdjacentHTML('beforeend', `<line x1="${x}" y1="${y}" x2="${c[0]}" y2="${c[1]}" stroke="#FFC21A" stroke-width="2"/><circle cx="${c[0]}" cy="${c[1]}" r="7" fill="#14A06B" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="#E8432E" stroke="#fff" stroke-width="2"/>`);
      msg(`${s >= 90 ? '🎯 В точку!' : s >= 70 ? '👍 Близко' : '🤔 Мимо'} Точность ${s}% · зелёная точка — настоящий центр`, s >= 70);
      setTimeout(() => n < 8 ? round() : finish('center', Math.round(sc.reduce((a, b) => a + b) / sc.length), `Точность ${Math.round(sc.reduce((a, b) => a + b) / sc.length)}%`, 'Оптический центр композиции важен для логотипов, иконок и плакатов.'), 1100);
    }, { once:true });
  }
  round();
});

/* ───────── 3. Выровняй ───────── */
const ALI = { id:'align', icon:'📏', name:'Выровняй', cat:'Точность', unit:'%', xp:.5, ach:[90, 'sharp'], desc:'Перетащи жёлтый блок так, чтобы он встал по общей линии выравнивания с остальными: слева, по центру или справа. 8 раундов.' };
A.register(ALI, () => {
  let n = 0; const sc = [];
  function round(){
    n++;
    const modeA = pick(['left', 'center', 'right']), LBL = { left:'по левому краю', center:'по центру', right:'по правому краю' };
    const line = modeA === 'left' ? ri(60, 120) : modeA === 'center' ? 200 : ri(280, 340);
    const ws = [ri(120, 230), ri(90, 200), ri(140, 240)], wl = ri(100, 210);
    const xOf = w => modeA === 'left' ? line : modeA === 'center' ? line - w / 2 : line - w;
    const target = xOf(wl); let x = target + pick([-1, 1]) * ri(25, 70);
    el().innerHTML = head(ALI, `<span class="gs">Раунд <b>${n}</b>/8</span><span class="gs">Выравнивание <b>${LBL[modeA]}</b></span>`) +
      `<svg class="click-stage drag" viewBox="0 0 400 300"><rect width="400" height="300" fill="#fff"/>${ws.map((w, i) => `<rect x="${xOf(w)}" y="${30 + i * 62}" width="${w}" height="34" rx="4" fill="#16140F"/>`).join('')}<rect id="loose" x="${x}" y="${30 + 3 * 62}" width="${wl}" height="34" rx="4" fill="#FFC21A" stroke="#16140F" stroke-width="2" style="cursor:grab"/></svg>
       <div style="text-align:center;margin-top:14px"><button class="btn btn-blue" id="aOk">✓ Готово</button></div><div class="game-msg" id="gMsg">Тяни жёлтый блок влево-вправо</div>`;
    const svg = $('.click-stage'), lo = $('#loose'); let drag = null;
    svg.addEventListener('pointerdown', e => { if (e.target !== lo) return; svg.setPointerCapture(e.pointerId); drag = { sx:e.clientX, x }; });
    svg.addEventListener('pointermove', e => { if (!drag) return; const r = svg.getBoundingClientRect(); x = drag.x + (e.clientX - drag.sx) * 400 / r.width; lo.setAttribute('x', x); });
    svg.addEventListener('pointerup', () => drag = null);
    $('#aOk').addEventListener('click', () => {
      const err = Math.abs(x - target), s = Math.max(0, Math.round(100 - err * 5)); sc.push(s);
      svg.insertAdjacentHTML('beforeend', `<line x1="${modeA === 'left' ? line : modeA === 'center' ? 200 : line}" y1="10" x2="${modeA === 'left' ? line : modeA === 'center' ? 200 : line}" y2="290" stroke="#E8432E" stroke-width="1.5" stroke-dasharray="5 4"/>`);
      msg(`${err < 1.5 ? '📐 Пиксель в пиксель!' : `Ошибка ${err.toFixed(1)} px`} · точность ${s}%`, s >= 80);
      $('#aOk').disabled = true;
      setTimeout(() => n < 8 ? round() : finish('align', Math.round(sc.reduce((a, b) => a + b) / sc.length), `Точность ${Math.round(sc.reduce((a, b) => a + b) / sc.length)}%`, 'Выравнивание — один из 4 принципов композиции. Глаз замечает ошибку в 2–3 px.'), 1100);
    });
  }
  round();
});

/* ───────── 4. Какая гармония? ───────── */
const HAR = { id:'harmony', icon:'🎡', name:'Какая гармония?', cat:'Цвет', unit:'/10', xp:6, desc:'Посмотри на палитру и определи схему: комплементарная, аналоговая, триада, расщеплённая, тетрада или монохромная.' };
A.register(HAR, () => {
  const T = [['Комплементарная', h => [h, h + 180]], ['Аналоговая', h => [h - 30, h, h + 30]], ['Триада', h => [h, h + 120, h + 240]], ['Расщеплённая', h => [h, h + 150, h + 210]], ['Тетрада', h => [h, h + 90, h + 180, h + 270]], ['Монохромная', h => [h, h, h, h]]];
  let n = 0, score = 0;
  function round(){
    n++; const k = ri(0, T.length - 1), h = ri(0, 359), hs = T[k][1](h);
    const sw = hs.map((x, i) => k === 5 ? hsl(x, 70, 22 + i * 18) : hsl(x, 75, 52));
    el().innerHTML = head(HAR, `<span class="gs">Вопрос <b>${n}</b>/10</span><span class="gs">✓ <b>${score}</b></span>`) +
      `<div class="pal-show">${sw.map(c => `<i style="background:${c}"></i>`).join('')}</div>` + optBtns(T.map(t => t[0])) + `<div class="game-msg" id="gMsg">Какая это схема?</div>`;
    $$('.opt').forEach(b => b.addEventListener('click', () => {
      const ok = +b.dataset.o === k; if (ok) score++;
      $$('.opt').forEach(x => { x.disabled = true; if (+x.dataset.o === k) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      msg(ok ? '✓ Верно!' : `✕ Это «${T[k][0]}»`, ok);
      setTimeout(() => n < 10 ? round() : finish('harmony', score, `${score} из 10`, 'Гармонии — тема дня 16. Узнавать схемы на глаз помогает быстро собирать палитры.'), 900);
    }));
  }
  round();
});

/* ───────── 5. Класс шрифта ───────── */
const FON = { id:'font', icon:'🔤', name:'Класс шрифта', cat:'Шрифт', unit:'/10', xp:6, desc:'Посмотри на слово и определи класс шрифта: антиква, гротеск, брусковый, моноширинный, рукописный или акцидентный.' };
A.register(FON, () => {
  const CL = ['Антиква', 'Гротеск', 'Брусковый', 'Моноширинный', 'Рукописный', 'Акцидентный'];
  const F = [["'PT Serif',serif", 0], ["'Lora',serif", 0], ["'Playfair Display',serif", 0], ['Georgia,serif', 0], ["'Manrope',sans-serif", 1], ["'Montserrat',sans-serif", 1], ['Arial,sans-serif', 1], ["'Roboto Slab',serif", 2], ["'JetBrains Mono',monospace", 3], ["'Courier New',monospace", 3], ["'Caveat',cursive", 4], ["'Unbounded',sans-serif", 5]];
  const WORDS = ['Дизайн', 'Кофейня', 'Жёлудь', 'Фестиваль', 'Утро', 'Библиотека', 'Шрифт', 'Гармония', 'Плакат', 'Зерно'];
  let n = 0, score = 0; const deck = shuffle(F);
  function round(){
    const [f, k] = deck[n % deck.length]; n++;
    el().innerHTML = head(FON, `<span class="gs">Вопрос <b>${n}</b>/10</span><span class="gs">✓ <b>${score}</b></span>`) +
      `<div class="font-show" style="font-family:${f}">${pick(WORDS)}</div>` + optBtns(CL) + `<div class="game-msg" id="gMsg">Смотри на засечки, контраст штрихов и ширину букв</div>`;
    $$('.opt').forEach(b => b.addEventListener('click', () => {
      const ok = +b.dataset.o === k; if (ok) score++;
      $$('.opt').forEach(x => { x.disabled = true; if (+x.dataset.o === k) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      msg(ok ? '✓ Верно!' : `✕ Это ${CL[k].toLowerCase()} · ${f.split(',')[0].replace(/'/g, '')}`, ok);
      setTimeout(() => n < 10 ? round() : finish('font', score, `${score} из 10`, 'Классификация шрифтов — тема дня 19.'), 950);
    }));
  }
  round();
});

/* ───────── 6. Какой закон гештальта? ───────── */
const GES = { id:'gestalt', icon:'👁‍🗨', name:'Закон гештальта', cat:'Восприятие', unit:'/10', xp:6, desc:'На схеме работает один из законов восприятия. Узнай какой: близость, сходство, замкнутость, непрерывность, фигура и фон или общая область.' };
A.register(GES, () => {
  const L = ['Близость', 'Сходство', 'Замкнутость', 'Непрерывность', 'Фигура и фон', 'Общая область'];
  const col = () => pick(['#16140F', '#2350E0', '#E8432E', '#14A06B', '#7A5CFF']);
  const G = [
    () => { const c = col(), g = ri(2, 3); let s = ''; for (let k = 0; k < g; k++) for (let i = 0; i < 6; i++) s += `<circle cx="${40 + k * (320 / g) + (i % 3) * 22}" cy="${70 + Math.floor(i / 3) * 22}" r="8" fill="${c}"/>`; return s; },
    () => { const a = col(); let b = col(); while (b === a) b = col(); let s = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) s += c % 2 ? `<rect x="${42 + c * 52}" y="${42 + r * 38}" width="18" height="18" fill="${b}"/>` : `<circle cx="${51 + c * 52}" cy="${51 + r * 38}" r="9" fill="${a}"/>`; return s; },
    () => { const c = col(); return pick([`<circle cx="200" cy="100" r="62" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${ri(40, 60)} ${ri(16, 26)}"/>`, `<rect x="130" y="40" width="140" height="120" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${ri(50, 80)} ${ri(18, 28)}"/>`, `<polygon points="200,30 280,170 120,170" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${ri(50, 70)} ${ri(18, 28)}"/>`]); },
    () => { const c = col(); return `<path d="M30 170 C 150 170, 230 30, 370 30" fill="none" stroke="${c}" stroke-width="8"/><path d="M30 30 C 160 30, 240 170, 370 170" fill="none" stroke="${c}" stroke-width="8"/>`; },
    () => pick([`<rect x="80" y="20" width="240" height="160" fill="#16140F"/><polygon points="130,90 240,90 240,60 300,100 240,140 240,110 130,110" fill="#fff"/>`, `<rect x="120" y="20" width="160" height="160" fill="#16140F"/><rect x="190" y="30" width="20" height="140" fill="#fff"/><rect x="130" y="90" width="140" height="20" fill="#fff"/>`, `<rect x="100" y="20" width="200" height="160" fill="#16140F"/><circle cx="200" cy="100" r="46" fill="#fff"/><circle cx="200" cy="100" r="20" fill="#16140F"/>`]),
    () => { const c = col(), groups = ri(2, 3), per = 8 / groups | 0; let s = ''; for (let k = 0; k < groups; k++) s += `<rect x="${26 + k * (350 / groups)}" y="40" width="${350 / groups - 20}" height="120" rx="16" fill="#E9E1D2"/>`; for (let i = 0; i < 8; i++) s += `<circle cx="${50 + i * 43}" cy="100" r="9" fill="${c}"/>`; return s; },
  ];
  let n = 0, score = 0;
  function round(){
    n++; const k = ri(0, 5);
    el().innerHTML = head(GES, `<span class="gs">Вопрос <b>${n}</b>/10</span><span class="gs">✓ <b>${score}</b></span>`) +
      `<svg class="click-stage wide" viewBox="0 0 400 200"><rect width="400" height="200" fill="#fff"/>${G[k]()}</svg>` + optBtns(L) + `<div class="game-msg" id="gMsg">Какой закон здесь главный?</div>`;
    $$('.opt').forEach(b => b.addEventListener('click', () => {
      const ok = +b.dataset.o === k; if (ok) score++;
      $$('.opt').forEach(x => { x.disabled = true; if (+x.dataset.o === k) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      msg(ok ? '✓ Верно!' : `✕ Здесь «${L[k]}»`, ok);
      setTimeout(() => n < 10 ? round() : finish('gestalt', score, `${score} из 10`, 'Законы гештальта — дни 4 и 5 курса.'), 900);
    }));
  }
  round();
});

/* ───────── 7. Угадай HEX ───────── */
const HEX = { id:'hex', icon:'#️⃣', name:'Угадай HEX', cat:'Цвет', unit:'/10', xp:6, desc:'Посмотри на цвет и выбери его HEX-код из четырёх. Подсказка: сравни пары RR, GG, BB.' };
A.register(HEX, () => {
  let n = 0, score = 0;
  function round(){
    n++; const c = hslRgb(ri(0, 359), ri(30, 95), ri(20, 80)), ok = rgbHex(c);
    const set = new Set([ok]);
    while (set.size < 4) { const d = c.slice(), ch = ri(0, 2); d[ch] = Math.max(0, Math.min(255, d[ch] + pick([-1, 1]) * ri(70, 150))); if (Math.random() < .5) { const ch2 = (ch + 1) % 3; d[ch2] = Math.max(0, Math.min(255, d[ch2] + pick([-1, 1]) * ri(40, 90))); } set.add(rgbHex(d)); }
    const opts = shuffle([...set]), k = opts.indexOf(ok);
    el().innerHTML = head(HEX, `<span class="gs">Вопрос <b>${n}</b>/10</span><span class="gs">✓ <b>${score}</b></span>`) +
      `<div class="hex-show" style="background:${ok}"></div>` + optBtns(opts.map(o => `<code>${o}</code>`)) + `<div class="game-msg" id="gMsg">Какой код у этого цвета?</div>`;
    $$('.opt').forEach(b => b.addEventListener('click', () => {
      const good = +b.dataset.o === k; if (good) score++;
      $$('.opt').forEach(x => { x.disabled = true; x.style.boxShadow = `inset 0 -10px 0 ${opts[+x.dataset.o]}`; if (+x.dataset.o === k) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      msg(good ? '✓ Верно!' : `✕ Правильно: ${ok} — красный ${c[0]}, зелёный ${c[1]}, синий ${c[2]}`, good);
      setTimeout(() => n < 10 ? round() : finish('hex', score, `${score} из 10`, 'Чтение HEX — тема дня 15.'), 1100);
    }));
  }
  round();
});

/* ───────── 8. Мемори дизайнеров ───────── */
const MEM = { id:'memory', icon:'🎴', name:'Мемори дизайнеров', cat:'Знания', unit:' очк.', xp:.6, ach:[80, 'memory'], desc:'Переворачивай карточки и находи пары: дизайнер и его знаменитая работа. Чем меньше ходов, тем больше очков.' };
A.register(MEM, () => {
  const PAIRS = [['Пол Рэнд', 'Логотип IBM'], ['Массимо Виньелли', 'Схема метро Нью-Йорка'], ['Отл Айхер', 'Пиктограммы Мюнхена-1972'], ['Милтон Глейзер', 'I ♥ NY'], ['Дитер Рамс', 'Калькулятор ET 66'], ['Сол Басс', 'Титры «Психо»'], ['Эль Лисицкий', '«Клином красным бей белых»'], ['Адриан Фрутигер', 'Шрифт Univers'], ['Ян Чихольд', 'Книги Penguin'], ['Паула Шер', 'Айдентика Public Theater'], ['Мюллер-Брокманн', 'Плакаты Tonhalle'], ['Кэнъя Хара', 'Айдентика MUJI'], ['Дон Норман', '«Дизайн привычных вещей»'], ['Александр Родченко', 'Плакат «Книги» (1924)']];
  const use = shuffle(PAIRS).slice(0, 8), cards = shuffle(use.flatMap((p, i) => [{ p:i, t:p[0], who:true }, { p:i, t:p[1] }]));
  let open = [], moves = 0, found = 0, lock = false;
  el().innerHTML = head(MEM, `<span class="gs">Ходов <b id="mMoves">0</b></span><span class="gs">Пар <b id="mFound">0</b>/8</span>`) +
    `<div class="mem-grid">${cards.map((c, i) => `<button class="mem" data-i="${i}"><span class="back">?</span><span class="front${c.who ? ' who' : ''}">${c.t}</span></button>`).join('')}</div><div class="game-msg" id="gMsg">Найди 8 пар «дизайнер — работа»</div>`;
  el().onclick = e => {
    const b = e.target.closest('.mem'); if (!b || lock || b.classList.contains('up')) return;
    b.classList.add('up'); open.push(b);
    if (open.length < 2) return;
    moves++; $('#mMoves').textContent = moves;
    const [x, y] = open, a = cards[+x.dataset.i], c = cards[+y.dataset.i];
    if (a.p === c.p && a.who !== c.who) { x.classList.add('ok'); y.classList.add('ok'); open = []; found++; $('#mFound').textContent = found; msg(`✓ ${use[a.p][0]} — ${use[a.p][1]}`, true);
      if (found === 8) { el().onclick = null; const sc = Math.max(10, 100 - (moves - 8) * 4); setTimeout(() => finish('memory', sc, `${moves} ${plural(moves, 'ход', 'хода', 'ходов')}`, 'Все эти люди и работы — в разделе «Люди» на главной.'), 600); } }
    else { lock = true; setTimeout(() => { x.classList.remove('up'); y.classList.remove('up'); open = []; lock = false; }, 900); }
  };
  A.setCleanup(() => { el().onclick = null; });
});

/* ───────── 9. Угадай пропорцию ───────── */
const RAT = { id:'ratio', icon:'📐', name:'Угадай пропорцию', cat:'Композиция', unit:'/10', xp:6, desc:'Перед тобой формат. Определи его пропорцию: 1:1, 4:5, 3:2, 16:9, A-формат, золотое сечение…' };
A.register(RAT, () => {
  const R = [['1 : 1', 1], ['4 : 5', .8], ['3 : 2', 1.5], ['16 : 9', 16 / 9], ['9 : 16', 9 / 16], ['1 : √2 (A4)', 1 / Math.SQRT2], ['1,618 : 1 (золотое)', 1.618], ['3 : 1 (баннер)', 3], ['2 : 3', 2 / 3]];
  let n = 0, score = 0;
  function round(){
    n++; const k = ri(0, R.length - 1), r = R[k][1];
    let opts = [k]; while (opts.length < 4) { const j = ri(0, R.length - 1); if (!opts.includes(j) && Math.abs(R[j][1] - r) > .12) opts.push(j); }
    opts = shuffle(opts);
    const maxW = 320, maxH = 230, w = r >= maxW / maxH ? maxW : maxH * r, h = w / r;
    el().innerHTML = head(RAT, `<span class="gs">Вопрос <b>${n}</b>/10</span><span class="gs">✓ <b>${score}</b></span>`) +
      `<div class="ratio-show"><i style="width:${w}px;height:${h}px"></i></div>` + optBtns(opts.map(j => R[j][0])) + `<div class="game-msg" id="gMsg">Какая это пропорция?</div>`;
    $$('.opt').forEach(b => b.addEventListener('click', () => {
      const ok = opts[+b.dataset.o] === k; if (ok) score++;
      $$('.opt').forEach(x => { x.disabled = true; if (opts[+x.dataset.o] === k) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      msg(ok ? '✓ Верно!' : `✕ Это ${R[k][0]}`, ok);
      setTimeout(() => n < 10 ? round() : finish('ratio', score, `${score} из 10`, 'Пропорции форматов — тема дня 10.'), 900);
    }));
  }
  round();
});

/* ───────── 10. Блиц по курсу ───────── */
const BLZ = { id:'blitz', icon:'📚', name:'Блиц по курсу', cat:'Знания', unit:' верных', xp:4, ach:[12, 'blitz'], desc:'60 секунд, вопросы из всех 28 уроков вперемешку. Отвечай быстро — ошибки не штрафуются, но тратят время.' };
A.register(BLZ, () => {
  const Q = shuffle(((window.COURSE && COURSE.lessons) || []).flatMap(l => (l.quiz || []).map(q => ({ q:q[0], a:q[1], r:q[2], d:l.d }))));
  if (!Q.length) { finish('blitz', 0, 'Нет вопросов', 'Данные курса не загрузились.'); return; }
  let i = 0, score = 0, time = 60, busy = false;
  function show(){
    const q = Q[i % Q.length];
    el().innerHTML = head(BLZ, `<span class="gs">⏱ <b id="bT">${time}</b> с</span><span class="gs">✓ <b>${score}</b></span>`) +
      `<div class="blitz-q"><small>из дня ${q.d}</small>${q.q}</div>` + optBtns(q.a) + `<div class="game-msg" id="gMsg"></div>`;
    $$('.opt').forEach(b => b.addEventListener('click', () => {
      if (busy) return; busy = true;
      const ok = +b.dataset.o === q.r; if (ok) score++;
      $$('.opt').forEach(x => { if (+x.dataset.o === q.r) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
      setTimeout(() => { busy = false; i++; if (time > 0) show(); }, ok ? 250 : 800);
    }));
  }
  const tick = setInterval(() => { time--; const t = $('#bT'); if (t) t.textContent = time; if (time <= 0) { clearInterval(tick); A.setCleanup(null); finish('blitz', score, `${score} ${plural(score, 'верный ответ', 'верных ответа', 'верных ответов')}`, 'Вопросы взяты из мини-тестов уроков. Ошибся — перечитай урок с этим номером дня.'); } }, 1000);
  A.setCleanup(() => clearInterval(tick));
  show();
});

/* ───────── 11. Ровные отступы ───────── */
const SPC = { id:'spacing', icon:'↔️', name:'Ровные отступы', cat:'Точность', unit:'/10', xp:6, desc:'Между блоками одинаковые промежутки — кроме одного. Нажми на неровный промежуток. 10 раундов, 3 жизни.' };
A.register(SPC, () => {
  const D = [16, 13, 11, 9, 8, 7, 6, 5, 4, 3]; let i = 0, lives = 3;
  function round(){
    const n = 6, bw = 44, g = 22, odd = ri(0, n - 2), total = n * bw + (n - 1) * g + D[i], x0 = (480 - total) / 2;
    let x = x0, blocks = '', zones = '';
    for (let k = 0; k < n; k++) { blocks += `<rect x="${x}" y="50" width="${bw}" height="${ri(50, 80)}" rx="4" fill="#16140F"/>`; if (k < n - 1) { const gg = g + (k === odd ? D[i] : 0); zones += `<rect class="gz" data-k="${k}" x="${x + bw}" y="30" width="${gg}" height="120" fill="transparent"/>`; x += bw + gg; } }
    el().innerHTML = head(SPC, `<span class="gs">Раунд <b>${i + 1}</b>/10</span><span class="gs">Разница <b>${D[i]}</b> px</span><span class="gs">${'❤️'.repeat(lives)}${'🤍'.repeat(3 - lives)}</span>`) +
      `<svg class="click-stage wide" viewBox="0 0 480 180"><rect width="480" height="180" fill="#fff"/>${blocks}${zones}</svg><div class="game-msg" id="gMsg">Какой промежуток шире остальных?</div>`;
    $$('.gz').forEach(z => z.addEventListener('click', () => {
      const ok = +z.dataset.k === odd;
      $$('.gz').forEach(q => { if (+q.dataset.k === odd) q.setAttribute('fill', 'rgba(20,160,107,.35)'); });
      if (!ok) { z.setAttribute('fill', 'rgba(232,67,46,.35)'); lives--; }
      msg(ok ? '✓ Нашёл!' : 'Мимо!', ok);
      setTimeout(() => { if (ok) i++; if (i >= 10) finish('spacing', 10, '10 из 10', 'Глаз верстальщика! Ровный ритм отступов — основа аккуратного макета.'); else if (lives <= 0) finish('spacing', i, `${i} из 10`, 'Отступы и ритм — темы дней 12 и 23.'); else round(); }, 700);
    }, { once:true }));
  }
  round();
});

/* ───────── 12. Тёплый или холодный ───────── */
const WRM = { id:'warm', icon:'🌡', name:'Тёплый или холодный', cat:'Цвет', unit:' очк.', xp:2, desc:'30 секунд: определяй температуру цвета. ← тёплый, → холодный. Ошибка — минус очко.' };
A.register(WRM, () => {
  let time = 30, good = 0, bad = 0, warm = true;
  el().innerHTML = head(WRM, `<span class="gs">⏱ <b id="wT">30</b> с</span><span class="gs">✓ <b id="wG">0</b></span><span class="gs">✕ <b id="wB">0</b></span>`) +
    `<div class="sprint-card" id="wCard"></div><div class="big-btns"><button class="btn" id="wW" style="background:#FF8A1F">🔥 Тёплый <span class="kbd">←</span></button><button class="btn" id="wC" style="background:#2350E0;color:#fff">❄️ Холодный <span class="kbd">→</span></button></div><div class="game-msg" id="gMsg"></div>`;
  const next = () => { warm = Math.random() < .5; const h = warm ? pick([ri(0, 50), ri(330, 359)]) : ri(175, 255); $('#wCard').style.background = hsl(h, ri(55, 85), ri(40, 65)); };
  const ans = w => { if (time <= 0) return; if (w === warm) { good++; $('#wG').textContent = good; msg('✓', true); } else { bad++; $('#wB').textContent = bad; msg('✕', false); } next(); };
  $('#wW').addEventListener('click', () => ans(true)); $('#wC').addEventListener('click', () => ans(false));
  const key = e => { if (e.key === 'ArrowLeft') { e.preventDefault(); ans(true); } if (e.key === 'ArrowRight') { e.preventDefault(); ans(false); } };
  document.addEventListener('keydown', key);
  const tick = setInterval(() => { time--; $('#wT').textContent = time; if (time <= 0) { A.setCleanup(null); clearInterval(tick); document.removeEventListener('keydown', key); const sc = Math.max(0, good - bad); finish('warm', sc, `${sc} ${plural(sc, 'очко', 'очка', 'очков')}`, 'Температура цвета — тема дня 18. Тёплые цвета выступают вперёд, холодные отступают.'); } }, 1000);
  A.setCleanup(() => { clearInterval(tick); document.removeEventListener('keydown', key); });
  next();
});

/* ───────── 13. Кернинг-детектив ───────── */
const KRN = { id:'kern', icon:'🔍', name:'Кернинг-детектив', cat:'Шрифт', unit:'/10', xp:6, desc:'В слове одна пара букв стоит дальше остальных. Нажми на этот промежуток. 10 раундов, 3 жизни.' };
A.register(KRN, () => {
  const D = [18, 15, 12, 10, 9, 8, 7, 6, 5, 4], WORDS = ['ДИЗАЙН', 'ШРИФТ', 'СЕТКА', 'ПЛАКАТ', 'ЗЕРНО', 'ЛОГОТИП', 'КОФЕЙНЯ', 'ГАРМОНИЯ', 'ТИПОГРАФ', 'ИЕРАРХИЯ'];
  let i = 0, lives = 3;
  function round(){
    const w = pick(WORDS), odd = ri(0, w.length - 2);
    el().innerHTML = head(KRN, `<span class="gs">Раунд <b>${i + 1}</b>/10</span><span class="gs">Лишнее <b>${D[i]}</b> px</span><span class="gs">${'❤️'.repeat(lives)}${'🤍'.repeat(3 - lives)}</span>`) +
      `<div class="kern-word">${[...w].map((ch, k) => `<span class="kl">${ch}</span>${k < w.length - 1 ? `<span class="kg" data-k="${k}" style="width:${4 + (k === odd ? D[i] : 0)}px"></span>` : ''}`).join('')}</div><div class="game-msg" id="gMsg">Где «дыра» в слове?</div>`;
    $$('.kg').forEach(z => z.addEventListener('click', () => {
      const ok = +z.dataset.k === odd;
      $$('.kg').forEach(q => { if (+q.dataset.k === odd) q.classList.add('right'); });
      if (!ok) { z.classList.add('wrong'); lives--; }
      msg(ok ? '✓ Точно!' : 'Мимо!', ok);
      setTimeout(() => { if (ok) i++; if (i >= 10) finish('kern', 10, '10 из 10', 'Отличный глаз! Попробуй ещё The Kerning Game на type.method.ac.'); else if (lives <= 0) finish('kern', i, `${i} из 10`, 'Кернинг и трекинг — тема дня 20.'); else round(); }, 700);
    }, { once:true }));
  }
  round();
});

/* ---------- стили игр ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.opt-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-top:18px}
.opt{justify-content:center;font-size:15px;padding:12px 14px;box-shadow:3px 3px 0 var(--ink)}
.opt code{font-family:'JetBrains Mono',monospace;font-size:16px}
.opt.right{background:var(--green);color:#fff}
.opt.wrong{background:var(--red);color:#fff}
.opt[disabled]{cursor:default}
.hue-grid{display:grid;gap:4px;width:min(380px,100%);margin:0 auto}
.hue-grid button{aspect-ratio:1;border:0;border-radius:8px;cursor:pointer;position:relative;transition:transform .12s}
.hue-grid button:hover{transform:scale(.94)}
.hue-grid button.sel{outline:4px solid var(--ink);outline-offset:2px;transform:scale(.88)}
.hue-grid button.fx::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.5)}
.click-stage{display:block;width:min(420px,100%);margin:0 auto;border:var(--bw) solid var(--ink);border-radius:16px;cursor:crosshair;touch-action:none}
.click-stage.wide{width:min(560px,100%)}
.click-stage.drag{cursor:default;width:min(520px,100%)}
.pal-show{display:flex;height:130px;border:var(--bw) solid var(--ink);border-radius:18px;overflow:hidden;max-width:560px;margin:0 auto}
.pal-show i{flex:1}
.font-show{font-size:clamp(48px,8vw,92px);text-align:center;padding:30px 10px;border:var(--bw) solid var(--ink);border-radius:18px;background:#fff;line-height:1.1}
.hex-show{height:170px;border:var(--bw) solid var(--ink);border-radius:18px;max-width:560px;margin:0 auto}
.ratio-show{height:260px;display:grid;place-items:center;background:var(--bg);border:2px dashed var(--ink);border-radius:18px;max-width:560px;margin:0 auto}
.ratio-show i{display:block;background:var(--ink);border-radius:4px}
.mem-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:640px;margin:0 auto}
.mem{position:relative;aspect-ratio:4/3;border:var(--bw) solid var(--ink);border-radius:14px;background:var(--violet);cursor:pointer;padding:0;font:inherit;overflow:hidden;transition:transform .2s}
.mem:hover{transform:translateY(-2px)}
.mem .back{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-family:var(--display);font-size:30px}
.mem .front{position:absolute;inset:0;display:none;place-items:center;padding:6px;font-size:13px;font-weight:800;line-height:1.2;background:var(--paper);text-align:center}
.mem .front.who{background:var(--yellow);font-family:var(--display);font-size:12.5px}
.mem.up .front{display:grid}
.mem.ok{border-color:var(--green);box-shadow:0 0 0 3px var(--green)}
.blitz-q{border:var(--bw) solid var(--ink);border-radius:18px;background:var(--bg);padding:22px;font-size:20px;font-weight:800;line-height:1.35;text-align:center}
.blitz-q small{display:block;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.kern-word{display:flex;justify-content:center;align-items:stretch;font-family:'Unbounded',sans-serif;font-weight:700;font-size:clamp(36px,7vw,72px);padding:30px 10px;background:#fff;border:var(--bw) solid var(--ink);border-radius:18px;user-select:none}
.kern-word .kg{cursor:pointer;border-radius:4px;transition:background .15s}
.kern-word .kg:hover{background:rgba(35,80,224,.15)}
.kern-word .kg.right{background:rgba(20,160,107,.4)}
.kern-word .kg.wrong{background:rgba(232,67,46,.4)}
@media (max-width:700px){.mem-grid{grid-template-columns:repeat(3,1fr)}.mem .front{font-size:11px}}
</style>`);
})();
