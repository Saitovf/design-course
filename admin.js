/* =========================================================
   Админка: ученики, подписки, индивидуальные курсы.
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));
const toast = m => { const t = document.createElement('div'); t.className = 'adm-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); };
const me = (window.D01 && D01.me) || {};
const range = (a, b) => Array.from({ length:b - a + 1 }, (_, i) => a + i);
const plural = n => n % 10 === 1 && n % 100 !== 11 ? 'день' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дня' : 'дней';
const dateRu = s => s ? new Date(s).toLocaleDateString('ru-RU', { day:'numeric', month:'short', year:'numeric' }) : '—';
const ago = s => {
  if (!s) return 'ещё не входил(а)';
  const m = Math.round((Date.now() - new Date(s)) / 60000);
  return m < 2 ? 'только что' : m < 60 ? `${m} мин назад` : m < 1440 ? `${Math.round(m / 60)} ч назад` : `${Math.round(m / 1440)} ${plural(Math.round(m / 1440))} назад`;
};

const TPL = {
  full:   { c1:range(1, 28), c2:[], days:30, title:'Основы дизайна за месяц' },
  two:    { c1:range(1, 28), c2:range(1, 28), days:60, title:'Дизайн + карьерный трек' },
  w12:    { c1:range(1, 14), c2:[], days:30, title:'Быстрый старт' },
  w3:     { c1:range(15, 21), c2:[], days:30, title:'Цвет и шрифт' },
  w4:     { c1:range(22, 28), c2:[], days:30, title:'Сетки и интерфейсы' },
  logo:   { c1:[1, 4, 5, 8, 9, 10, 11, 13, 15, 16, 19, 21], c2:[], days:30, title:'Знаки и логотипы' },
  career: { c1:[], c2:range(1, 28), days:30, title:'Карьерный трек: кейс и портфолио' },
  none:   { c1:[], c2:[], days:30, title:'' },
};

async function api(method, url, body){
  const r = await fetch(url, { method, headers:body ? { 'Content-Type':'application/json' } : {}, body:body ? JSON.stringify(body) : undefined, credentials:'same-origin' });
  if (r.status === 401) { location.href = '/login.html?next=%2Fadmin.html'; throw new Error('login'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'error'), { code:j.error, status:r.status });
  return j;
}

/* ---------- список учеников ---------- */
let users = [], filter = 'all';
const status = u => u.role === 'admin' ? 'adm' : u.blocked ? 'blocked' : !u.active ? 'off' : u.daysLeft <= 5 ? 'soon' : 'active';
function render(){
  const st = users.filter(u => u.role !== 'admin');
  const k = { all:st.length, active:st.filter(u => u.active).length, soon:st.filter(u => u.active && u.daysLeft <= 5).length, off:st.filter(u => !u.active).length };
  $('#kpis').innerHTML = `<div class="kpi"><small>Ученики</small><b>${k.all}</b></div><div class="kpi g"><small>Активна</small><b>${k.active}</b></div><div class="kpi y"><small>≤ 5 дней</small><b>${k.soon}</b></div><div class="kpi r"><small>Истекла</small><b>${k.off}</b></div>`;
  const q = $('#q').value.trim().toLowerCase();
  const list = users.filter(u => (!q || (u.name + ' ' + u.login + ' ' + (u.note || '')).toLowerCase().includes(q)) &&
    (filter === 'all' || (filter === 'active' && u.active && u.role !== 'admin') || (filter === 'soon' && u.active && u.daysLeft != null && u.daysLeft <= 5) || (filter === 'off' && !u.active)));
  if (!list.length) { $('#users').innerHTML = `<div class="empty">${users.length > 1 ? 'Никого не нашлось' : 'Учеников пока нет — нажми «＋ Новый ученик»'}</div>`; return; }
  $('#users').innerHTML = list.map(u => {
    const s = status(u), p = u.progress || {}, plan = u.plan || {};
    const planN = (plan.c1 || []).length + (plan.c2 || []).length, doneN = Math.min(planN, (p.c1 || 0) + (p.c2 || 0));
    const pct = planN ? Math.round(doneN / planN * 100) : 0;
    const chip = { adm:'<span class="st adm">Администратор</span>', blocked:'<span class="st off">⛔ <span>Заблокирован</span></span>', off:`<span class="st off">⌛ <span>Истекла</span> · ${dateRu(u.expires)}</span>`,
      soon:`<span class="st soon">⏳ <span>Осталось ${u.daysLeft} ${plural(u.daysLeft)}</span></span>`, active:`<span class="st">✓ <span>Активна</span> · ${u.daysLeft} ${plural(u.daysLeft)}</span>` }[s];
    return `<div class="u" data-login="${esc(u.login)}">
      <div class="who"><b data-noi18n>${esc(u.name)}</b><small data-noi18n>@${esc(u.login)}${u.note ? ' · ' + esc(u.note) : ''}</small><div class="meta"><span>Последний вход</span>: ${ago(u.lastLogin)}</div></div>
      <div>${chip}<div class="meta">до ${u.expires ? dateRu(u.expires) : '∞'}</div></div>
      <div class="prog"><span data-noi18n>«${esc(plan.title || 'Мой курс')}»</span> · ${doneN}/${planN}${(plan.tasks || []).length ? ` · доп. ${p.tasks || 0}/${plan.tasks.length}` : ''} · ${p.xp || 0} XP<div class="bar"><i style="width:${pct}%"></i></div></div>
      <div class="acts">${u.role === 'admin' ? `<button data-a="edit">✏️ <span>Изменить курс</span></button>` : `
        <button class="pri" data-a="ext30">+30 дней</button><button data-a="edit">✏️ <span>Изменить курс</span></button><button data-a="pw">🔑 <span>Сбросить пароль</span></button>
        <button data-a="block">${u.blocked ? '🔓 <span>Разблокировать</span>' : '⛔ <span>Заблокировать</span>'}</button><button class="dan" data-a="del">🗑 <span>Удалить</span></button>`}</div>
    </div>`;
  }).join('');
}
async function load(){
  try { users = (await api('GET', '/api/admin/users')).users; render(); }
  catch (e) { if (e.message !== 'login') $('#users').innerHTML = '<div class="empty">Нет связи с сервером</div>'; }
}
const upd = u => { const i = users.findIndex(x => x.login === u.login); if (i >= 0) users[i] = u; else users.unshift(u); render(); };

