/* =========================================================
   Аккаунт ученика на каждой странице (подключает сервер).
   1) Прогресс курса хранится в localStorage — здесь он
      сохраняется на сервер и восстанавливается на любом
      устройстве после входа.
   2) В шапке: «Мой курс», «Админка», язык ҚАЗ/РУС, меню
      пользователя с выходом и сроком подписки.
   3) Если урок не входит в индивидуальный курс (режим
      «только уроки из плана») — мягкая заглушка.
   ========================================================= */
(() => {
'use strict';
const D = window.__D01 || {};
const me = D.me;
if (!me) return;
/* тексты вставляем по-русски — i18n.js сам переведёт их на казахский и обратно */
const t = s => s;
const plural = n => n % 10 === 1 && n % 100 !== 11 ? 'день' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дня' : 'дней';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[m]));

/* ---------- синхронизация прогресса ---------- */
const MARK = 'd01-sync';
const synced = k => (k.startsWith('design-') && k !== 'design-studio-project') || k === 'reader-state';
const keys = () => { const out = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && synced(k)) out.push(k); } return out.sort(); };
const snapshot = () => { const o = {}; keys().forEach(k => { o[k] = localStorage.getItem(k); }); return o; };
const hash = o => { const s = JSON.stringify(o); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return s.length + ':' + h; };
let mark = null;
try { mark = JSON.parse(localStorage.getItem(MARK) || 'null'); } catch (e) {}
const prog = D.prog || { v:0, data:{} };
const writeAll = data => { keys().forEach(k => localStorage.removeItem(k)); Object.entries(data || {}).forEach(([k, v]) => { if (synced(k)) try { localStorage.setItem(k, v); } catch (e) {} }); };
try {
  if (!mark || mark.login !== me.login) {
    // на этом устройстве раньше был другой аккаунт → его прогресс убираем, загружаем свой
    if (mark && mark.login !== me.login) writeAll(prog.data);
    // первый вход на этом устройстве: если на сервере пусто — берём то, что уже было в браузере
    else if (prog.v > 0) writeAll(prog.data);
    mark = { login:me.login, v:prog.v, h:prog.v > 0 ? hash(snapshot()) : '' };
  } else if (prog.v > mark.v && hash(snapshot()) === mark.h) {
    // на сервере новее (занимались с другого устройства), а здесь ничего не менялось
    writeAll(prog.data); mark.v = prog.v; mark.h = hash(snapshot());
  }
  localStorage.setItem(MARK, JSON.stringify(mark));
} catch (e) {}

let busy = false;
async function push(keepalive){
  if (busy) return;
  let snap, h;
  try { snap = snapshot(); h = hash(snap); } catch (e) { return; }
  if (h === mark.h) return;
  busy = true;
  try {
    const r = await fetch('/api/progress', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ data:snap }), keepalive:!!keepalive && JSON.stringify(snap).length < 60000, credentials:'same-origin' });
    if (r.status === 401 || r.status === 403) { location.href = '/login.html' + (r.status === 403 ? '?expired=1' : ''); return; }
    if (r.ok) { const j = await r.json(); mark = { login:me.login, v:j.v, h }; localStorage.setItem(MARK, JSON.stringify(mark)); }
  } catch (e) {} finally { busy = false; }
}
setInterval(push, 15000);
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(true); });
addEventListener('pagehide', () => push(true));

async function logout(){
  await push();
  try { await fetch('/api/logout', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:'{}' }); } catch (e) {}
  try { keys().forEach(k => localStorage.removeItem(k)); localStorage.removeItem(MARK); } catch (e) {}
  location.href = '/login.html?bye=1';
}

