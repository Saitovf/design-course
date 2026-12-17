/* =========================================================
   Читалка урока: lesson.html?d=N
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = window.Play || { add(){}, unlock(){}, once(){}, onLessons(){}, save(){}, toast(){}, confetti(){}, state:{ notes:{} } };
const C = { red:'var(--red)', yellow:'var(--yellow)', blue:'var(--blue)', green:'var(--green)', pink:'var(--pink)', violet:'var(--violet)', orange:'var(--orange)', teal:'var(--teal)' };
const ON = { red:'#fff', blue:'#fff', green:'#fff', pink:'var(--ink)', violet:'#fff', yellow:'var(--ink)', orange:'var(--ink)', teal:'#fff' };
const GAME_NAMES = { eye:'👁 Цветовой глаз', match:'🎯 Подбери цвет', ab:'⚖️ Что лучше?', sprint:'⚡ Контраст-спринт', pixel:'📐 Пиксель-перфект' };
const CID = new URLSearchParams(location.search).get('c') === '2' ? 2 : 1;
const CRS = CID === 2 ? window.COURSE2 : window.COURSE;
const PFX = CID === 2 ? 'c2-' : '';
const href = d => `lesson.html?${CID === 2 ? 'c=2&' : ''}d=${d}`;
const L = CRS.lessons, TOTAL = L.length;
/* подписи, где русский текст склеен с данными урока: на казахском берём готовый вариант */
const KZ = !!(window.I18N && I18N.lang === 'kk');
const T = (ru, kk) => KZ ? kk : ru;

/* ---------- состояние курса ---------- */
const KEY = CID === 2 ? 'design-course-2' : 'design-course-1';
let st = { lessons:{}, proj:{}, quiz:{}, checks:{} };
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
st.quiz = st.quiz || {}; st.checks = st.checks || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const doneCount = () => Object.keys(st.lessons).filter(k => st.lessons[k] && +k <= TOTAL).length;
const firstUndone = () => (L.find(l => !st.lessons[l.d]) || L[0]).d;

const params = new URLSearchParams(location.search);
let day = parseInt(params.get('d'), 10);
if (!L.find(l => l.d === day)) day = firstUndone();
const les = L.find(l => l.d === day);
const week = CRS.weeks[les.w - 1];
const col = les.kind === 'practice' ? 'yellow' : week.color;
document.documentElement.style.setProperty('--c', C[col]);
document.documentElement.style.setProperty('--on', ON[col]);
document.title = T(`День ${day}. ${les.title} · ${CID === 2 ? 'Карьерный трек' : 'Курс дизайна'}`, `${day}-күн. ${les.title} · ${CID === 2 ? 'Мансап трегі' : 'Дизайн курсы'}`);

/* ---------- прогресс в шапке ---------- */
function renderPill(){
  const n = doneCount();
  const t = $('#progressTxt'); if (t) t.textContent = `${n}/${TOTAL}`;
  const r = $('#ring'); if (r) r.style.setProperty('--p', n / TOTAL * 100);
}

/* ---------- карта курса ---------- */
function renderMap(){
  $('#courseMap').innerHTML = `<button class="cm-toggle" id="cmToggle">🗺 ${CID === 2 ? T('Карта трека', 'Трек картасы') : T('Карта курса', 'Курс картасы')} · ${doneCount()}/${TOTAL}</button>` + CRS.weeks.map(w => `
    <div class="cm-week" style="--c:${C[w.color]}">
      <h4><i></i>${T(`Неделя ${w.n}`, `${w.n}-апта`)} · ${w.title}</h4>
      ${L.filter(l => l.w === w.n).map(l => `<a class="cm-day${l.d === day ? ' cur' : ''}${st.lessons[l.d] ? ' done' : ''}${l.kind === 'practice' ? ' prac' : ''}" href="${href(l.d)}"><span class="n">${st.lessons[l.d] ? '✓' : l.d}</span><span>${l.title}</span></a>`).join('')}
    </div>`).join('');
  $('#cmToggle').addEventListener('click', () => $('#courseMap').classList.toggle('open'));
}

