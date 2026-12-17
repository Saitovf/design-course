/* =========================================================
   Страница карьерного трека: календарь, артефакты, отклики
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = window.Play || { add(){}, unlock(){}, once(){}, onTrack(){}, save(){}, toast(){}, confetti(){}, state:{} };
const C = { red:'var(--red)', yellow:'var(--yellow)', blue:'var(--blue)', green:'var(--green)', pink:'var(--pink)', violet:'var(--violet)', orange:'var(--orange)', teal:'var(--teal)' };
const onFor = c => ['yellow','pink','orange'].includes(c) ? 'var(--ink)' : '#fff';
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[m]));
const CR = window.COURSE2, L = CR.lessons, TOTAL = L.length;

const KEY = 'design-course-2';
let st = { lessons:{}, quiz:{}, checks:{}, arts:{}, apps:[] };
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
st.arts = st.arts || {}; st.apps = st.apps || [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const done = () => L.filter(l => st.lessons[l.d]).length;

/* ---------- календарь ---------- */
function renderCal(){
  const next = L.find(l => !st.lessons[l.d]);
  $('#calendar').innerHTML = CR.weeks.map(w => {
    const days = L.filter(l => l.w === w.n), dn = days.filter(l => st.lessons[l.d]).length;
    return `<div class="cal-week" style="--c:${C[w.color]};--on:${onFor(w.color)}">
      <div class="cal-head"><h3><i></i>Неделя ${w.n} · ${w.title}</h3><span>${w.sub}</span><span class="wk-prog">${dn}/${days.length}</span></div>
      <div class="cal">${days.map(l => `<a class="cday${l.kind === 'practice' ? ' prac' : ''}${st.lessons[l.d] ? ' done' : ''}${next && next.d === l.d ? ' next' : ''}" href="lesson.html?c=2&d=${l.d}"><span class="dn">Задание ${l.d}</span><span class="ic">${l.icon}</span><b>${esc(l.title)}</b><small>⏱ ${l.time}</small></a>`).join('')}</div>
    </div>`;
  }).join('');
  const n = done(), go = $('#goNext');
  if (next) { go.href = `lesson.html?c=2&d=${next.d}`; go.textContent = n ? `Продолжить: задание ${next.d} →` : 'Начать задание 1 →'; $('#trackInfo').textContent = n ? `Пройдено ${n} из ${TOTAL}. Дальше: «${next.title}».` : 'Совет: начни трек после 28-го дня курса — понадобятся знания о композиции, цвете, шрифте и сетках.'; }
  else { go.href = 'portfolio.html'; go.textContent = '🏆 Трек пройден — к портфолио'; $('#trackInfo').textContent = 'Все задания выполнены. Продолжай откликаться по плану!'; }
  $('#progressTxt').textContent = `${n}/${TOTAL}`; $('#ring').style.setProperty('--p', n / TOTAL * 100);
}

/* ---------- артефакты ---------- */
function renderArts(){
  $('#arts').innerHTML = CR.artifacts.map(a => `<label class="art-row"><input type="checkbox" data-art="${a.id}" ${st.arts[a.id] ? 'checked' : ''}><span>${a.t}</span><small><a href="lesson.html?c=2&d=${a.d}">задание ${a.d}</a></small></label>`).join('');
  const k = CR.artifacts.filter(a => st.arts[a.id]).length, pct = Math.round(k / CR.artifacts.length * 100);
  $('#caseMeter').style.width = pct + '%'; $('#caseMeterTxt').textContent = `Кейс готов на ${pct}% · ${k} из ${CR.artifacts.length} артефактов`;
}
$('#arts').addEventListener('change', e => {
  const cb = e.target.closest('[data-art]'); if (!cb) return;
  st.arts[cb.dataset.art] = cb.checked; save(); renderArts();
  if (cb.checked) { P.once('art-' + cb.dataset.art, 20, 'Артефакт кейса'); if (CR.artifacts.every(a => st.arts[a.id])) { P.toast('🏆 Все артефакты собраны — кейс готов!'); P.confetti(); } }
});

/* ---------- отклики ---------- */
const STAT = [['sent', 'Отправлен'], ['reply', 'Ответили'], ['test', 'Тестовое'], ['interview', 'Собеседование'], ['offer', 'Оффер'], ['reject', 'Отказ']];
const ORDER = ['sent', 'reply', 'test', 'interview', 'offer'];
function renderApps(){
  const cnt = s => st.apps.filter(a => ORDER.indexOf(a.s) >= ORDER.indexOf(s) && a.s !== 'reject').length + (s === 'sent' ? st.apps.filter(a => a.s === 'reject').length : 0);
  $('#funnel').innerHTML = ORDER.map((s, i) => `<div><b>${cnt(s)}</b><span>${['Откликов', 'Ответов', 'Тестовых', 'Собеседований', 'Офферов'][i]}</span></div>`).join('');
  $('#appsTable').innerHTML = st.apps.length ? `<thead><tr><th>Дата</th><th>Компания</th><th>Вакансия</th><th>Статус</th><th></th></tr></thead><tbody>${st.apps.map((a, i) => `<tr><td>${new Date(a.t).toLocaleDateString('ru-RU')}</td><td><b>${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.co)}</a>` : esc(a.co)}</b></td><td>${esc(a.role)}</td><td><select data-st="${i}">${STAT.map(([k, n]) => `<option value="${k}" ${a.s === k ? 'selected' : ''}>${n}</option>`).join('')}</select></td><td><button data-del="${i}" title="Удалить">🗑</button></td></tr>`).join('')}</tbody>` : '<tr><td class="apps-empty">Пока нет откликов. Цель первой недели — 20 адресных откликов.</td></tr>';
}
$('#appsForm').addEventListener('submit', e => {
  e.preventDefault();
  const co = $('#aCo').value.trim(); if (!co) return;
  let link = $('#aLink').value.trim(); if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
  st.apps.unshift({ co, role:$('#aRole').value.trim() || 'Дизайнер', link, s:'sent', t:Date.now() }); save(); renderApps();
  $('#aCo').value = ''; $('#aLink').value = '';
  P.add(10, 'Отклик'); const n = st.apps.length;
  if (n === 1) P.toast('📬 Первый отклик! Так держать');
  if (n === 20) { P.toast('🎯 20 откликов — цель недели выполнена!'); P.confetti(); }
});
$('#appsTable').addEventListener('change', e => {
  const s = e.target.closest('[data-st]'); if (!s) return;
  st.apps[+s.dataset.st].s = s.value; save(); renderApps();
  if (s.value === 'interview') P.toast('🎤 Собеседование! Отрепетируй рассказ о кейсе (задание 27)');
  if (s.value === 'offer') { P.toast('🎉 ОФФЕР! Поздравляем!', 4000); P.confetti(160); P.add(300, 'Оффер'); }
});
$('#appsTable').addEventListener('click', e => {
  const d = e.target.closest('[data-del]'); if (!d) return;
  if (!confirm('Удалить запись об отклике?')) return;
  st.apps.splice(+d.dataset.del, 1); save(); renderApps();
});

/* ---------- шапка ---------- */
$('#menuBtn').addEventListener('click', () => $('#nav').classList.toggle('open'));
const bar = $('#scrollbar');
addEventListener('scroll', () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive:true });
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold:.1 }); $$('.reveal').forEach(el => io.observe(el)); }
else $$('.reveal').forEach(el => el.classList.add('in'));
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

renderCal(); renderArts(); renderApps();
if (P.onTrack) P.onTrack(done());
})();