$('#q').addEventListener('input', render);
$('#flt').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $$('#flt button').forEach(x => x.classList.toggle('on', x === b)); render(); });
$('#users').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const login = b.closest('.u').dataset.login, u = users.find(x => x.login === login);
  try {
    if (b.dataset.a === 'ext30') { upd((await api('POST', `/api/admin/users/${login}`, { action:'extend', days:30 })).user); toast('Подписка продлена на 30 дней'); }
    if (b.dataset.a === 'edit') openEditor(u);
    if (b.dataset.a === 'pw') {
      if (!confirm(`Сбросить пароль для ${u.name}? Старый пароль перестанет работать, ученика выкинет из всех устройств.`)) return;
      const j = await api('POST', `/api/admin/users/${login}`, { action:'reset_password' });
      upd(j.user); showCred(j.user, j.password);
    }
    if (b.dataset.a === 'block') upd((await api('POST', `/api/admin/users/${login}`, { action:u.blocked ? 'unblock' : 'block' })).user);
    if (b.dataset.a === 'del') {
      if (!confirm(`Удалить ${u.name} (@${login}) навсегда? Аккаунт и весь прогресс ученика будут стёрты, отменить нельзя.`)) return;
      await api('DELETE', `/api/admin/users/${login}`); users = users.filter(x => x.login !== login); render();
    }
  } catch (err) { if (err.message !== 'login') alert('Ошибка: ' + err.message); }
});