/* ---------- интерфейс ---------- */
const CSS = `.acc{position:relative;display:flex;align-items:center;gap:8px;flex:none}
.acc-btn{display:flex;align-items:center;gap:8px;border:2.5px solid var(--ink);border-radius:999px;background:var(--paper);padding:3px 10px 3px 3px;font-weight:800;font-size:13px;cursor:pointer;color:var(--ink);max-width:190px}
.acc-btn .av{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--violet);color:#fff;font-family:var(--display);font-size:13px;flex:none;border:2px solid var(--ink)}
.acc-btn .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.acc-pop{position:absolute;right:0;top:calc(100% + 10px);width:260px;background:var(--paper);border:2.5px solid var(--ink);border-radius:18px;box-shadow:6px 6px 0 var(--ink);padding:14px;display:none;z-index:80;font-size:14px}
.acc-pop.on{display:block}
.acc-pop b{display:block;font-family:var(--display);font-size:15px;line-height:1.2}
.acc-pop small{color:var(--muted);font-weight:700}
.acc-pop .sub{margin:10px 0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--green) 14%,transparent);font-weight:800}
.acc-pop .sub.warn{background:color-mix(in srgb,var(--red) 16%,transparent)}
.acc-pop a,.acc-pop button.lnk{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:0;background:none;padding:9px 8px;border-radius:10px;font-weight:800;text-decoration:none;cursor:pointer;color:var(--ink);font-size:14px}
.acc-pop a:hover,.acc-pop button.lnk:hover{background:var(--soft)}
.nav-links a.my-link{background:var(--yellow);border:2px solid var(--ink)}
.nav-links a[aria-current="page"]{background:var(--ink);color:var(--bg)}
.nav-more{position:relative;flex:none}
.nav-more[hidden]{display:none}
.nav-more-btn{display:flex;align-items:center;gap:6px;font:inherit;font-weight:800;font-size:14px;color:var(--ink);background:var(--paper);border:2px solid var(--ink);border-radius:999px;padding:6px 12px;cursor:pointer;white-space:nowrap}
.ni{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.nav-links a{display:inline-flex;align-items:center;gap:7px}
.acc-pop .ni{width:18px;height:18px}
.chev{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s cubic-bezier(.2,.8,.2,1)}
.nav-more-btn:hover,.nav-more.on .nav-more-btn{background:var(--ink);color:var(--bg)}
.nav-more.on .nav-more-btn .chev{transform:rotate(180deg)}
.nav-more-pop{position:absolute;right:0;top:calc(100% + 12px);min-width:210px;background:var(--paper);border:2.5px solid var(--ink);border-radius:18px;box-shadow:6px 6px 0 var(--ink);padding:8px;display:none;z-index:80}
.nav-more.on .nav-more-pop{display:grid;gap:2px}
.nav-more-pop a{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:800;font-size:14px;padding:9px 12px;border-radius:12px;white-space:nowrap;color:var(--ink)}
.nav-more-pop a:hover{background:var(--soft)}
.nav-more-pop a[aria-current="page"]{background:var(--ink);color:var(--bg)}
.nav-more-pop a.my-link{border:2px solid var(--ink)}
@media (min-width:981px){.nav .wrap{width:min(1440px,100% - 40px);gap:14px}
.nav .wrap>.nav-links{flex:1 1 0;min-width:0;flex-wrap:nowrap;overflow:hidden;justify-content:flex-start;gap:2px}
.nav .wrap>.nav-links>a:first-child{margin-left:auto}
.nav .wrap>.nav-links a{white-space:nowrap;flex:none}
.nav .wrap>.logo,.nav .wrap>.pill-progress{flex:none}
.nav .xp-pill{gap:8px;padding:4px 12px 4px 5px}
.nav .xp-pill .xp-mini{width:38px}
.acc-btn .nm{max-width:110px}}
@media (max-width:1499px){.acc-btn .nm{display:none}.acc-btn{padding:3px}}
.exp-bar{background:var(--red);color:#fff;font-weight:800;text-align:center;padding:8px 16px;font-size:14px;border-bottom:2.5px solid var(--ink)}
.exp-bar a{color:#fff}
.plan-lock{position:fixed;inset:0;z-index:200;background:rgba(22,20,15,.55);display:grid;place-items:center;padding:20px}
.plan-lock>div{max-width:440px;background:var(--paper);border:2.5px solid var(--ink);border-radius:22px;box-shadow:8px 8px 0 var(--ink);padding:28px;text-align:center}
.plan-lock h3{margin:10px 0 8px;font-size:22px}
.plan-lock p{color:var(--muted);margin-bottom:18px}
.kk-note{position:fixed;left:16px;bottom:16px;z-index:90;max-width:320px;background:var(--paper);border:2.5px solid var(--ink);border-radius:16px;box-shadow:4px 4px 0 var(--ink);padding:12px 40px 12px 14px;font-size:14px;font-weight:700}
.kk-note button{position:absolute;right:8px;top:6px;border:0;background:none;font-size:18px;cursor:pointer}
@media (max-width:700px){.acc-btn .nm{display:none}.acc-btn{padding:3px}}
@media (max-width:980px){.nav .wrap{gap:10px}.nav .wrap>.acc{margin-left:auto}.nav .wrap>.acc~.pill-progress{margin-left:0}.nav .wrap>.logo{flex:none}}
@media (max-width:560px){.nav .wrap{gap:8px}.nav .logo{font-size:0;gap:0}
.nav .xp-pill{gap:6px;padding:3px 9px 3px 3px;box-shadow:2px 2px 0 var(--ink)}.nav .xp-pill .lvl{display:none}
.nav .lang-sw button{padding:6px 8px;font-size:11px}.nav .menu-btn{width:40px;height:38px;flex:none}}
@media (max-width:400px){.nav .wrap{gap:5px;width:calc(100% - 28px)}.nav .lang-sw button{padding:5px 7px}}`;