/* ---------- блоки ---------- */
let figN = 0, secN = 0;
const BLOCK = {
  h: t => `<h2 id="s${++secN}" data-toc>${t}</h2>`,
  h3: t => `<h3>${t}</h3>`,
  p: t => `<p>${t}</p>`,
  list: a => `<ul class="list">${a.map(x => `<li>${x}</li>`).join('')}</ul>`,
  ol: a => `<ol class="olist">${a.map(x => `<li>${x}</li>`).join('')}</ol>`,
  ideas: a => `<div class="ideas">${a.map(([t, d]) => `<div class="idea"><b>${t}</b><p>${d}</p></div>`).join('')}</div>`,
  quote: ([t, a]) => `<blockquote class="quote">${t}<cite>— ${a}</cite></blockquote>`,
  tip: ([t, d]) => `<div class="callout tip"><span class="ci">💡</span><div><b>${t}</b>${d}</div></div>`,
  warn: ([t, d]) => `<div class="callout warn"><span class="ci">⚠️</span><div><b>${t}</b>${d}</div></div>`,
  fact: ([t, d]) => `<div class="callout fact"><span class="ci">📌</span><div><b>${t}</b>${d}</div></div>`,
  fig: (name, b) => { const f = window.FIGS && FIGS[name]; return f ? `<figure class="fig">${f()}<figcaption><b>${T('Рис.', 'Сурет')} ${++figN}.</b> ${b.cap || ''}</figcaption></figure>` : ''; },
  widget: n => `<div class="lw" data-widget="${n}"></div>`,
  ex: e => `<div class="ex"><div class="ex-title">🔬 ${T('Пример', 'Мысал')}: ${e.t}</div><div class="ex-grid"><div class="ex-col bad"><div class="ex-lab">✕ Так себе</div>${e.bad}</div><div class="ex-col good"><div class="ex-lab">✓ Лучше</div>${e.good}</div></div><div class="ex-why">${e.why}</div></div>`,
  terms: a => `<div class="terms"><h4>📖 Словарь урока</h4><dl>${a.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></div>`,
  table: t => `<div class="table-wrap"><table><thead><tr>${t.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<td><b>${c}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  steps: a => `<div class="steps">${a.map(([t, d], i) => `<div class="step"><span class="sn">${i + 1}</span><div><b>${t}</b><span>${d}</span></div></div>`).join('')}</div>`,
  check: (a, b, idx) => `<ul class="checkmini">${a.map((t, i) => `<li><label><input type="checkbox" data-chk="${idx}-${i}" ${st.checks[day] && st.checks[day][idx + '-' + i] ? 'checked' : ''}> <span>${t}</span></label></li>`).join('')}</ul>`,
  swatches: a => `<div class="swatch-row">${a.map(([c, n]) => `<div><i style="background:${c}"></i><span><b>${n}</b><code>${c}</code></span></div>`).join('')}</div>`,
  type: a => `<div class="specimens">${a.map(([f, s, n]) => `<div class="spec"><small>${n}</small><div class="s" style="font-family:${f}">${s}</div></div>`).join('')}</div>`,
};
function renderBlock(b, i){
  const k = Object.keys(b).find(x => BLOCK[x] && x !== 'cap');
  return k ? BLOCK[k](b[k], b, i) : '';
}

/* ---------- урок ---------- */
function render(){
  const idx = L.indexOf(les), prev = L[idx - 1], next = L[idx + 1];
  const done = !!st.lessons[day];
  const q = les.quiz || [];
  const main = $('#lessonMain');
  main.innerHTML = `
    <header class="lh">
      <div class="lh-top">
        <span class="lh-num">${String(day).padStart(2, '0')}</span>
        <div>
          <span class="kicker">${CID === 2 ? T('Карьерный трек · ', 'Мансап трегі · ') : ''}${T(`Неделя ${les.w}`, `${les.w}-апта`)} · ${week.title} · ${T(`день ${day} из ${TOTAL}`, `${TOTAL} күннің ${day}-күні`)}</span>
          <h1>${les.icon} ${les.title}</h1>
        </div>
      </div>
      <p class="lh-lead">${les.lead}</p>
      <div class="lh-meta"><span class="btag">⏱ ${les.time}</span><span class="btag">${les.kind === 'practice' ? '🏁 Практикум' : '📚 Теория + практика'}</span><span class="btag">🧩 ${les.blocks.filter(b => b.widget).length} ${T('тренажёр(а)', 'тренажер')}</span><span class="btag">🖼 ${les.blocks.filter(b => b.fig).length} ${T('иллюстраций', 'иллюстрация')}</span><span class="btag">❓ ${q.length} ${T('вопроса', 'сұрақ')}</span></div>
      <div class="goals"><b>После урока ты сможешь:</b><ul>${les.goals.map(g => `<li>${g}</li>`).join('')}</ul></div>
      <label class="done-toggle"><input type="checkbox" data-done ${done ? 'checked' : ''}> Урок пройден</label>
    </header>
    <article class="lbody">${les.blocks.map(renderBlock).join('')}</article>

    ${les.practice ? `<section class="practice-card" id="practice">
      <span class="pc-k">✏️ ${T('Практика', 'Практика')} · ⏱ ${les.practice.time}</span>
      <h2>${les.practice.t}</h2>
      ${les.practice.intro ? `<p>${les.practice.intro}</p>` : ''}
      <ol class="olist">${les.practice.steps.map(s => `<li>${s}</li>`).join('')}</ol>
      ${les.practice.result ? `<div class="pc-res"><b>${T('Результат:', 'Нәтиже:')}</b> ${les.practice.result}</div>` : ''}
      ${les.practice.tools ? `<div class="pc-tools">${les.practice.tools.map(([n, u]) => `<a class="lnk" href="${u}" ${u.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${n} ${u.startsWith('http') ? '↗' : '→'}</a>`).join('')}</div>` : ''}
    </section>` : ''}

    ${(les.games && les.games.length) || (les.books && les.books.length) ? `<section class="extras">
      ${les.books && les.books.length ? `<div class="side-card"><h4>📚 Книги урока</h4>${les.books.map(b => `<div data-book="${b}"></div>`).join('')}</div>` : ''}
      ${les.games && les.games.length ? `<div class="side-card"><h4>🎮 Тренировка глаза</h4>${les.games.map(g => `<a class="tool-link game-link" href="index.html#game-${g}">${GAME_NAMES[g]} <small>играть →</small></a>`).join('')}</div>` : ''}
    </section>` : ''}

    ${q.length ? `<section class="mini-quiz" id="quiz">
      <h2>❓ Мини-тест</h2>
      <div class="quiz">${q.map(([qq, a], i) => `<div class="q"><h4><span>${i + 1}</span>${qq}</h4>${a.map((x, j) => `<label><input type="radio" name="lq${i}" value="${j}"> ${x}</label>`).join('')}<div class="why">💡 ${q[i][3]}</div></div>`).join('')}</div>
      <div class="quiz-result"><button class="btn btn-blue" id="lqCheck">Проверить</button><button class="btn" id="lqReset">Заново</button><span class="score" id="lqScore">${st.quiz[day] != null ? T(`Прошлый результат: ${st.quiz[day]}/${q.length}`, `Алдыңғы нәтиже: ${st.quiz[day]}/${q.length}`) : ''}</span></div>
    </section>` : ''}

    <section class="notes-sec" id="notes">
      <h2>📝 Мои заметки</h2>
      <textarea id="lnotes" placeholder="Что понял? Что попробовать? Какие вопросы остались? Ссылки на работы…"></textarea>
      <small>Сохраняется автоматически в этом браузере</small>
    </section>

    <div class="lesson-done"><label class="done-toggle big"><input type="checkbox" data-done ${done ? 'checked' : ''}> ${done ? 'Урок пройден' : 'Отметить урок пройденным'}</label></div>

    <nav class="lnav">
      ${prev ? `<a class="lnav-card" href="${href(prev.d)}"><small>← День ${prev.d}</small><b>${prev.icon} ${prev.title}</b></a>` : (CID === 2 ? '<a class="lnav-card" href="career.html"><small>←</small><b>Карьерный трек</b></a>' : '<a class="lnav-card" href="index.html#program"><small>←</small><b>Программа курса</b></a>')}
      ${next ? `<a class="lnav-card next" href="${href(next.d)}"><small>День ${next.d} →</small><b>${next.icon} ${next.title}</b></a>` : (CID === 2 ? '<a class="lnav-card next" href="portfolio.html"><small>Финал →</small><b>🧰 Собрать портфолио в конструкторе</b></a>' : '<a class="lnav-card next" href="career.html"><small>Дальше →</small><b>🚀 Месяц 2: Карьерный трек — кейс и портфолио</b></a>')}
    </nav>`;

  // тренажёры, книги
  $$('[data-widget]', main).forEach(el => { const w = window.WIDGETS && WIDGETS[el.dataset.widget]; if (w) w(el); });
  if (window.Books) Books.renderMinis(main);

  // отметка «пройден»
  $$('[data-done]', main).forEach(cb => cb.addEventListener('change', () => setDone(cb.checked)));

  // мини-чеклисты
  main.addEventListener('change', e => {
    const c = e.target.closest('[data-chk]'); if (!c) return;
    st.checks[day] = st.checks[day] || {}; st.checks[day][c.dataset.chk] = c.checked; save();
  });

  // заметки
  const ta = $('#lnotes'); P.state.notes = P.state.notes || {}; ta.value = P.state.notes[PFX + 'd' + day] || '';
  let t; ta.addEventListener('input', () => {
    P.state.notes[PFX + 'd' + day] = ta.value; clearTimeout(t);
    t = setTimeout(() => {
      P.save();
      if (ta.value.trim().length >= 40) P.once(PFX + 'note-d' + day, 15, 'Заметка');
      if (Object.values(P.state.notes).filter(v => v && v.trim().length >= 40).length >= 3) P.unlock('notes');
    }, 600);
  });

  // мини-тест
  if (q.length) {
    $('#lqCheck').addEventListener('click', () => {
      let sc = 0;
      q.forEach(([, , r], i) => {
        $$(`input[name=lq${i}]`).forEach(inp => { const l = inp.parentElement; l.classList.remove('right', 'wrong'); if (+inp.value === r) l.classList.add('right'); else if (inp.checked) l.classList.add('wrong'); });
        const s = $(`input[name=lq${i}]:checked`); if (s && +s.value === r) sc++;
      });
      $('#quiz .quiz').classList.add('checked');
      st.quiz[day] = Math.max(st.quiz[day] || 0, sc); save();
      $('#lqScore').textContent = `${sc}/${q.length} · ` + (sc === q.length ? T('🏆 Отлично!', '🏆 Керемет!') : sc >= q.length - 1 ? T('Почти! Прочитай объяснение', 'Сәл қалды! Түсіндірмені оқы') : T('Перечитай урок и попробуй ещё', 'Сабақты қайта оқып, тағы байқап көр'));
      if (sc === q.length) {
        P.once(PFX + 'quiz-d' + day, 30, 'Мини-тест');
        if (Object.entries(st.quiz).filter(([d, s]) => { const lz = L.find(l => l.d === +d); return lz && s === lz.quiz.length; }).length >= 5) P.unlock('quiz5');
        if (!st.lessons[day]) P.toast('Отличный результат! Не забудь отметить урок пройденным');
      }
    });
    $('#lqReset').addEventListener('click', () => { $$('#quiz input').forEach(i => i.checked = false); $$('#quiz label').forEach(l => l.classList.remove('right', 'wrong')); $('#quiz .quiz').classList.remove('checked'); $('#lqScore').textContent = ''; });
  }
}

function setDone(v){
  st.lessons[day] = v; save();
  $$('[data-done]').forEach(c => c.checked = v);
  const big = $('.lesson-done .done-toggle'); if (big) big.lastChild.textContent = v ? ' Урок пройден' : ' Отметить урок пройденным';
  renderMap(); renderPill();
  const n = doneCount();
  if (v) {
    P.once(PFX + 'lesson-' + day, 100, `День ${day} пройден`);
    P.toast(n === TOTAL ? (CID === 2 ? '🏆 Карьерный трек пройден! Кейс готов — время откликаться' : '🎓 Все 28 уроков пройдены! Ты выпускник курса') : `✓ День ${day} пройден · ${n}/${TOTAL}`);
    if (les.kind === 'practice' || n === TOTAL) P.confetti();
  }
  if (CID === 2) { if (P.onTrack) P.onTrack(n); } else P.onLessons(n);
}

/* ---------- оглавление ---------- */
function renderToc(){
  const items = $$('#lessonMain [data-toc]').map(h => [h.id, h.textContent]);
  [['practice', '✏️ Практика'], ['quiz', '❓ Мини-тест'], ['notes', '📝 Заметки']].forEach(([id, t]) => { if (document.getElementById(id)) items.push([id, t]); });
  $('#toc').innerHTML = `<b>В этом уроке</b>${items.map(([id, t]) => `<a href="#${id}" data-to="${id}">${t}</a>`).join('')}`;
  const links = $$('#toc a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.dataset.to === e.target.id)); }), { rootMargin:'-20% 0px -70% 0px' });
    items.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
}

/* ---------- клавиатура ---------- */
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.querySelector('dialog[open]')) return;
  const i = L.indexOf(les);
  if (e.key === 'ArrowRight' && L[i + 1]) location.href = href(L[i + 1].d);
  if (e.key === 'ArrowLeft' && L[i - 1]) location.href = href(L[i - 1].d);
});

/* ---------- шапка ---------- */
const bar = $('#scrollbar');
addEventListener('scroll', () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive:true });
const mb = $('#menuBtn'); if (mb) mb.addEventListener('click', () => $('#nav').classList.toggle('open'));

renderMap(); render(); renderToc(); renderPill();
if (CID === 2) { if (P.onTrack) P.onTrack(doneCount()); } else P.onLessons(doneCount());
})();