/* ---------- редактор ученика и его курса ---------- */
const ed = $('#ed'); let editing = null;
function lessonPicker(id, course, prefix){
  $('#' + id).innerHTML = course.weeks.map(w => `<div class="wk-t"><span>Неделя ${w.n}</span> · <span data-noi18n>${esc(w.title)}</span><button type="button" data-wk="${id}:${w.n}">±</button></div><div class="lsns">${course.lessons.filter(l => l.w === w.n).map(l => `<label class="lsn"><input type="checkbox" name="${id}" value="${l.d}"><em>${prefix}${l.d}</em><span data-noi18n>${esc(l.title)}</span></label>`).join('')}</div>`).join('');
}
lessonPicker('c1', COURSE, 'Д'); lessonPicker('c2', COURSE2, 'З');
const picked = id => $$(`input[name="${id}"]:checked`).map(x => +x.value);
const setPicked = (id, days) => { $$(`input[name="${id}"]`).forEach(x => { x.checked = days.includes(+x.value); }); counts(); };
const counts = () => { $('#c1n').textContent = `· ${picked('c1').length}/28`; $('#c2n').textContent = `· ${picked('c2').length}/28`; };
ed.addEventListener('change', e => { if (e.target.name === 'c1' || e.target.name === 'c2') counts(); });
ed.addEventListener('click', e => {
  const a = e.target.closest('[data-all]'), n = e.target.closest('[data-none]'), w = e.target.closest('[data-wk]');
  if (a) setPicked(a.dataset.all, range(1, 28));
  if (n) setPicked(n.dataset.none, []);
  if (w) { const [id, wn] = w.dataset.wk.split(':'); const course = id === 'c1' ? COURSE : COURSE2; const ds = course.lessons.filter(l => l.w === +wn).map(l => l.d); const cur = picked(id); const allOn = ds.every(d => cur.includes(d)); setPicked(id, allOn ? cur.filter(d => !ds.includes(d)) : [...new Set([...cur, ...ds])]); }
  if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
});
$('#fTpl').addEventListener('change', () => { const t = TPL[$('#fTpl').value]; setPicked('c1', t.c1); setPicked('c2', t.c2); if (!editing) $('#fDays').value = t.days; if (t.title && (!$('#fTitle').value || Object.values(TPL).some(x => x.title === $('#fTitle').value))) $('#fTitle').value = t.title; });

/* логин из имени: латиница, в том числе казахские буквы */
const TR = { а:'a', ә:'a', б:'b', в:'v', г:'g', ғ:'g', д:'d', е:'e', ё:'e', ж:'zh', з:'z', и:'i', й:'y', к:'k', қ:'q', л:'l', м:'m', н:'n', ң:'n', о:'o', ө:'o', п:'p', р:'r', с:'s', т:'t', у:'u', ұ:'u', ү:'u', ф:'f', х:'h', һ:'h', ц:'ts', ч:'ch', ш:'sh', щ:'sh', ъ:'', ы:'y', і:'i', ь:'', э:'e', ю:'yu', я:'ya' };
const slug = s => s.toLowerCase().split('').map(c => TR[c] != null ? TR[c] : c).join('').replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 24);
let loginTouched = false;
$('#fName').addEventListener('input', () => { if (!editing && !loginTouched) { let s = slug($('#fName').value); if (s && s.length < 3) s += '.d01'; $('#fLogin').value = s; } });
$('#fLogin').addEventListener('input', () => { loginTouched = true; });
const genPw = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', r = crypto.getRandomValues(new Uint32Array(12)); return [0, 1, 2].map(g => [0, 1, 2, 3].map(i => a[r[g * 4 + i] % a.length]).join('')).join('-'); };
$('#genPw').addEventListener('click', () => { $('#fPw').value = genPw(); });

