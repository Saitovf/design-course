/* =========================================================
   Курс 1 · Погружение: прогрессия, мастерская, игры, фокус
   Загружается ДО app.js и даёт ему window.Play
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const TODAY = fmtDate(new Date());
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- storage ---------------- */
const KEY = 'design-course-1-play';
const DRAFT = 'design-course-1-draft';
let S = { xp:0, ach:{}, once:{}, best:{}, played:{}, gallery:[], notes:{}, read:{}, daily:{}, streak:0, lastDay:null, focusDone:0, lessons:0 };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
function save(){
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Память браузера заполнена — удали пару работ из галереи'); }
}

/* ---------------- toast, float, confetti ---------------- */
let toastT;
function toast(msg, ms = 2000){
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
}
let floatOffset = 0;
function floatXP(n, why){
  const el = document.createElement('div');
  el.className = 'xp-float'; el.textContent = `+${n} XP${why ? ' · ' + why : ''}`;
  el.style.top = (74 + floatOffset) + 'px'; floatOffset = (floatOffset + 38) % 152;
  document.body.appendChild(el); setTimeout(() => el.remove(), 1700);
}
function confetti(n = 90){
  if (reduced) return;
  const cols = ['#E8432E','#FFC21A','#2350E0','#14A06B','#FF77B0','#7A5CFF','#FF8A1F','#00A3B4'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.className = 'confetti';
    s.style.left = rnd(0, 100) + 'vw';
    s.style.background = cols[i % cols.length];
    s.style.setProperty('--dx', rnd(-120, 120) + 'px');
    s.style.animationDuration = rnd(1.8, 3.4) + 's';
    s.style.animationDelay = rnd(0, .5) + 's';
    if (Math.random() < .4) s.style.borderRadius = '50%';
    document.body.appendChild(s); setTimeout(() => s.remove(), 4200);
  }
}
let audioCtx;
function beep(freqs = [660, 880, 1100]){
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = f; o.type = 'sine';
      g.gain.setValueAtTime(.0001, audioCtx.currentTime + i * .18);
      g.gain.exponentialRampToValueAtTime(.25, audioCtx.currentTime + i * .18 + .02);
      g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + i * .18 + .3);
      o.connect(g).connect(audioCtx.destination); o.start(audioCtx.currentTime + i * .18); o.stop(audioCtx.currentTime + i * .18 + .32);
    });
  } catch (e) {}
}

/* =========================================================
   ПРОГРЕССИЯ
   ========================================================= */
const LEVELS = [[0,'Новичок'],[100,'Наблюдатель'],[250,'Ученик'],[450,'Подмастерье'],[700,'Композитор'],[1000,'Колорист'],[1400,'Типограф'],[1900,'Дизайнер'],[2500,'Мастер'],[3300,'Легенда']];
function levelOf(xp){
  let i = 0; while (i < LEVELS.length - 1 && xp >= LEVELS[i + 1][0]) i++;
  const cur = LEVELS[i][0], next = LEVELS[i + 1] ? LEVELS[i + 1][0] : cur;
  return { n:i + 1, title:LEVELS[i][1], cur, next, pct: next > cur ? (xp - cur) / (next - cur) * 100 : 100, max: !LEVELS[i + 1] };
}

const ACH = [
  ['first_lesson','👣','Первый шаг','Пройди первый урок'],
  ['week1','📅','Первая неделя','Пройди 7 уроков'],
  ['half','🧭','Полпути','Пройди 14 уроков'],
  ['all_lessons','🎓','Выпускник','Пройди все 28 уроков'],
  ['quiz5','🧠','Знаток','5 мини-тестов уроков на 100%'],
  ['quiz_pass','📝','Отличник','8+ в итоговом тесте'],
  ['quiz_perfect','💯','Безупречно','10 из 10 в тесте'],
  ['rams_all','🃏','Рамсолог','Переверни все карточки Рамса'],
  ['crap_all','🪄','Реставратор','Почини афишу всеми 4 принципами'],
  ['palette_copy','🎨','Колорист','Скопируй цвет из генератора'],
  ['type_perfect','🔤','Типограф','Сверстай идеальный абзац'],
  ['contrast_aaa','🔍','Зоркий','Найди пару цветов уровня AAA'],
  ['first_draw','✏️','Первый штрих','Нарисуй что-нибудь в Мастерской'],
  ['gallery3','🖼️','Художник','Сохрани 3 работы в галерею'],
  ['challenge','⏱️','На время','Доведи задание с таймером до конца'],
  ['gamer','🕹️','Игрок','Сыграй во все мини-игры Игротеки'],
  ['puzzle','🧩','Пазл-мастер','Собери «Цветовой пазл» меньше чем за 40 ходов'],
  ['memory','🎴','Память дизайнера','Пройди «Мемори» на 80+ очков'],
  ['blitz','📚','Эрудит','12+ верных ответов в «Блице по курсу»'],
  ['sharp','🎯','Снайпер','90%+ в «Найди центр» или «Выровняй»'],
  ['eye15','🦅','Орлиный глаз','15+ уровней в «Цветовом глазе»'],
  ['match90','🎯','В яблочко','90%+ в «Подбери цвет»'],
  ['ab8','⚖️','Безупречный вкус','8 из 8 в «Что лучше?»'],
  ['sprint15','⚡','Спринтер','15+ очков в «Контраст-спринте»'],
  ['pixel10','📐','Пиксель-перфект','Пройди все 10 раундов'],
  ['books3','📚','Книжный червь','Отметь 3 книги прочитанными'],
  ['notes','📓','Дневник дизайнера','Заметки в 3 уроках'],
  ['focus1','🧘','Глубокое погружение','Заверши фокус-сессию'],
  ['daily','📅','Задание дня','Выполни задание дня'],
  ['streak3','🔥','Привычка','Заходи 3 дня подряд'],
  ['streak7','🌋','Неделя огня','7 дней подряд'],
  ['project','🚀','Кейс готов','Закрой весь чек-лист проекта'],
  ['reader5','📖','Читатель','Дочитай 5 глав в Читалке'],
  ['reader_book','🏅','Книга прочитана','Дочитай книгу целиком в Читалке'],
  ['track1','🧭','Карьерный старт','Пройди первое задание карьерного трека'],
  ['track_half','🛠','Полкейса','14 заданий карьерного трека'],
  ['track_done','💼','Готов к найму','Пройди весь карьерный трек'],
  ['portfolio','🌐','Портфолио собрано','Скачай сайт-портфолио из конструктора'],
  ['ready90','✅','Кейс на 90%','Набери 90%+ в проверке портфолио'],
];

