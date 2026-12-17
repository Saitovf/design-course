/* =========================================================
   Интерактивные тренажёры — встраиваются в уроки
   WIDGETS.<name>(container)
   ========================================================= */
window.WIDGETS = (() => {
const P = () => window.Play || { unlock(){}, add(){}, once(){} };
const q = (el, s) => el.querySelector(s);
const qa = (el, s) => [...el.querySelectorAll(s)];
const C = { red:'var(--red)', yellow:'var(--yellow)', blue:'var(--blue)', green:'var(--green)', pink:'var(--pink)', violet:'var(--violet)', orange:'var(--orange)', teal:'var(--teal)' };
const onFor = c => ['yellow','pink','orange'].includes(c) ? 'var(--ink)' : '#fff';
function toast(m){ if (window.Play && Play.toast) Play.toast(m); }
const frame = (title, hint, body) => `<div class="widget"><div class="widget-title">${title}</div><p class="widget-hint">${hint}</p>${body}</div>`;

/* colour helpers */
const H = x => ((x % 360) + 360) % 360;
function hsl2hex(h, s, l){
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function hex2rgb(hex){ const m = String(hex).replace('#', '').match(/^([0-9a-f]{6})$/i); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function lum(hex){ const c = hex2rgb(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, r) => r - p); return (x + .05) / (y + .05); };
const textOn = hex => ratio(hex, '#16140F') >= ratio(hex, '#FFFFFF') ? '#16140F' : '#FFFFFF';

return {
/* ---------- Рамс ---------- */
rams(el){
  const RAMS = [
    ['Инновационный','Использует новые возможности технологий, а не повторяет старое по привычке.'],
    ['Полезный','Вещь покупают, чтобы пользоваться. Дизайн подчёркивает пользу и убирает то, что мешает.'],
    ['Эстетичный','Вещи окружают нас каждый день. Только хорошо сделанная вещь может быть красивой.'],
    ['Понятный','Вещь сама объясняет, как ей пользоваться. В идеале — без инструкции.'],
    ['Ненавязчивый','Предметы — инструменты, а не арт-объекты. Дизайн оставляет место человеку.'],
    ['Честный','Не обещает больше, чем умеет, и не притворяется дороже, чем есть.'],
    ['Долговечный','Не гонится за модой, поэтому не устаревает через сезон.'],
    ['Продуманный до мелочей','Ничего случайного. Внимание к деталям — уважение к человеку.'],
    ['Экологичный','Бережёт ресурсы и не создаёт визуального шума.'],
    ['Минимальный','«Меньше, но лучше»: сосредоточься на главном, убери лишнее.'],
  ];
  const cols = ['red','yellow','blue','green','pink','orange','violet','teal','yellow','red'];
  el.innerHTML = frame('Тренажёр · 10 принципов Рамса', 'Нажми на карточку, чтобы перевернуть. Для каждого принципа вспомни вещь из своей жизни.',
    `<div class="rams">${RAMS.map(([t, d], i) => `<button class="flip" aria-label="Принцип ${i + 1}: ${t}"><span class="flip-inner"><span class="flip-face" style="background:${C[cols[i]]};color:${onFor(cols[i])}"><span class="fn">${String(i + 1).padStart(2, '0')}</span><span class="ft">${t}</span></span><span class="flip-face flip-back">${d}</span></span></button>`).join('')}</div>`);
  const seen = new Set();
  q(el, '.rams').addEventListener('click', e => { const f = e.target.closest('.flip'); if (!f) return; f.classList.toggle('on'); seen.add(f); if (seen.size === 10) P().unlock('rams_all'); });
},

/* ---------- Гештальт ---------- */
gestalt(el){
  el.innerHTML = frame('Шесть законов гештальта', 'Посмотри на каждую схему 2 секунды и только потом прочитай подпись.', `<div class="gestalt">
    <div class="g-card"><svg viewBox="0 0 200 120"><g fill="#16140F">${[30,54,78,122,146,170].map(x => `<circle cx="${x}" cy="40" r="9"/><circle cx="${x}" cy="70" r="9"/>`).join('')}</g></svg><b>Близость</b><p>Близкие объекты читаются как группа. Отступы в интерфейсе = смысловые группы.</p></div>
    <div class="g-card"><svg viewBox="0 0 200 120">${[30,60,90].map(y => [35,115].map(x => `<circle cx="${x}" cy="${y}" r="10" fill="#E8432E"/><rect x="${x + 30}" y="${y - 10}" width="20" height="20" fill="#2350E0"/>`).join('')).join('')}</svg><b>Сходство</b><p>Похожие по цвету и форме элементы объединяются. Видишь столбцы, а не строки.</p></div>
    <div class="g-card"><svg viewBox="0 0 200 120"><circle cx="60" cy="60" r="36" fill="none" stroke="#16140F" stroke-width="8" stroke-dasharray="34 16"/><rect x="118" y="26" width="64" height="68" fill="none" stroke="#E8432E" stroke-width="8" stroke-dasharray="40 18"/></svg><b>Замкнутость</b><p>Мозг достраивает недостающее. На этом держатся логотипы WWF и IBM.</p></div>
    <div class="g-card"><svg viewBox="0 0 200 120"><path d="M10 100 C 60 100, 80 20, 190 20" fill="none" stroke="#2350E0" stroke-width="7"/><path d="M10 20 C 70 20, 120 100, 190 100" fill="none" stroke="#16140F" stroke-width="7"/></svg><b>Непрерывность</b><p>Глаз следует за линией: две плавные кривые, а не четыре отрезка.</p></div>
    <div class="g-card"><svg viewBox="0 0 200 120"><g fill="#16140F"><rect x="52" y="12" width="44" height="44" rx="4"/><rect x="104" y="12" width="44" height="44" rx="4"/><rect x="52" y="64" width="44" height="44" rx="4"/><rect x="104" y="64" width="44" height="44" rx="4"/></g><rect x="40" y="56" width="120" height="8" fill="#FFC21A"/><rect x="96" y="0" width="8" height="120" fill="#FFC21A"/></svg><b>Фигура и фон</b><p>Пустота тоже форма: крест виден так же отчётливо, как квадраты.</p></div>
    <div class="g-card fate"><svg viewBox="0 0 200 120"><g fill="#16140F"><circle cx="22" cy="80" r="9"/><circle class="m" cx="50" cy="80" r="9" fill="#14A06B"/><circle cx="78" cy="80" r="9"/><circle class="m" cx="106" cy="80" r="9" fill="#14A06B"/><circle cx="134" cy="80" r="9"/><circle class="m" cx="162" cy="80" r="9" fill="#14A06B"/><circle cx="186" cy="80" r="7"/></g></svg><b>Общая судьба</b><p>Что движется вместе, воспринимается как одно целое. Важно для анимации.</p></div>
  </div>`);
},

/* ---------- Почини афишу ---------- */
crap(el){
  const TXT = {
    none:'<b>Сейчас:</b> всё одного размера, выключка скачет, цвета случайные, отступы одинаковые. Глазу не за что зацепиться.',
    contrast:'<b>Контраст:</b> заголовок стал крупным и жирным, второстепенное — мелким и серым. Появилась точка входа.',
    repeat:'<b>Повтор:</b> один акцентный цвет повторяется в полосе, дате, тегах и цене. Плакат стал системой.',
    align:'<b>Выравнивание:</b> всё по одной левой линии. Пропала случайность, появилась невидимая опора.',
    prox:'<b>Близость:</b> «что и когда» собраны вместе, «где и сколько» — отдельно внизу. Информация разложена на группы.',
    all:'<b>Всё вместе:</b> сравни с исходником. Тот же текст, те же слова, но читается за 3 секунды.',
  };
  el.innerHTML = frame('Тренажёр · Почини афишу', 'Включай принципы по одному и смотри, как меняется плакат. Потом нажми «Всё сразу».', `<div class="crap"><div>
    <div class="chips" data-chips><button class="chip" data-p="contrast">Контраст</button><button class="chip" data-p="repeat">Повтор</button><button class="chip" data-p="align">Выравнивание</button><button class="chip" data-p="prox">Близость</button></div>
    <div class="chips" style="margin-bottom:14px"><button class="btn sm" data-p="all">✨ Всё сразу</button><button class="btn sm" data-p="none">↺ Сбросить</button></div>
    <div class="crap-explain">${TXT.none}</div></div>
    <div class="poster"><span class="p-bar"></span><div class="p-date">14 марта · 19:00</div><div class="p-title">Лекция: как научиться видеть дизайн</div><div class="p-sub">Открытая встреча для тех, кто только начинает</div><div class="p-list"><span>Цвет</span> <span>Шрифт</span> <span>Сетка</span></div><div class="p-place">Городская библиотека, зал 3</div><div class="p-price">Вход свободный · регистрация по ссылке</div></div></div>`);
  const poster = q(el, '.poster'), ex = q(el, '.crap-explain'), keys = ['contrast','repeat','align','prox'];
  q(el, '.crap').addEventListener('click', e => {
    const b = e.target.closest('[data-p]'); if (!b) return; const p = b.dataset.p;
    if (p === 'all') keys.forEach(k => poster.classList.add(k)); else if (p === 'none') keys.forEach(k => poster.classList.remove(k)); else poster.classList.toggle(p);
    qa(el, '[data-chips] .chip').forEach(c => c.classList.toggle('on', poster.classList.contains(c.dataset.p)));
    const act = keys.filter(k => poster.classList.contains(k));
    if (act.length === 4) P().unlock('crap_all');
    ex.innerHTML = act.length === 4 ? TXT.all : !act.length ? TXT.none : (p === 'all' || p === 'none') ? TXT[p] : TXT[poster.classList.contains(p) ? p : act[act.length - 1]];
  });
},

/* ---------- Генератор гармоний ---------- */
color(el){
  el.innerHTML = frame('Тренажёр · Генератор гармоний', 'Двигай тон, выбирай схему. Нажми на образец, чтобы скопировать HEX.', `<div class="color-tool">
    <div class="wheel" data-wheel></div>
    <div class="controls">
      <label>Схема <select data-h><option value="comp">Комплементарная (напротив)</option><option value="analog">Аналоговая (соседи)</option><option value="triad">Триада (через 120°)</option><option value="split">Расщеплённая комплементарная</option><option value="tetrad">Тетрада (квадрат)</option><option value="mono">Монохромная</option></select></label>
      <label>Тон: <span data-hv></span><input type="range" data-hue min="0" max="359" value="12"></label>
      <label>Насыщенность: <span data-sv></span><input type="range" data-sat min="15" max="100" value="78"></label>
      <div class="row"><button class="btn sm" data-rand>🎲 Случайный тон</button><button class="btn sm" data-gray>◐ Проверить в ч/б</button></div>
    </div></div>
    <div class="swatches" id="swatches"></div>
    <div class="ui-prev" data-prev><div><h5>Мастерская цвета</h5><p>Так палитра выглядит в интерфейсе по правилу 60·30·10.</p><span class="cta" data-btn>Записаться</span></div>
    <div class="card" data-card><b style="font-size:13px">60 · 30 · 10</b><div class="ratio-bar" data-bar><i style="width:60%"></i><i style="width:30%"></i><i style="width:10%"></i></div></div></div>`);
  const HARM = {
    comp:   h => ({ marks:[h, h + 180], pal:[[h,1,45],[h,1,28],[h,.35,92],[h + 180,1,52],[h + 180,.8,33]] }),
    analog: h => ({ marks:[h - 30, h - 15, h, h + 15, h + 30], pal:[[h - 30,1,48],[h - 15,1,40],[h,1,52],[h + 15,1,62],[h + 30,.4,92]] }),
    triad:  h => ({ marks:[h, h + 120, h + 240], pal:[[h,1,50],[h + 120,1,42],[h + 240,1,52],[h,.25,93],[h,.5,14]] }),
    split:  h => ({ marks:[h, h + 150, h + 210], pal:[[h,1,50],[h + 150,1,42],[h + 210,1,50],[h,.2,94],[h + 180,.4,15]] }),
    tetrad: h => ({ marks:[h, h + 90, h + 180, h + 270], pal:[[h,1,50],[h + 90,1,46],[h + 180,1,50],[h + 270,1,48],[h,.3,14]] }),
    mono:   h => ({ marks:[h], pal:[[h,1,18],[h,1,34],[h,1,50],[h,.8,70],[h,.5,93]] }),
  };
  const hue = q(el, '[data-hue]'), sat = q(el, '[data-sat]'), harm = q(el, '[data-h]');
  function render(){
    const h = +hue.value, s = +sat.value, { marks, pal } = HARM[harm.value](h);
    q(el, '[data-hv]').textContent = h + '°'; q(el, '[data-sv]').textContent = s + '%';
    q(el, '[data-wheel]').innerHTML = marks.map((m, i) => { const a = H(m) * Math.PI / 180; return `<span class="mk${i === (harm.value === 'analog' ? 2 : 0) ? ' main' : ''}" style="left:${50 + 33 * Math.sin(a)}%;top:${50 - 33 * Math.cos(a)}%"></span>`; }).join('');
    const hexes = pal.map(([ph, k, l]) => hsl2hex(H(ph), Math.round(s * k), l));
    try { localStorage.setItem('design-course-1-palette', JSON.stringify(hexes)); } catch (e) {}
    q(el, '.swatches').innerHTML = hexes.map(x => `<div class="sw" style="background:${x}" data-hex="${x}" title="Скопировать"><span>${x}</span></div>`).join('');
    const byL = [...hexes].sort((a, b) => lum(b) - lum(a)), bg = byL[0], dark = byL[byL.length - 1];
    const accent = harm.value === 'mono' ? hexes[2] : hexes[0], mid = byL.find(x => x !== bg && x !== dark && x !== accent) || byL[1];
    const prev = q(el, '[data-prev]'); prev.style.background = bg; prev.style.color = textOn(bg) === '#FFFFFF' ? '#fff' : dark;
    const card = q(el, '[data-card]'); card.style.background = mid; card.style.color = textOn(mid);
    const btn = q(el, '[data-btn]'); btn.style.background = accent; btn.style.color = textOn(accent);
    const bars = qa(el, '[data-bar] i'); bars[0].style.background = bg; bars[1].style.background = mid; bars[2].style.background = accent;
  }
  [hue, sat, harm].forEach(i => i.addEventListener('input', render));
  q(el, '[data-rand]').addEventListener('click', () => { hue.value = Math.floor(Math.random() * 360); render(); });
  let gray = false;
  q(el, '[data-gray]').addEventListener('click', e => { gray = !gray; const f = gray ? 'grayscale(1)' : ''; q(el, '.swatches').style.filter = f; q(el, '[data-prev]').style.filter = f; e.currentTarget.textContent = gray ? '◑ Вернуть цвет' : '◐ Проверить в ч/б'; });
  q(el, '.swatches').addEventListener('click', e => { const s = e.target.closest('.sw'); if (!s) return; if (navigator.clipboard) navigator.clipboard.writeText(s.dataset.hex).catch(() => {}); toast('Скопировано: ' + s.dataset.hex); P().unlock('palette_copy'); });
  render();
},

/* ---------- Альберс ---------- */
albers(el){
  el.innerHTML = frame('Эксперимент Альберса', 'Какой из маленьких квадратов светлее? Ответь себе, потом нажми кнопку.', `<div class="albers"><div class="a1"><b></b></div><div class="a2"><b></b></div><span class="bridge"></span></div><div style="margin-top:14px"><button class="btn sm" data-t>👁 Показать правду</button></div>`);
  q(el, '[data-t]').addEventListener('click', e => { const a = q(el, '.albers'); a.classList.toggle('truth'); e.currentTarget.textContent = a.classList.contains('truth') ? '↺ Вернуть фон' : '👁 Показать правду'; });
},

/* ---------- Вёрстка абзаца ---------- */
typeplay(el){
  el.innerHTML = frame('Тренажёр · Вёрстка абзаца', 'Подбери параметры так, чтобы все подсказки стали зелёными.', `<div class="type-play"><div class="controls">
    <label>Шрифт <select data-f><option value="'Manrope',sans-serif">Manrope (гротеск)</option><option value="'PT Serif',serif">PT Serif (антиква)</option><option value="'Lora',serif">Lora (антиква)</option><option value="'Playfair Display',serif">Playfair Display (контрастная)</option><option value="'JetBrains Mono',monospace">JetBrains Mono (моно)</option><option value="'Unbounded',sans-serif">Unbounded (акцидентный)</option></select></label>
    <label>Кегль: <span data-v="size"></span><input type="range" data-i="size" min="11" max="28" value="13"></label>
    <label>Интерлиньяж: <span data-v="lh"></span><input type="range" data-i="lh" min="0.9" max="2.4" step="0.05" value="1.05"></label>
    <label>Длина строки: <span data-v="w"></span><input type="range" data-i="w" min="20" max="120" value="110"></label>
    <label>Трекинг: <span data-v="tr"></span><input type="range" data-i="tr" min="-0.06" max="0.2" step="0.01" value="0.08"></label>
  </div><div><div class="type-out"><p data-out>Хорошая типографика незаметна. Читатель не думает о шрифте, отступах и длине строки: он просто читает и понимает. Плохая типографика, наоборот, мешает на каждом шагу. Глаз теряет начало следующей строки, буквы слипаются или разваливаются, а абзац превращается в серую стену. Задача дизайнера — сделать так, чтобы текст сам вёл читателя от первого слова до последнего.</p></div><div class="verdicts" data-verd></div></div></div>`);
  const f = q(el, '[data-f]'), I = k => q(el, `[data-i="${k}"]`), V = (k, v) => q(el, `[data-v="${k}"]`).textContent = v;
  let won = false;
  function render(){
    const size = +I('size').value, lh = +I('lh').value, w = +I('w').value, tr = +I('tr').value;
    Object.assign(q(el, '[data-out]').style, { fontFamily:f.value, fontSize:size + 'px', lineHeight:lh, maxWidth:w + 'ch', letterSpacing:tr + 'em' });
    V('size', size + 'px'); V('lh', lh.toFixed(2)); V('w', '≈' + w + ' знаков'); V('tr', (tr > 0 ? '+' : '') + tr.toFixed(2) + 'em');
    const acc = /Unbounded|Playfair/.test(f.value);
    const v = [
      size < 15 ? ['bad','Кегль мелковат для экрана (нужно 16+)'] : size > 22 ? ['bad','Для основного текста крупновато'] : ['ok','Кегль удобный'],
      lh < 1.35 ? ['bad','Строки слиплись — увеличь интерлиньяж'] : lh > 1.85 ? ['bad','Строки разваливаются'] : ['ok','Интерлиньяж в норме'],
      w < 45 ? ['bad','Строка короткая — глаз скачет'] : w > 75 ? ['bad','Строка длинная — теряется начало следующей'] : ['ok','Длина строки 45–75'],
      tr > 0.04 ? ['bad','Слишком разрежено для текста'] : tr < -0.02 ? ['bad','Буквы слипаются'] : ['ok','Трекинг естественный'],
      acc ? ['bad','Этот шрифт лучше оставить для заголовков'] : ['ok','Шрифт подходит для текста'],
    ];
    q(el, '[data-verd]').innerHTML = v.map(([k, t]) => `<span class="verdict ${k}">${k === 'ok' ? '✓' : '✕'} ${t}</span>`).join('');
    if (!won && v.every(x => x[0] === 'ok')) { won = true; toast('🎉 Идеальный абзац!'); P().unlock('type_perfect'); }
  }
  [f, ...qa(el, '[data-i]')].forEach(i => i.addEventListener('input', render));
  render();
},

/* ---------- Модульная шкала ---------- */
scale(el){
  el.innerHTML = frame('Тренажёр · Модульная шкала', 'Размеры заголовков не берутся «на глаз»: базовый кегль умножают на один и тот же коэффициент.', `<div class="controls" style="grid-template-columns:1fr 1fr">
    <label>Базовый кегль: <span data-bv>16px</span><input type="range" data-b min="12" max="22" value="16"></label>
    <label>Коэффициент <select data-r><option value="1.125">1.125 · большая секунда</option><option value="1.2">1.2 · малая терция</option><option value="1.25" selected>1.25 · большая терция</option><option value="1.333">1.333 · чистая кварта</option><option value="1.5">1.5 · чистая квинта</option><option value="1.618">1.618 · золотое сечение</option></select></label></div><div class="scale-out" data-o></div>`);
  function render(){
    const base = +q(el, '[data-b]').value, r = +q(el, '[data-r]').value;
    q(el, '[data-bv]').textContent = base + 'px';
    q(el, '[data-o]').innerHTML = [['H1',5],['H2',4],['H3',3],['H4',2],['H5',1],['Текст',0],['Мелкий',-1]].map(([n, p]) => { const px = base * Math.pow(r, p); return `<div class="scale-row"><b>${n}</b><code>${px.toFixed(1)}px</code><span class="smp" style="font-size:${Math.min(px, 76)}px;${p <= 0 ? 'font-family:var(--text)' : ''}">Дизайн — это порядок</span></div>`; }).join('');
  }
  qa(el, '[data-b],[data-r]').forEach(i => i.addEventListener('input', render)); render();
},

/* ---------- Сетка ---------- */
grid(el){
  el.innerHTML = frame('Тренажёр · Порядок и хаос', 'Включи сетку и базовую линию, а потом посмотри, что будет без сетки.', `<div class="chips" style="margin-bottom:14px"><button class="chip" data-g="show">▥ Показать 12 колонок</button><button class="chip" data-g="base">☰ Базовая линия 8px</button><button class="chip" data-g="chaos">🌀 Без сетки</button></div>
    <div class="grid-demo"><div class="grid-overlay" aria-hidden="true">${'<i></i>'.repeat(12)}</div><div class="gd"><div class="g-nav"><i></i><i></i><i></i><i></i></div><div class="g-hero"><div class="l1"></div><div class="l2"></div><div class="l3"></div><div class="l3" style="width:65%"></div><div class="btnx"></div></div><div class="g-img"></div><div class="g-c"></div><div class="g-c"></div><div class="g-c"></div></div></div>`);
  const d = q(el, '.grid-demo');
  el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; d.classList.toggle(b.dataset.g); b.classList.toggle('on', d.classList.contains(b.dataset.g)); });
},

/* ---------- Контраст ---------- */
contrast(el){
  el.innerHTML = frame('Тренажёр · Проверка контраста', 'Подбери пару цветов, которая проходит хотя бы AA для обычного текста.', `<div class="contrast-tool"><div>
    <div class="cpick"><input type="color" data-fg value="#9b8fd6"><input type="text" data-fgt value="#9B8FD6" maxlength="7"> Текст</div>
    <div class="cpick"><input type="color" data-bg value="#ffffff"><input type="text" data-bgt value="#FFFFFF" maxlength="7"> Фон</div>
    <button class="btn sm" data-swap>⇅ Поменять</button><div class="ratio" data-r>—</div><div class="badges" data-bd></div></div>
    <div class="c-preview" data-p><div class="big">Заголовок карточки</div><div class="small">Обычный текст должен легко читаться даже на солнце и на старом мониторе.</div><span class="b">Кнопка действия</span></div></div>`);
  const fg = q(el, '[data-fg]'), bg = q(el, '[data-bg]'), fgt = q(el, '[data-fgt]'), bgt = q(el, '[data-bgt]');
  let ready = false;
  function render(){
    const a = fg.value.toUpperCase(), b = bg.value.toUpperCase(); fgt.value = a; bgt.value = b;
    const r = ratio(a, b), out = q(el, '[data-r]');
    out.textContent = r.toFixed(2) + ':1'; out.style.color = r >= 4.5 ? 'var(--green)' : r >= 3 ? 'var(--orange)' : 'var(--red)';
    q(el, '[data-bd]').innerHTML = [['AA текст', 4.5], ['AA крупный', 3], ['AAA текст', 7], ['AAA крупный', 4.5], ['UI-элементы', 3]].map(([n, t]) => `<span class="badge-c ${r >= t ? 'pass' : 'fail'}">${n} ${t}:1</span>`).join('');
    const p = q(el, '[data-p]'); p.style.background = b; p.style.color = a;
    if (ready && r >= 7) P().unlock('contrast_aaa'); ready = true;
  }
  const fromText = (t, c) => t.addEventListener('input', () => { let v = t.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (hex2rgb(v)) { c.value = v.toLowerCase(); render(); } });
  fromText(fgt, fg); fromText(bgt, bg);
  [fg, bg].forEach(i => i.addEventListener('input', render));
  q(el, '[data-swap]').addEventListener('click', () => { const t = fg.value; fg.value = bg.value; bg.value = t; render(); });
  render();
},

/* ---------- Двойной алмаз ---------- */
dd(el){
  const DD = [
    ['Исследуй · расширяем','Собираем факты: интервью, наблюдения, анализ конкурентов, референсы. Решения пока не придумываем.'],
    ['Определи · сужаем','Формулируем одну задачу: «Как помочь X сделать Y, чтобы Z?» Решаем, что важно, а что нет.'],
    ['Придумай · расширяем','Десятки быстрых эскизов, мудборды, варианты. Количество важнее качества, плохие идеи разрешены.'],
    ['Сделай · сужаем','Прототип, тест на людях, итерации, финальный макет и передача в работу.'],
  ];
  el.innerHTML = `<div class="widget dd"><div class="widget-title">Схема · Double Diamond</div><p class="widget-hint">Нажми на фазу, чтобы узнать, что в ней делать.</p>
    <svg viewBox="0 0 760 230"><polygon data-i="0" points="20,115 200,20 200,210" fill="#00A3B4"/><polygon data-i="1" points="200,20 380,115 200,210" fill="#FFC21A"/><polygon data-i="2" points="380,115 560,20 560,210" fill="#FF77B0"/><polygon data-i="3" points="560,20 740,115 560,210" fill="#7A5CFF"/>
    <text x="120" y="120" text-anchor="middle" fill="#16140F">Исследуй</text><text x="275" y="120" text-anchor="middle" fill="#16140F">Определи</text><text x="480" y="120" text-anchor="middle" fill="#16140F">Придумай</text><text x="640" y="120" text-anchor="middle" fill="#fff">Сделай</text></svg>
    <div class="dd-info"><b>Нажми на любую фазу</b>, чтобы узнать, что в ней делать.</div></div>`;
  q(el, 'svg').addEventListener('click', e => { const p = e.target.closest('polygon'); if (!p) return; qa(el, 'polygon').forEach(x => x.style.opacity = x === p ? 1 : .45); q(el, '.dd-info').innerHTML = `<b>${DD[+p.dataset.i][0]}.</b> ${DD[+p.dataset.i][1]}`; });
},
};
})();