const plan = me.plan || {};
const isAdmin = me.role === 'admin';

function subLine(){
  if (me.daysLeft == null) return `<div class="sub">∞ ${esc(t('Администратор'))}</div>`;
  const warn = me.daysLeft <= 3;
  const until = me.expires ? new Date(me.expires).toLocaleDateString('ru-RU', { day:'numeric', month:'numeric', year:'numeric' }) : '';
  return `<div class="sub${warn ? ' warn' : ''}">⏳ <span>Осталось ${me.daysLeft} ${plural(me.daysLeft)}</span><br><small><span>Подписка до</span> <span data-noi18n>${esc(until)}</span></small></div>`;
}

/* ---------- иконки (одна толщина линии, без эмодзи) ---------- */
const IC = {
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  admin:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a2.1 2.1 0 0 0 3 3l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4Z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  palette:'<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.7-.8 1.7-1.6 0-1.2-1-1.5-1-2.6 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.3 17 3 12 3Z"/><circle cx="7.5" cy="11.5" r="1.2" fill="currentColor"/><circle cx="10" cy="7.3" r="1.2" fill="currentColor"/><circle cx="14.8" cy="7.3" r="1.2" fill="currentColor"/>',
  briefcase:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V7M3 13h18"/>',
  folder:'<path d="M3 7.5a2.5 2.5 0 0 1 2.5-2.5h3.8l2.2 2.2h7a2.5 2.5 0 0 1 2.5 2.5v8.3a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18Z"/>',
  book:'<path d="M2.5 5h6a3.5 3.5 0 0 1 3.5 3.5V20a2.5 2.5 0 0 0-2.5-2.5h-7ZM21.5 5h-6A3.5 3.5 0 0 0 12 8.5V20a2.5 2.5 0 0 1 2.5-2.5h7Z"/>',
  games:'<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.3" r="1.1" fill="currentColor"/><circle cx="18" cy="13.7" r="1.1" fill="currentColor"/>',
  books:'<rect x="3" y="4" width="4.5" height="16" rx="1"/><rect x="9.5" y="4" width="4.5" height="16" rx="1"/><path d="m16 5.6 3.4-.9 3.1 14.6-3.4.9Z"/>',
  people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.4a6.5 6.5 0 0 1 3.5 5.6"/>',
  tools:'<path d="m4 20 1-4L16 5a2.1 2.1 0 0 1 3 3L8 19Z"/><path d="m14 7 3 3"/>',
  quiz:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
  route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
  file:'<path d="M6 2.5h8l5 5V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V4a1.5 1.5 0 0 1 1-1.5Z"/><path d="M14 2.5v5h5M8.5 13h7M8.5 17h4.5"/>',
  send:'<path d="M21.5 2.5 11 13M21.5 2.5 15 21.5l-4-8.5-8.5-4Z"/>',
  key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3M16.5 6.5l3 3M14 9l2 2"/>',
  logout:'<path d="M9 21H5.5A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3H9M16 17l5-5-5-5M21 12H9"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  sliders:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3.5M8.5 20.5h7M10 17.5h4"/>'
};
const icon = (k, cls = 'ni') => IC[k] ? `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[k]}</svg>` : '';
window.D01Icon = icon;
function iconFor(href){
  const h = href || '';
  if (/my\.html/.test(h)) return 'target';
  if (/admin\.html/.test(h)) return 'admin';
  if (/studio\.html/.test(h)) return 'palette';
  if (/career\.html/.test(h)) return 'briefcase';
  if (/portfolio\.html/.test(h)) return 'folder';
  if (/reader\.html/.test(h)) return 'book';
  const m = h.match(/#(\w+)/); const a = m && m[1];
  return { program:'calendar', games:'games', books:'books', people:'people', tools:'tools', quiz:'quiz', track:'route', artifacts:'file', apps:'send' }[a] || '';
}
const EMOJI = /^[\s\p{Extended_Pictographic}️‍]+/u;
function decorate(a){
  if (a.querySelector('svg.ni')) return;
  const tn = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
  if (tn) tn.textContent = tn.textContent.replace(EMOJI, '');
  const k = iconFor(a.getAttribute('href'));
  if (k) a.insertAdjacentHTML('afterbegin', icon(k));
}

/* Ссылки, которые не влезают в строку меню, переезжают в «Ещё ▾» (на широком экране).
   На узком всё остаётся в списке-бургере. */
function priorityNav(links){
  const items = [...links.children];
  items.forEach(decorate);
  const here = location.pathname.replace(/^\//, '') || 'index.html';
  items.forEach(a => {
    const href = a.getAttribute('href') || '';
    if (!href.includes('#') && href.split('?')[0] === here) a.setAttribute('aria-current', 'page');
  });
  const more = document.createElement('div'); more.className = 'nav-more'; more.hidden = true;
  more.innerHTML = `<button type="button" class="nav-more-btn" aria-haspopup="true" aria-expanded="false">${esc(t('Ещё'))}${icon('chevron', 'chev')}</button><div class="nav-more-pop" role="menu"></div>`;
  links.after(more);
  const btn = more.firstElementChild, pop = more.lastElementChild;
  const close = () => { more.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', e => { e.stopPropagation(); const on = more.classList.toggle('on'); btn.setAttribute('aria-expanded', String(on)); });
  pop.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.addEventListener('click', e => { if (!more.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const desk = matchMedia('(min-width:981px)');
  const over = () => links.scrollWidth > links.clientWidth + 1;
  function fit(){
    items.forEach(a => links.appendChild(a));
    more.hidden = true; close();
    if (!desk.matches || !over()) return;
    more.hidden = false;
    for (let i = items.length - 1; i > 0 && over(); i--) pop.prepend(items[i]);
  }
  let raf = 0;
  const later = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  addEventListener('resize', later);
  if (desk.addEventListener) desk.addEventListener('change', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit(); setTimeout(fit, 200); setTimeout(fit, 800);
}

function mount(){
  document.querySelectorAll('[data-ic]').forEach(el => { if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', icon(el.dataset.ic, 'dic')); });
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const navWrap = document.querySelector('#nav .wrap'), links = document.getElementById('navLinks'), studioTop = document.querySelector('.s-top');
  // ссылки «Мой курс» и «Админка»
  if (links) {
    links.insertAdjacentHTML('afterbegin', `<a class="my-link" href="my.html">🎯 ${esc(t('Мой курс'))}</a>${isAdmin ? `<a href="admin.html">🛠 ${esc(t('Админка'))}</a>` : ''}`);
  }
  // язык + аккаунт
  const acc = document.createElement('div'); acc.className = 'acc';
  if (window.I18N) acc.appendChild(I18N.toggle());
  const initial = (me.name || me.login).trim().charAt(0).toUpperCase();
  acc.insertAdjacentHTML('beforeend', `<button class="acc-btn" type="button" aria-haspopup="true" title="${esc(me.name)}"><span class="av">${esc(initial)}</span><span class="nm" data-noi18n>${esc(me.name)}</span></button>
    <div class="acc-pop" role="menu"><b data-noi18n>${esc(me.name)}</b><small data-noi18n>@${esc(me.login)}</small>${subLine()}
      <a href="my.html">${icon('target')}${esc(t('Мой курс'))}</a>${isAdmin ? `<a href="admin.html">${icon('admin')}${esc(t('Админка'))}</a>` : ''}<a href="my.html#password">${icon('key')}${esc(t('Сменить пароль'))}</a><button class="lnk" type="button" data-out>${icon('logout')}${esc(t('Выйти'))}</button></div>`);
  const pop = acc.querySelector('.acc-pop');
  acc.querySelector('.acc-btn').addEventListener('click', e => { e.stopPropagation(); pop.classList.toggle('on'); });
  document.addEventListener('click', e => { if (!acc.contains(e.target)) pop.classList.remove('on'); });
  acc.querySelector('[data-out]').addEventListener('click', logout);
  if (navWrap) {
    const pill = navWrap.querySelector('.pill-progress'), menu = navWrap.querySelector('.menu-btn');
    navWrap.insertBefore(acc, pill || menu || null);
    if (links) priorityNav(links);
  } else if (studioTop) { acc.style.marginLeft = 'auto'; studioTop.appendChild(acc); }
  else { acc.style.cssText = 'position:fixed;right:16px;top:12px;z-index:90'; document.body.appendChild(acc); }

  // подписка скоро закончится
  if (me.daysLeft != null && me.daysLeft <= 3) {
    const bar = document.createElement('div'); bar.className = 'exp-bar';
    bar.innerHTML = `⏳ <span>Осталось ${me.daysLeft} ${plural(me.daysLeft)}</span> · <span>Чтобы продлить доступ, напиши преподавателю.</span>`;
    document.body.prepend(bar);
  }

  // урок вне индивидуального курса
  if (/\/lesson\.html$/.test(location.pathname) && plan.strict) {
    const q = new URLSearchParams(location.search), c2 = q.get('c') === '2', d = parseInt(q.get('d'), 10);
    const list = (c2 ? plan.c2 : plan.c1) || [];
    if (d && !list.includes(d)) {
      const ov = document.createElement('div'); ov.className = 'plan-lock';
      ov.innerHTML = `<div><div style="font-size:44px">🎯</div><h3>${esc(t('Этот урок не входит в твой курс'))}</h3><p><span>Твой индивидуальный курс</span>: <span data-noi18n>«${esc(plan.title || 'Мой курс')}»</span></p><a class="btn btn-blue" href="my.html">${esc(t('Вернуться в мой курс'))} →</a></div>`;
      document.body.appendChild(ov);
    }
  }

}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

window.D01 = { me, push, logout };
})();