function add(n, why){
  if (!n) return;
  const before = levelOf(S.xp).n;
  S.xp += Math.round(n); save(); renderHUD(); floatXP(Math.round(n), why);
  const after = levelOf(S.xp);
  if (after.n > before) { setTimeout(() => { confetti(); beep(); toast(`⬆ Новый уровень ${after.n}: «${after.title}»!`, 3000); }, 300); }
}
function unlock(id){
  if (S.ach[id]) return false;
  const a = ACH.find(x => x[0] === id); if (!a) return false;
  S.ach[id] = Date.now(); save();
  setTimeout(() => { toast(`🏆 Достижение: ${a[1]} ${a[2]}`, 2600); confetti(50); }, 200);
  add(50, 'Достижение');
  return true;
}
function once(key, n, why){ if (S.once[key]) return false; S.once[key] = 1; add(n, why); return true; }
function onLessons(n){
  S.lessons = n; save(); renderHUD();
  if (n >= 1) unlock('first_lesson');
  if (n >= 7) unlock('week1');
  if (n >= 14) unlock('half');
  if (n >= 28) unlock('all_lessons');
}
function onTrack(n){
  S.track = n; save(); renderHUD();
  if (n >= 1) unlock('track1');
  if (n >= 14) unlock('track_half');
  if (n >= 28) unlock('track_done');
}

/* streak */
if (S.lastDay !== TODAY) {
  const y = new Date(); y.setDate(y.getDate() - 1);
  S.streak = S.lastDay === fmtDate(y) ? S.streak + 1 : 1;
  S.lastDay = TODAY; save();
}

function plural(n, one, few, many){ const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? few : many; }

function renderHUD(){
  const L = levelOf(S.xp);
  const set = (id, v, prop = 'textContent') => { const el = document.getElementById(id); if (el) el[prop] = v; };
  set('navLvl', 'Ур. ' + L.n);
  const nb = $('#navXpBar'); if (nb) nb.style.width = L.pct + '%';
  set('navStreak', '🔥' + S.streak);
  set('lvlNum', L.n); set('lvlTitle', L.title);
  const lb = $('#lvlBar'); if (lb) lb.style.width = L.pct + '%';
  set('lvlXp', L.max ? `${S.xp} XP · максимальный уровень` : `${S.xp} / ${L.next} XP до «${LEVELS[L.n][1]}»`);
  set('streakNum', S.streak); set('streakWord', plural(S.streak, 'день подряд', 'дня подряд', 'дней подряд'));
  const row = $('#badgeRow');
  if (row) {
    const sorted = [...ACH].sort((a, b) => (S.ach[b[0]] ? 1 : 0) - (S.ach[a[0]] ? 1 : 0));
    row.innerHTML = sorted.slice(0, 9).map(a => `<span class="bdg${S.ach[a[0]] ? ' on' : ''}" title="${a[2]} — ${a[3]}">${a[1]}</span>`).join('')
      + `<span class="bdg on" style="background:var(--ink);color:var(--bg);font-size:12px;font-weight:800;width:auto;padding:0 8px">${Object.keys(S.ach).length}/${ACH.length}</span>`;
  }
}

/* ---------------- profile dialog ---------------- */
function openProfile(){
  const L = levelOf(S.xp), got = Object.keys(S.ach).length;
  const drawn = S.gallery.length, booksRead = Object.values(S.read || {}).filter(Boolean).length;
  $('#profIn').innerHTML = `
    <div class="prof-top">
      <div class="prof-lvl">${L.n}</div>
      <div>
        <span class="kicker" style="--c:var(--violet)">Профиль дизайнера</span>
        <h2 style="font-size:34px">${L.title}</h2>
        <div class="lvl-bar"><i style="width:${L.pct}%"></i></div>
        <small style="font-weight:700;color:var(--muted)">${L.max ? S.xp + ' XP — максимум!' : `${S.xp} XP · до уровня ${L.n + 1} осталось ${L.next - S.xp} XP`}</small>
      </div>
    </div>
    <div class="prof-stats">
      <div><b>${S.lessons}/28</b><span>уроков · трек ${S.track || 0}/28</span></div>
      <div><b>🔥 ${S.streak}</b><span>${plural(S.streak,'день','дня','дней')} подряд</span></div>
      <div><b>${booksRead}</b><span>книг прочитано</span></div>
      <div><b>${drawn}</b><span>работ в галерее</span></div>
      <div><b>${S.focusDone}</b><span>фокус-сессий</span></div>
    </div>
    <h3>🕹 Рекорды</h3>
    <div class="records">${GAMES.map(g => `<div>${g.icon} ${g.name}<b>${S.best[g.id] != null ? S.best[g.id] + g.unit : '—'}</b></div>`).join('')}</div>
    <h3>🏆 Достижения · ${got} из ${ACH.length}</h3>
    <div class="ach-grid">${ACH.map(a => `<div class="ach${S.ach[a[0]] ? ' on' : ''}"><span class="ai">${a[1]}</span><span><b>${a[2]}</b><span>${a[3]}</span></span></div>`).join('')}</div>
    <h3>Как получать опыт</h3>
    <p style="color:var(--muted);font-size:15px">Урок — 100 XP · достижение — 50 · тест — 150 · книга — 40 · задание дня — 60 · фокус-сессия — 40 · работа в галерею — 20 · игры — по результату (полный опыт за первую игру дня).</p>
    <div style="margin-top:22px;display:flex;justify-content:flex-end"><button class="btn sm" id="resetAll">⚠ Сбросить весь прогресс</button></div>`;
  $('#resetAll').addEventListener('click', () => {
    if (!confirm('Удалить весь прогресс: уроки, XP, достижения, рекорды, галерею и заметки? Это нельзя отменить.')) return;
    ['design-course-1', KEY, DRAFT].forEach(k => localStorage.removeItem(k));
    location.reload();
  });
  const d = $('#profDlg'); if (!d.open) d.showModal();
}
if ($('#xpPill')) $('#xpPill').addEventListener('click', openProfile);
if ($('#openProfile')) $('#openProfile').addEventListener('click', openProfile);