function openEditor(u){
  editing = u || null; loginTouched = false;
  const p = (u && u.plan) || {};
  $('#edTitle').textContent = u ? `${u.name} · @${u.login}` : 'Новый ученик';
  $('#edTitle').toggleAttribute('data-noi18n', !!u);
  $('#edSave').textContent = u ? 'Сохранить' : 'Создать ученика';
  $('#fName').value = u ? u.name : ''; $('#fLogin').value = u ? u.login : ''; $('#fLogin').disabled = !!u;
  $('#pwFld').hidden = !!u; $('#daysFld').hidden = !!u; $('#fPw').value = ''; $('#fDays').value = 30;
  $('#fTpl').value = u ? 'none' : 'full';
  const t = TPL[u ? 'none' : 'full'];
  setPicked('c1', u ? p.c1 || [] : t.c1); setPicked('c2', u ? p.c2 || [] : t.c2);
  $('#fTitle').value = u ? p.title || '' : t.title;
  $('#fStart').value = p.start || new Date().toISOString().slice(0, 10);
  $('#fPer').value = p.perWeek || 5;
  $('#fGoal').value = p.goal || ''; $('#fMsg').value = p.msg || '';
  $('#fTasks').value = (p.tasks || []).map(x => x.t).join('\n');
  $('#fStrict').checked = !!p.strict; $('#fNote').value = u ? u.note || '' : '';
  $('#edErr').textContent = '';
  ed.showModal(); if (!u) $('#fName').focus();
}
$('#addBtn').addEventListener('click', () => openEditor(null));

$('#edForm').addEventListener('submit', async e => {
  e.preventDefault();
  const old = (editing && editing.plan && editing.plan.tasks) || [];
  const lines = $('#fTasks').value.split('\n').map(s => s.trim()).filter(Boolean);
  // у неизменённых заданий сохраняем id, чтобы не сбросить отметки ученика
  const used = new Set(old.map(x => x.id));
  let n = 1; const nid = () => { while (used.has('t' + n)) n++; used.add('t' + n); return 't' + n; };
  const tasks = lines.map(t => { const o = old.find(x => x.t === t); return { id:o ? o.id : nid(), t }; });
  const plan = { title:$('#fTitle').value.trim() || 'Мой курс', c1:picked('c1'), c2:picked('c2'), start:$('#fStart').value, perWeek:+$('#fPer').value || 5, goal:$('#fGoal').value.trim(), msg:$('#fMsg').value.trim(), tasks, strict:$('#fStrict').checked };
  const err = m => { $('#edErr').textContent = m; };
  if (!$('#fName').value.trim()) return err('Впиши имя');
  try {
    $('#edSave').disabled = true;
    if (editing) {
      const j = await api('POST', `/api/admin/users/${editing.login}`, { action:'update', name:$('#fName').value.trim(), note:$('#fNote').value.trim(), plan });
      upd(j.user); ed.close(); toast('Сохранено');
    } else {
      const j = await api('POST', '/api/admin/users', { name:$('#fName').value.trim(), login:$('#fLogin').value.trim().toLowerCase(), password:$('#fPw').value.trim(), days:+$('#fDays').value || 30, note:$('#fNote').value.trim(), plan });
      upd(j.user); ed.close(); showCred(j.user, j.password);
    }
  } catch (x) {
    err({ login:'Логин: 3–32 символа — латиница, цифры, точка, дефис', exists:'Такой логин уже занят', short:'Пароль — минимум 8 символов' }[x.code] || 'Ошибка: ' + x.message);
  } finally { $('#edSave').disabled = false; }
});

/* ---------- данные для входа ---------- */
const cr = $('#cr');
cr.addEventListener('click', e => { if (e.target.closest('[data-close]')) cr.close(); });
function showCred(u, pw){
  const txt = `Дизайн/01 — доступ к курсу\nСайт: ${location.origin}/\nЛогин: ${u.login}\nПароль: ${pw}\nПодписка до: ${u.expires ? dateRu(u.expires) : '∞'}\n\nДизайн/01 — курсқа кіру\nЛогин мен құпиясөз жоғарыда.`;
  $('#credTxt').textContent = txt;
  cr.showModal();
}
$('#copyBtn').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#credTxt').textContent); $('#copyBtn').textContent = '✓ Скопировано'; }
  catch (e) { const r = document.createRange(); r.selectNodeContents($('#credTxt')); getSelection().removeAllRanges(); getSelection().addRange(r); }
  setTimeout(() => { $('#copyBtn').textContent = '📋 Скопировать'; }, 1800);
});

$('#menuBtn').addEventListener('click', () => $('#nav').classList.toggle('open'));
load();
})();