/* ---------------- daily challenge ---------------- */
const DAILY = [
  ['Цветовой глаз', 'Сыграй в «Цветовой глаз» и пройди 12 уровней. Тренирует различение оттенков.', 'game:eye'],
  ['Скетч за 3 минуты', 'Открой Мастерскую, возьми случайное задание и уложись в таймер.', '#studio'],
  ['Охота на гештальт', 'Найди на улице или в телефоне 3 примера закона близости и сфотографируй их.', 'lesson.html?d=4'],
  ['Палитра из окна', 'Сфотографируй вид из окна и извлеки из фото палитру в Adobe Color.', 'lesson.html?d=15'],
  ['Что лучше?', 'Пройди «Что лучше?» на 8 из 8 и прочитай все объяснения.', 'game:ab'],
  ['Кернинг', 'Сыграй один раунд The Kerning Game и набери 80+ баллов.', 'https://type.method.ac'],
  ['Повтори мастера', 'Выбери дизайнера в разделе «Люди» и перерисуй одну его работу в Мастерской.', '#people'],
  ['Контраст-спринт', 'Набери 12+ очков за 30 секунд в «Контраст-спринте».', 'game:sprint'],
  ['15 минут насмотренности', 'Сохрани 10 референсов и подпиши, почему нравится каждый.', '#tools'],
  ['Глава книги', 'Прочитай одну главу книги урока, на котором ты сейчас. Отметь, что запомнилось.', '#books'],
  ['Пиксель-перфект', 'Пройди «Пиксель-перфект» до 10-го раунда.', 'game:pixel'],
  ['Зеркальный орнамент', 'Включи «Зеркало» в Мастерской и нарисуй симметричный орнамент из 3 цветов.', '#studio'],
  ['Редизайн визитки', 'Переделай любую визитку или объявление по 4 принципам композиции.', 'lesson.html?d=9'],
  ['Подбери цвет', 'Набери в среднем 90%+ в «Подбери цвет».', 'game:match'],
  ['Сетка в журнале', 'Возьми журнал или сайт и найди его сетку: сколько колонок, какие поля?', 'lesson.html?d=22'],
  ['Ревизия интерфейса', 'Проверь любимое приложение по 10 эвристикам Нильсена. Найди 2 нарушения.', 'lesson.html?d=25'],
  ['Двери Нормана', 'Найди 3 неудобные вещи и опиши их словами Нормана: аффорданс, сигнификатор, обратная связь.', 'lesson.html?d=3'],
  ['Белое пространство', 'Найди тесный макет и удвой в нём все внешние отступы. Стало лучше?', 'lesson.html?d=12'],
];
(() => {
  if (!$('#dailyTitle')) return;
  const idx = Math.floor(new Date(TODAY + 'T00:00:00Z').getTime() / 864e5) % DAILY.length;
  const [t, d, target] = DAILY[idx];
  $('#dailyDate').textContent = new Date().toLocaleDateString('ru-RU', { day:'numeric', month:'long' });
  $('#dailyTitle').textContent = t; $('#dailyText').textContent = d;
  const go = $('#dailyGo');
  if (target.startsWith('game:')) { go.href = '#games'; go.dataset.game = target.slice(5); }
  else { go.href = target; if (target.startsWith('http')) { go.target = '_blank'; go.rel = 'noopener'; go.textContent = 'Открыть ↗'; } }
  const done = $('#dailyDone');
  const mark = () => { done.textContent = '✓ Выполнено сегодня'; done.disabled = true; done.style.background = 'var(--green)'; done.style.color = '#fff'; };
  if (S.daily[TODAY]) mark();
  done.addEventListener('click', () => {
    if (S.daily[TODAY]) return;
    S.daily[TODAY] = 1; save(); mark(); add(60, 'Задание дня'); unlock('daily'); confetti(60);
  });
})();

/* ---------------- ссылки на игры ---------------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-game]'); if (!g) return;
  e.preventDefault();
  if (!$('#arcade')) { location.href = 'index.html#game-' + g.dataset.game; return; }
  openGame(g.dataset.game); $('#games').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
});

/* ---------------- focus timer ---------------- */
(() => {
  if (!$('#focusFab')) return;
  const FAB_CLK = '<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const fab = $('#focusFab'), panel = $('#focusPanel'), timeEl = $('#focusTime'), startBtn = $('#focusStart');
  let mins = 25, left = mins * 60, end = 0, tick = null;
  const baseTitle = document.title;
  const show = () => { const m = Math.floor(left / 60), s = left % 60; timeEl.textContent = `${m}:${String(s).padStart(2, '0')}`; };
  const stop = () => { clearInterval(tick); tick = null; startBtn.textContent = '▶ Старт'; fab.classList.remove('run'); fab.innerHTML = FAB_CLK + '<span>' + (window.I18N ? I18N.t('Фокус') : 'Фокус') + '</span>'; document.title = baseTitle; };
  fab.addEventListener('click', () => panel.classList.toggle('on'));
  $('#focusMins').addEventListener('click', e => {
    const b = e.target.closest('[data-min]'); if (!b || tick) return;
    $$('#focusMins .chip').forEach(c => c.classList.toggle('on', c === b));
    mins = +b.dataset.min; left = mins * 60; show();
  });
  startBtn.addEventListener('click', () => {
    if (tick) { stop(); return; }
    end = Date.now() + left * 1000; startBtn.textContent = '⏸ Пауза'; fab.classList.add('run');
    tick = setInterval(() => {
      left = Math.max(0, Math.round((end - Date.now()) / 1000)); show();
      const txt = timeEl.textContent; fab.innerHTML = FAB_CLK + '<span data-noi18n>' + txt + '</span>'; document.title = `⏱ ${txt} · Фокус`;
      if (left <= 0) {
        stop(); beep([523, 659, 784, 1046]); confetti();
        S.focusDone++; save(); add(mins >= 25 ? 40 : 20, 'Фокус-сессия'); unlock('focus1');
        toast('🧘 Сессия завершена! Сделай перерыв 5 минут', 4000);
        left = mins * 60; show();
      }
    }, 250);
  });
  $('#focusReset').addEventListener('click', () => { stop(); left = mins * 60; show(); });
  show();
})();

/* =========================================================
   МАСТЕРСКАЯ
   ========================================================= */
(() => {
  if (!$('#canvas')) return;
  const cv = $('#canvas'), ctx = cv.getContext('2d', { willReadFrequently:true });
  const W = cv.width, H = cv.height;
  let tool = 'brush', color = '#16140F', size = 8, fill = false, mirror = false;
  const undoStack = [], redoStack = [];
  let drawing = false, last = null, start = null, snap = null, dirty = false, active = false;

  const blank = () => { ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); };
  blank();
  try {
    const d = localStorage.getItem(DRAFT);
    if (d) { const img = new Image(); img.onload = () => ctx.drawImage(img, 0, 0, W, H); img.src = d; }
  } catch (e) {}

  const snapshot = () => ctx.getImageData(0, 0, W, H);
  const pushUndo = () => { undoStack.push(snapshot()); if (undoStack.length > 12) undoStack.shift(); redoStack.length = 0; };
  function undo(){ if (!undoStack.length) return; redoStack.push(snapshot()); ctx.putImageData(undoStack.pop(), 0, 0); saveDraft(); }
  function redo(){ if (!redoStack.length) return; undoStack.push(snapshot()); ctx.putImageData(redoStack.pop(), 0, 0); saveDraft(); }
  let draftT;
  function saveDraft(){ clearTimeout(draftT); draftT = setTimeout(() => { try { localStorage.setItem(DRAFT, cv.toDataURL('image/jpeg', .85)); } catch (e) {} }, 700); }

  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const isShape = () => ['line','rect','circle','tri'].includes(tool);

  function style(){
    ctx.lineCap = tool === 'marker' ? 'square' : 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = tool === 'marker' ? 'multiply' : 'source-over';
    ctx.globalAlpha = tool === 'marker' ? .35 : 1;
    ctx.strokeStyle = ctx.fillStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? size * 2.5 : tool === 'marker' ? size * 2.2 : size;
  }
  function seg(a, b){
    style();
    const draw = (p, q) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    draw(a, b); if (mirror) draw([W - a[0], a[1]], [W - b[0], b[1]]);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function shape(a, b, shift){
    style(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    let [x1, y1] = a, [x2, y2] = b;
    if (shift) {
      if (tool === 'line') {
        const ang = Math.round(Math.atan2(y2 - y1, x2 - x1) / (Math.PI / 4)) * Math.PI / 4, len = Math.hypot(x2 - x1, y2 - y1);
        x2 = x1 + Math.cos(ang) * len; y2 = y1 + Math.sin(ang) * len;
      } else { const d = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); x2 = x1 + Math.sign(x2 - x1 || 1) * d; y2 = y1 + Math.sign(y2 - y1 || 1) * d; }
    }
    const paths = [[x1, y1, x2, y2]]; if (mirror) paths.push([W - x1, y1, W - x2, y2]);
    paths.forEach(([a1, b1, a2, b2]) => {
      ctx.beginPath();
      const x = Math.min(a1, a2), y = Math.min(b1, b2), w = Math.abs(a2 - a1), h = Math.abs(b2 - b1);
      if (tool === 'line') { ctx.moveTo(a1, b1); ctx.lineTo(a2, b2); ctx.stroke(); return; }
      if (tool === 'rect') ctx.rect(x, y, w, h);
      if (tool === 'circle') ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      if (tool === 'tri') { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); }
      if (fill) ctx.fill(); ctx.stroke();
    });
  }

  cv.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    cv.setPointerCapture(e.pointerId); drawing = true; active = true; pushUndo();
    start = last = pos(e);
    if (isShape()) snap = snapshot(); else seg(last, [last[0] + .1, last[1] + .1]);
  });
  cv.addEventListener('pointermove', e => {
    if (!drawing) return;
    if (isShape()) { ctx.putImageData(snap, 0, 0); shape(start, pos(e), e.shiftKey); return; }
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (evs.length ? evs : [e]).forEach(ev => { const p = pos(ev); seg(last, p); last = p; });
  });
  const endStroke = () => {
    if (!drawing) return; drawing = false; snap = null; saveDraft();
    if (!dirty) { dirty = true; unlock('first_draw'); }
    chDirty = true;
  };
  cv.addEventListener('pointerup', endStroke); cv.addEventListener('pointercancel', endStroke);
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#studio')) active = false; });
  document.addEventListener('keydown', e => {
    if (!active || e.target.matches('input,textarea,select')) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'я')) { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    if ((e.ctrlKey || e.metaKey) && (k === 'y' || k === 'н')) { e.preventDefault(); redo(); }
  });

  // toolbar
  $('#toolbar').addEventListener('click', e => {
    const b = e.target.closest('[data-tool]'); if (!b) return;
    tool = b.dataset.tool; $$('#toolbar [data-tool]').forEach(x => x.classList.toggle('on', x === b));
  });
  $('#undoBtn').addEventListener('click', undo);
  $('#redoBtn').addEventListener('click', redo);
  $('#clearBtn').addEventListener('click', () => { pushUndo(); blank(); saveDraft(); toast('Холст очищен · Ctrl+Z, чтобы вернуть'); });

  // size
  const sizeEl = $('#brushSize');
  const showSize = () => { size = +sizeEl.value; $('#sizeVal').textContent = size; const d = Math.max(3, Math.min(24, size / 2.4)); Object.assign($('#sizeDot').style, { width:d + 'px', height:d + 'px', background:color }); };
  sizeEl.addEventListener('input', showSize);

  // overlays + toggles
  $$('[data-ov]').forEach(b => b.addEventListener('click', () => { const o = document.getElementById(b.dataset.ov); o.classList.toggle('on'); b.classList.toggle('on', o.classList.contains('on')); }));
  $('#mirrorBtn').addEventListener('click', e => { mirror = !mirror; e.currentTarget.classList.toggle('on', mirror); $('#ovMirror').classList.toggle('on', mirror); });
  $('#fillBtn').addEventListener('click', e => { fill = !fill; e.currentTarget.classList.toggle('on', fill); });

  // palette
  let palette = ['#16140F','#5E5A52','#FFFFFF','#E8432E','#FF8A1F','#FFC21A','#14A06B','#00A3B4','#2350E0','#7A5CFF','#FF77B0','#8E7F6C'];
  function renderPalette(){
    $('#palette').innerHTML = palette.map(c => `<button class="pal${c.toUpperCase() === color.toUpperCase() ? ' on' : ''}" style="background:${c}" data-c="${c}" title="${c}"></button>`).join('');
  }
  function setColor(c){ color = c; renderPalette(); showSize(); if (tool === 'eraser') { tool = 'brush'; $$('#toolbar [data-tool]').forEach(x => x.classList.toggle('on', x.dataset.tool === 'brush')); } }
  $('#palette').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setColor(b.dataset.c); });
  $('#customColor').addEventListener('input', e => setColor(e.target.value));
  $('#palFromLesson').addEventListener('click', () => {
    let hexes = [];
    try { hexes = JSON.parse(localStorage.getItem('design-course-1-palette') || '[]'); } catch (e) {}
    if (!hexes.length) { toast('Сначала собери палитру в генераторе гармоний (день 16)', 3000); return; }
    palette = ['#16140F', '#FFFFFF', ...hexes, ...palette.slice(3)].filter((c, i, a) => a.indexOf(c) === i).slice(0, 12);
    renderPalette(); toast('🎨 Палитра из генератора загружена');
  });
  renderPalette(); showSize();

  // download / gallery
  $('#downloadBtn').addEventListener('click', () => {
    cv.toBlob(b => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `eskiz-${TODAY}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
  });
  function renderGallery(){
    $('#gallery').innerHTML = S.gallery.length
      ? S.gallery.map((g, i) => `<figure><img src="${g.img}" alt="Работа ${i + 1}" title="${new Date(g.t).toLocaleDateString('ru-RU')} · нажми, чтобы открыть на холсте"><button data-del="${i}" title="Удалить">✕</button></figure>`).join('')
      : '<span class="gallery-empty">Пока пусто. Нарисуй и нажми «В галерею».</span>';
  }
  $('#saveGal').addEventListener('click', () => {
    const t = document.createElement('canvas'); t.width = 600; t.height = 400;
    t.getContext('2d').drawImage(cv, 0, 0, 600, 400);
    S.gallery.unshift({ img:t.toDataURL('image/jpeg', .8), t:Date.now() });
    S.gallery = S.gallery.slice(0, 9); save(); renderGallery();
    add(20, 'Работа в галерее'); toast('🖼 Сохранено в галерею');
    if (S.gallery.length >= 3) unlock('gallery3');
  });
  $('#gallery').addEventListener('click', e => {
    const d = e.target.closest('[data-del]');
    if (d) { S.gallery.splice(+d.dataset.del, 1); save(); renderGallery(); return; }
    const img = e.target.closest('img');
    if (img) { pushUndo(); const im = new Image(); im.onload = () => { blank(); ctx.drawImage(im, 0, 0, W, H); saveDraft(); }; im.src = img.src; toast('Работа открыта на холсте'); }
  });
  renderGallery();

  // timed challenges
  const CH = [
    'Асимметричный баланс: один большой круг уравновесь тремя маленькими квадратами.',
    'Закон близости: 12 одинаковых точек, которые читаются как 3 группы.',
    'Только 3 цвета: плакат «Лето» из геометрических фигур.',
    'Включи 12 колонок и набросай первый экран сайта кофейни.',
    '5 вариантов логотипа из одной буквы твоего имени.',
    'Фигура и фон: спрячь стрелку в пустом пространстве между фигурами.',
    'Зеркало: симметричный орнамент или бабочка из простых форм.',
    'Нарисуй дверь, которая сама подсказывает «толкай».',
    'Включи сетку третей и размести главный объект на пересечении линий.',
    'Ритм: ряд из 7 фигур, где одна выбивается — контраст в повторе.',
    'Монохром: композиция в оттенках одного цвета (маркер помогает).',
    'Пиктограмма «кафе» в стиле Отла Айхера: только линии одной толщины.',
    'Иерархия: схема афиши — что будет самым крупным, средним, мелким?',
    'Плакат в духе Лисицкого: красный клин, белый круг, диагональ.',
    'Иконка приложения «Погода» из 2–3 фигур.',
  ];
  let chMins = 3, chLeft = 180, chTick = null, chDirty = false;
  const chShow = () => { $('#chTimer').textContent = `${Math.floor(chLeft / 60)}:${String(chLeft % 60).padStart(2, '0')}`; };
  const chStop = () => { clearInterval(chTick); chTick = null; $('#chStart').textContent = '▶ Старт'; $('#chTimer').classList.remove('run'); };
  $('#chNew').addEventListener('click', () => { $('#chText').textContent = pick(CH); $('#chText').dataset.picked = '1'; chStop(); chLeft = chMins * 60; chShow(); });
  $('#chMins').addEventListener('click', e => {
    const b = e.target.closest('[data-min]'); if (!b || chTick) return;
    $$('#chMins .chip').forEach(c => c.classList.toggle('on', c === b)); chMins = +b.dataset.min; chLeft = chMins * 60; chShow();
  });
  $('#chStart').addEventListener('click', () => {
    if (chTick) { chStop(); return; }
    if (!$('#chText').dataset.picked) { $('#chText').textContent = pick(CH); $('#chText').dataset.picked = '1'; } // флаг, а не текст: подпись бывает и на казахском
    chDirty = false;
    const end = Date.now() + chLeft * 1000; $('#chStart').textContent = '⏸ Пауза'; $('#chTimer').classList.add('run');
    chTick = setInterval(() => {
      chLeft = Math.max(0, Math.round((end - Date.now()) / 1000)); chShow();
      if (chLeft <= 0) {
        chStop(); beep(); chLeft = chMins * 60; chShow();
        if (chDirty) { add(25, 'Скетч на время'); unlock('challenge'); confetti(50); toast('⏰ Время! Сохрани работу в галерею', 3000); }
        else toast('⏰ Время вышло, а холст пуст. Попробуй ещё раз!', 3000);
      }
    }, 250);
  });
})();

/* =========================================================
   ИГРОТЕКА
   ========================================================= */
const GAMES = [
  { id:'eye',    icon:'👁', name:'Цветовой глаз',   unit:' ур.', desc:'Найди квадрат чуть другого оттенка. 45 секунд: сетка растёт, разница тает. Ошибка — минус 3 секунды.' },
  { id:'match',  icon:'🎯', name:'Подбери цвет',    unit:'%',    desc:'Повтори цвет-образец ползунками тона, насыщенности и светлоты. 5 раундов, точность считается по восприятию глаза (ΔE).' },
  { id:'ab',     icon:'⚖️', name:'Что лучше?',      unit:'/8',   desc:'Два варианта интерфейса — один сделан по правилам курса. Выбери лучший и узнай почему.' },
  { id:'sprint', icon:'⚡', name:'Контраст-спринт', unit:' очк.',desc:'30 секунд: проходит ли текст стандарт WCAG AA (4,5:1)? Отвечай кнопками или стрелками ← →.' },
  { id:'pixel',  icon:'📐', name:'Пиксель-перфект', unit:'/10',  desc:'Один из блоков сдвинут на пару пикселей. Найди его. 10 раундов, 3 жизни, сдвиг всё меньше.' },
];
const XP_RATE = { eye:4, match:.5, ab:8, sprint:3, pixel:6 };
const ACH_OF = { eye:[15,'eye15'], match:[90,'match90'], ab:[8,'ab8'], sprint:[15,'sprint15'], pixel:[10,'pixel10'] };
let curGame = 'eye', cleanup = null;
const arcade = $('#arcade');

function renderTabs(){
  $('#arcadeTabs').innerHTML = GAMES.map(g => `<button class="atab${g.id === curGame ? ' on' : ''}" data-tab="${g.id}"><span class="ic">${g.icon}</span><span>${g.cat ? `<span class="cat">${g.cat}</span>` : ''}<b>${g.name}</b><small>${S.best[g.id] != null ? 'рекорд: ' + S.best[g.id] + g.unit : 'ещё не играл'}</small></span></button>`).join('');
}
if (arcade) $('#arcadeTabs').addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (t) openGame(t.dataset.tab); });

function openGame(id, result){
  if (!arcade) return;
  if (cleanup) { cleanup(); cleanup = null; }
  curGame = id; renderTabs();
  const g = GAMES.find(x => x.id === id);
  const best = S.best[id];
  arcade.innerHTML = `<div class="game-start">
    <div class="emoji">${g.icon}</div>
    <h3>${result ? result.title : g.name}</h3>
    <p>${result ? result.text : g.desc}</p>
    ${result && result.record ? '<span class="rec newrec">🎉 Новый рекорд!</span>' : best != null ? `<span class="rec">Рекорд: ${best}${g.unit}</span>` : ''}
    ${result && result.xp ? `<span class="rec" style="background:var(--violet);color:#fff">+${result.xp} XP</span>` : ''}
    <button class="btn btn-blue" id="gStart">${result ? '↺ Ещё раз' : '▶ Играть'}</button>
  </div>`;
  $('#gStart').addEventListener('click', () => RUN[id]());
}

function finish(id, score, title, text){
  const g = GAMES.find(x => x.id === id);
  const prev = S.best[id];
  const record = prev == null || score > prev;
  if (record) S.best[id] = score;
  const firstToday = S.played[id] !== TODAY;
  S.played[id] = TODAY; save();
  const xp = Math.round(score * XP_RATE[id] * (firstToday ? 1 : .35));
  if (xp > 0) add(xp, g.name);
  const ac = ACH_OF[id]; if (ac && score >= ac[0]) unlock(ac[1]);
  if (GAMES.every(x => S.played[x.id])) unlock('gamer');
  if (record && prev != null) confetti(60);
  openGame(id, { title, text, record: record && prev != null, xp });
}
const head = (g, stats) => `<div class="game-head"><h3>${g.icon} ${g.name}</h3><div class="game-stats">${stats}</div></div>`;

/* ---- colour helpers ---- */
function hslRgb(h, s, l){
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
}
const rgbHex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
function lumRgb(c){ const v = c.map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
const contrast = (a, b) => { const [x, y] = [lumRgb(a), lumRgb(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
function rgbLab(c){
  let [r, g, b] = c.map(v => { v /= 255; return v > .04045 ? Math.pow((v + .055) / 1.055, 2.4) : v / 12.92; });
  let x = (r * .4124 + g * .3576 + b * .1805) / .95047, y = r * .2126 + g * .7152 + b * .0722, z = (r * .0193 + g * .1192 + b * .9505) / 1.08883;
  [x, y, z] = [x, y, z].map(v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const deltaE = (a, b) => { const p = rgbLab(a), q = rgbLab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

/* ---- games ---- */
const RUN = {
  /* 1. Цветовой глаз */
  eye(){
    const g = GAMES[0]; let level = 1, time = 45;
    arcade.innerHTML = head(g, `<span class="gs">Уровень <b id="eL">1</b></span><span class="gs">⏱ <b id="eT">45</b> с</span>`) + `<div class="eye-grid" id="eyeGrid"></div><div class="game-msg" id="gMsg">Найди отличающийся квадрат</div>`;
    const grid = $('#eyeGrid');
    const tick = setInterval(() => { time--; $('#eT').textContent = time; if (time <= 0) over(); }, 1000);
    cleanup = () => clearInterval(tick);
    function round(){
      const n = Math.min(8, 2 + Math.floor(level / 2));
      const diff = Math.max(2.5, 24 - level * 1.5);
      const h = ri(0, 359), s = ri(35, 85), l = ri(32, 68);
      const l2 = l + diff > 90 ? l - diff : l + (Math.random() < .5 && l - diff > 10 ? -diff : diff);
      const odd = ri(0, n * n - 1);
      grid.style.gridTemplateColumns = `repeat(${n},1fr)`;
      grid.innerHTML = Array.from({ length:n * n }, (_, i) => `<button style="background:hsl(${h} ${s}% ${i === odd ? l2 : l}%)" data-odd="${i === odd ? 1 : 0}" aria-label="квадрат"></button>`).join('');
    }
    grid.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.odd === '1') { level++; $('#eL').textContent = level; $('#gMsg').textContent = pick(['Отлично!','Есть!','Зоркий глаз!','Так держать!']); $('#gMsg').className = 'game-msg good'; round(); }
      else { time = Math.max(0, time - 3); $('#eT').textContent = time; $('#gMsg').textContent = 'Мимо! −3 секунды'; $('#gMsg').className = 'game-msg bad'; grid.classList.remove('shake'); void grid.offsetWidth; grid.classList.add('shake'); if (time <= 0) over(); }
    });
    function over(){ cleanup(); cleanup = null; const sc = level - 1; finish('eye', sc, `${sc} ${plural(sc, 'уровень', 'уровня', 'уровней')}`, sc >= 20 ? 'Глаз колориста! Ты различаешь разницу в 2–3% светлоты.' : sc >= 12 ? 'Очень хорошо. Профессионалы стабильно проходят 15+.' : 'Тренируйся каждый день по минуте — глаз быстро привыкает.'); }
    round();
  },

  /* 2. Подбери цвет */
  match(){
    const g = GAMES[1]; let roundN = 0; const scores = [];
    function round(){
      roundN++;
      const target = hslRgb(ri(0, 359), ri(30, 90), ri(25, 75));
      arcade.innerHTML = head(g, `<span class="gs">Раунд <b>${roundN}</b>/5</span><span class="gs">Средняя <b>${scores.length ? Math.round(scores.reduce((a, b) => a + b) / scores.length) : '—'}</b>%</span>`) +
        `<div class="match"><div class="swatch-big" style="background:${rgbHex(target)}"><span>Образец</span></div><div class="swatch-big" id="mYou"><span>Твой цвет</span></div></div>
         <div class="match-ctrl">
           <label>Тон <input type="range" id="mH" min="0" max="359" value="${ri(0, 359)}"><span id="mHv"></span></label>
           <label>Насыщенность <input type="range" id="mS" min="0" max="100" value="50"><span id="mSv"></span></label>
           <label>Светлота <input type="range" id="mL" min="0" max="100" value="50"><span id="mLv"></span></label>
         </div>
         <div style="text-align:center;margin-top:18px"><button class="btn btn-blue" id="mCheck">✓ Проверить</button></div>
         <div class="game-msg" id="gMsg"></div>`;
      const you = () => hslRgb(+$('#mH').value, +$('#mS').value, +$('#mL').value);
      const upd = () => { $('#mYou').style.background = rgbHex(you()); $('#mHv').textContent = $('#mH').value + '°'; $('#mSv').textContent = $('#mS').value + '%'; $('#mLv').textContent = $('#mL').value + '%'; };
      ['mH','mS','mL'].forEach(id => $('#' + id).addEventListener('input', upd)); upd();
      $('#mCheck').addEventListener('click', () => {
        const dE = deltaE(target, you()), sc = Math.max(0, Math.round(100 - dE * 2.5));
        scores.push(sc);
        $('#gMsg').innerHTML = `${sc >= 90 ? '🎯 Почти идеально!' : sc >= 75 ? '👍 Близко!' : '🤔 Далековато'} Точность <b>${sc}%</b> · образец ${rgbHex(target)}, твой ${rgbHex(you())}`;
        $('#gMsg').className = 'game-msg ' + (sc >= 75 ? 'good' : 'bad');
        $$('.match-ctrl input').forEach(i => i.disabled = true);
        const btn = $('#mCheck'); btn.textContent = roundN < 5 ? 'Дальше →' : 'Итог →';
        btn.replaceWith(btn.cloneNode(true));
        $('#mCheck').addEventListener('click', () => {
          if (roundN < 5) round();
          else { const avg = Math.round(scores.reduce((a, b) => a + b) / scores.length); finish('match', avg, `Точность ${avg}%`, avg >= 90 ? 'Ты чувствуешь цвет как профи.' : 'Совет: сначала поймай светлоту, потом тон, и только в конце насыщенность.'); }
        });
      });
    }
    round();
  },

  /* 3. Что лучше? */
  ab(){
    const g = GAMES[2];
    const card = (inner, extra = '') => `<div style="background:#fff;border:2px solid #16140F;border-radius:14px;padding:18px;font-family:Manrope,sans-serif;color:#16140F;${extra}">${inner}</div>`;
    const R = [
      { topic:'Контраст',
        bad: card(`<div style="font-weight:800;font-size:18px;color:#B9B4AA">Курс по цвету</div><p style="font-size:13px;color:#CFCAC0;margin:6px 0 14px">Научись собирать палитры за 4 недели.</p><span style="display:inline-block;background:#FFE58A;color:#fff;padding:8px 16px;border-radius:999px;font-weight:800;font-size:13px">Записаться</span>`),
        good: card(`<div style="font-weight:800;font-size:18px">Курс по цвету</div><p style="font-size:13px;color:#5E5A52;margin:6px 0 14px">Научись собирать палитры за 4 недели.</p><span style="display:inline-block;background:#2350E0;color:#fff;padding:8px 16px;border-radius:999px;font-weight:800;font-size:13px">Записаться</span>`),
        why:'Бледно-серый текст и белые буквы на светло-жёлтом не проходят контраст 4,5:1 — их трудно прочитать, особенно на солнце.' },
      { topic:'Выравнивание',
        bad: card(`<div style="font-weight:800;font-size:17px;text-align:center">Мастер-класс</div><p style="font-size:13px;color:#5E5A52;margin:8px 0;text-align:left">Суббота, 12:00 · Студия на Лесной</p><p style="font-size:13px;text-align:right;margin:0 0 12px">Свободных мест: 6</p><div style="text-align:center"><span style="display:inline-block;background:#16140F;color:#fff;padding:7px 14px;border-radius:8px;font-size:13px;font-weight:700">Хочу</span></div>`),
        good: card(`<div style="font-weight:800;font-size:17px">Мастер-класс</div><p style="font-size:13px;color:#5E5A52;margin:8px 0">Суббота, 12:00 · Студия на Лесной</p><p style="font-size:13px;margin:0 0 12px">Свободных мест: 6</p><span style="display:inline-block;background:#16140F;color:#fff;padding:7px 14px;border-radius:8px;font-size:13px;font-weight:700">Хочу</span>`),
        why:'Когда всё стоит на одной левой линии, глаз читает карточку сверху вниз без скачков. Смешанная выключка выглядит случайной.' },
      { topic:'Близость',
        bad: card(`<div style="font-size:12px;font-weight:700">Имя</div><div style="height:12px"></div><div style="border:2px solid #CFCAC0;border-radius:8px;height:32px"></div><div style="height:12px"></div><div style="font-size:12px;font-weight:700">Почта</div><div style="height:12px"></div><div style="border:2px solid #CFCAC0;border-radius:8px;height:32px"></div>`),
        good: card(`<div style="font-size:12px;font-weight:700">Имя</div><div style="height:4px"></div><div style="border:2px solid #CFCAC0;border-radius:8px;height:32px"></div><div style="height:20px"></div><div style="font-size:12px;font-weight:700">Почта</div><div style="height:4px"></div><div style="border:2px solid #CFCAC0;border-radius:8px;height:32px"></div>`),
        why:'Подпись должна стоять ближе к своему полю, чем к соседнему. При равных отступах непонятно, к какому полю относится «Почта».' },
      { topic:'Иерархия',
        bad: card(`<div style="font-size:14px">Новая коллекция</div><div style="font-size:14px">Весна 2027</div><div style="font-size:14px">Скидка 20% до воскресенья</div><div style="font-size:14px">Смотреть каталог</div>`),
        good: card(`<div style="font-size:12px;font-weight:800;color:#E8432E;letter-spacing:.06em">ВЕСНА 2027</div><div style="font-size:24px;font-weight:800;line-height:1.1;margin:4px 0 6px">Новая коллекция</div><div style="font-size:13px;color:#5E5A52;margin-bottom:12px">Скидка 20% до воскресенья</div><span style="font-size:13px;font-weight:800;border-bottom:2px solid #16140F">Смотреть каталог →</span>`),
        why:'У всех строк одинаковый вес, поэтому неясно, что главное. Размер, насыщенность и цвет создают порядок чтения.' },
      { topic:'Цвет',
        bad: card(`<div style="font-weight:800;font-size:17px;color:#7A5CFF">Мой профиль</div><div style="margin:8px 0;display:flex;gap:6px"><span style="background:#FF77B0;color:#fff;border-radius:999px;padding:2px 8px;font-size:11px">дизайн</span><span style="background:#14A06B;color:#fff;border-radius:999px;padding:2px 8px;font-size:11px">цвет</span><span style="background:#FF8A1F;color:#fff;border-radius:999px;padding:2px 8px;font-size:11px">шрифт</span></div><span style="color:#00A3B4;font-size:13px;font-weight:700">Редактировать</span> · <span style="color:#E8432E;font-size:13px;font-weight:700">Выйти</span>`),
        good: card(`<div style="font-weight:800;font-size:17px">Мой профиль</div><div style="margin:8px 0;display:flex;gap:6px"><span style="background:#EEF2FF;color:#2350E0;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700">дизайн</span><span style="background:#EEF2FF;color:#2350E0;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700">цвет</span><span style="background:#EEF2FF;color:#2350E0;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700">шрифт</span></div><span style="color:#2350E0;font-size:13px;font-weight:700">Редактировать</span> · <span style="color:#5E5A52;font-size:13px">Выйти</span>`),
        why:'Шесть акцентных цветов спорят друг с другом. Один акцент на нейтральной основе (60·30·10) выглядит спокойнее и профессиональнее.' },
      { topic:'Читаемость',
        bad: card(`<p style="font-size:11px;line-height:1.05;margin:0;letter-spacing:.06em">Хорошая типографика незаметна: читатель просто читает и понимает. Плохая мешает на каждом шагу — буквы слипаются, строки сливаются, глаз теряет место.</p>`),
        good: card(`<p style="font-size:14px;line-height:1.55;margin:0">Хорошая типографика незаметна: читатель просто читает и понимает. Плохая мешает на каждом шагу — буквы слипаются, строки сливаются, глаз теряет место.</p>`),
        why:'Кегль 11 px, интерлиньяж 1,05 и разреженный трекинг утомляют глаз. Для экранного текста нужно 14–18 px и интерлиньяж 1,4–1,6.' },
      { topic:'Кнопки',
        bad: card(`<div style="font-weight:800;font-size:16px;margin-bottom:12px">Удалить проект?</div><div style="display:flex;gap:8px"><span style="flex:1;text-align:center;background:#2350E0;color:#fff;padding:9px;border-radius:10px;font-weight:800;font-size:13px">Удалить</span><span style="flex:1;text-align:center;background:#2350E0;color:#fff;padding:9px;border-radius:10px;font-weight:800;font-size:13px">Отмена</span></div>`),
        good: card(`<div style="font-weight:800;font-size:16px;margin-bottom:12px">Удалить проект?</div><div style="display:flex;gap:8px"><span style="flex:1;text-align:center;border:2px solid #16140F;padding:7px;border-radius:10px;font-weight:800;font-size:13px">Отмена</span><span style="flex:1;text-align:center;background:#E8432E;color:#fff;padding:9px;border-radius:10px;font-weight:800;font-size:13px">Удалить</span></div>`),
        why:'Одинаковые кнопки не показывают, какое действие главное. Опасное действие выделяют цветом, второстепенное делают контурным.' },
      { topic:'Шрифты',
        bad: card(`<div style="font-family:Unbounded;font-weight:800;font-size:18px">Кофейня «Зерно»</div><div style="font-family:'Playfair Display';font-style:italic;font-size:15px;margin:4px 0">Обжариваем каждый день</div><p style="font-family:'JetBrains Mono';font-size:12px;margin:6px 0 10px">Открыто с 8:00 до 22:00</p><span style="font-family:Georgia;font-size:13px;text-decoration:underline">Меню</span>`),
        good: card(`<div style="font-family:Unbounded;font-weight:800;font-size:18px">Кофейня «Зерно»</div><div style="font-size:15px;font-weight:700;margin:4px 0">Обжариваем каждый день</div><p style="font-size:13px;color:#5E5A52;margin:6px 0 10px">Открыто с 8:00 до 22:00</p><span style="font-size:13px;font-weight:800;border-bottom:2px solid #16140F">Меню →</span>`),
        why:'Четыре разных шрифта создают шум. Акцидентный шрифт для заголовка плюс одно спокойное семейство для остального — классическая пара.' },
    ];
    const rounds = shuffle(R); let i = 0, score = 0;
    function round(){
      const r = rounds[i], goodLeft = Math.random() < .5;
      arcade.innerHTML = head(g, `<span class="gs">Раунд <b>${i + 1}</b>/${rounds.length}</span><span class="gs">Тема: <b>${r.topic}</b></span><span class="gs">✓ <b>${score}</b></span>`) +
        `<div class="ab"><button class="ab-opt" data-good="${goodLeft ? 1 : 0}"><span class="lbl">A</span><div class="ab-stage">${goodLeft ? r.good : r.bad}</div></button>
         <button class="ab-opt" data-good="${goodLeft ? 0 : 1}"><span class="lbl">B</span><div class="ab-stage">${goodLeft ? r.bad : r.good}</div></button></div>
         <div class="ab-why" id="abWhy"><span id="abTxt"></span><button class="btn sm btn-blue" id="abNext">${i + 1 < rounds.length ? 'Дальше →' : 'Итог →'}</button></div>`;
      $$('.ab-opt').forEach(o => o.addEventListener('click', () => {
        const ok = o.dataset.good === '1'; if (ok) score++;
        $$('.ab-opt').forEach(x => { x.disabled = true; x.classList.add(x.dataset.good === '1' ? 'right' : 'wrong'); });
        $('#abTxt').innerHTML = `<b>${ok ? '✓ Верно!' : '✕ Не совсем.'}</b> ${r.why}`;
        $('#abWhy').classList.add('on');
        $('#abNext').addEventListener('click', () => { i++; if (i < rounds.length) round(); else finish('ab', score, `${score} из ${rounds.length}`, score === rounds.length ? 'Безупречный вкус — ты видишь все принципы курса.' : 'Перечитай объяснения ошибок: каждое — отдельное правило из уроков 3, 4, 5 и 7.'); });
      }));
    }
    round();
  },

  /* 4. Контраст-спринт */
  sprint(){
    const g = GAMES[3]; let time = 30, score = 0, miss = 0, cur = null;
    arcade.innerHTML = head(g, `<span class="gs">⏱ <b id="sT">30</b> с</span><span class="gs">✓ <b id="sS">0</b></span><span class="gs">✕ <b id="sM">0</b></span>`) +
      `<div class="sprint-card" id="sCard"><div class="t1">Читается ли текст?</div><div class="t2">Проходит ли пара цветов 4,5:1</div></div>
       <div class="big-btns"><button class="btn" id="sYes" style="background:var(--green);color:#fff">✓ Проходит AA <span class="kbd">←</span></button><button class="btn" id="sNo" style="background:var(--red);color:#fff">✕ Не проходит <span class="kbd">→</span></button></div>
       <div class="game-msg" id="gMsg">Доверяй глазу, а не цвету</div>`;
    function next(){
      const wantPass = Math.random() < .5; let fg, bg, r, guard = 0;
      do {
        bg = hslRgb(ri(0, 359), ri(0, 90), ri(5, 95));
        fg = hslRgb(ri(0, 359), ri(0, 90), ri(5, 95));
        r = contrast(fg, bg); guard++;
      } while (guard < 400 && ((r >= 4.5) !== wantPass || Math.abs(r - 4.5) < .6 || r < 1.4));
      cur = r;
      const c = $('#sCard'); c.style.background = rgbHex(bg); c.style.color = rgbHex(fg);
    }
    function answer(yes){
      if (time <= 0) return;
      const ok = (cur >= 4.5) === yes;
      if (ok) { score++; $('#sS').textContent = score; $('#gMsg').textContent = `✓ Верно · ${cur.toFixed(1)}:1`; $('#gMsg').className = 'game-msg good'; }
      else { miss++; $('#sM').textContent = miss; $('#gMsg').textContent = `✕ Было ${cur.toFixed(1)}:1`; $('#gMsg').className = 'game-msg bad'; }
      next();
    }
    $('#sYes').addEventListener('click', () => answer(true));
    $('#sNo').addEventListener('click', () => answer(false));
    const key = e => { if (e.key === 'ArrowLeft') { e.preventDefault(); answer(true); } if (e.key === 'ArrowRight') { e.preventDefault(); answer(false); } };
    document.addEventListener('keydown', key);
    const tick = setInterval(() => { time--; $('#sT').textContent = time; if (time <= 0) over(); }, 1000);
    cleanup = () => { clearInterval(tick); document.removeEventListener('keydown', key); };
    function over(){ cleanup(); cleanup = null; const sc = Math.max(0, score - miss); finish('sprint', sc, `${sc} ${plural(sc, 'очко', 'очка', 'очков')}`, `Верно: ${score}, ошибок: ${miss} (каждая ошибка −1). ${sc >= 15 ? 'Ты чувствуешь контраст без калькулятора!' : 'Подсказка: смотри на разницу светлоты, а не тона.'}`); }
    next();
  },

  /* 5. Пиксель-перфект */
  pixel(){
    const g = GAMES[4]; const OFF = [12, 10, 8, 6, 5, 4, 3, 3, 2, 2]; let i = 0, lives = 3;
    function round(){
      const n = 6, odd = ri(0, n - 1), widths = shuffle([92, 64, 78, 46, 84, 58]);
      arcade.innerHTML = head(g, `<span class="gs">Раунд <b>${i + 1}</b>/10</span><span class="gs">Сдвиг <b>${OFF[i]}</b> px</span><span class="gs">${'❤️'.repeat(lives)}${'🤍'.repeat(3 - lives)}</span>`) +
        `<div class="pixel-stage" id="pStage">${widths.map((w, k) => `<button style="width:${w}%;margin-left:${k === odd ? OFF[i] : 0}px" data-odd="${k === odd ? 1 : 0}" aria-label="блок"></button>`).join('')}</div>
         <div class="game-msg" id="gMsg">Какой блок стоит не по линии?</div>`;
      $('#pStage').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.odd === '1') {
          b.classList.add('found'); $('#gMsg').textContent = '✓ Нашёл!'; $('#gMsg').className = 'game-msg good';
          setTimeout(() => { i++; if (i >= 10) finish('pixel', 10, '10 из 10', 'Пиксель-перфект! Ты видишь сдвиг в 2 пикселя — глаз верстальщика.'); else round(); }, 450);
        } else {
          lives--; b.classList.add('miss'); $('#gMsg').textContent = 'Мимо!'; $('#gMsg').className = 'game-msg bad';
          if (lives <= 0) { $$('#pStage button').forEach(x => { if (x.dataset.odd === '1') x.classList.add('found'); }); setTimeout(() => finish('pixel', i, `${i} из 10`, `Сдвинутый блок подсвечен зелёным. Лучшие верстальщики замечают 2 px — попробуй ещё.`), 900); }
          else setTimeout(round, 500);
        }
      });
    }
    round();
  },
};

/* ---- API для дополнительных игр (games2.js) ---- */
window.Arcade = {
  register(def, run){ if (GAMES.find(g => g.id === def.id)) return; GAMES.push(def); RUN[def.id] = run; XP_RATE[def.id] = def.xp || 3; if (def.ach) ACH_OF[def.id] = def.ach; },
  finish, head, plural, ri, rnd, pick, shuffle, hslRgb, rgbHex, contrast, deltaE, confetti, toast,
  setCleanup(fn){ cleanup = fn; }, el:() => arcade, GAMES,
};
if (arcade) document.addEventListener('DOMContentLoaded', () => {
  const hg = (location.hash.match(/^#game-(\w+)/) || [])[1];
  if (hg && GAMES.find(g => g.id === hg)) { openGame(hg); setTimeout(() => $('#games').scrollIntoView(), 300); }
  else openGame('eye');
});

/* ---------------- streak achievements & HUD ---------------- */
renderHUD();
if (S.streak >= 3) unlock('streak3');
if (S.streak >= 7) unlock('streak7');

/* ---------------- public API ---------------- */
window.Play = { add, unlock, once, onLessons, onTrack, save, toast, confetti, state:S };
})();
