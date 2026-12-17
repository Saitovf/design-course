/* =========================================================
   Конструктор портфолио: профиль, кейсы, картинки, темы,
   проверка готовности, экспорт сайта одним HTML-файлом
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = window.Play || { add(){}, unlock(){}, once(){}, save(){}, toast(){}, confetti(){}, state:{ gallery:[] } };
const toast = (m, ms) => P.toast ? P.toast(m, ms) : alert(m);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[m]));
const uid = () => Math.random().toString(36).slice(2, 10);
const KEY = 'design-portfolio';

/* ---------- хранилище картинок (IndexedDB) ---------- */
const idb = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('design-portfolio', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('img', mode), q = fn(t.objectStore('img')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return { get:k => tx('readonly', s => s.get(k)), set:(k, v) => tx('readwrite', s => s.put(v, k)), del:k => tx('readwrite', s => s.delete(k)), keys:() => tx('readonly', s => s.getAllKeys()), clear:() => tx('readwrite', s => s.clear()) };
})();
const IMG = {};
async function putImg(dataUrl){ const id = 'i' + uid(); IMG[id] = dataUrl; await idb.set(id, dataUrl); return id; }
function dropImg(id){ if (!id) return; delete IMG[id]; idb.del(id).catch(() => {}); }

/* ---------- данные ---------- */
const SECTIONS = [
  ['summary', 'Коротко', '3 строки: задача, твоя роль, результат. Для тех, кто дальше читать не будет.', 80],
  ['problem', 'Проблема', 'Ситуация, люди, цифры. Почему это важно. Без слова «приложение».', 150],
  ['research', 'Исследование', 'Что сделал: конкуренты, интервью, CJM. Коротко и по делу.', 150],
  ['insights', 'Инсайты', '3 вывода, каждый — с цитатой пользователя. Можно списком: строки с «- ».', 100],
  ['solution', 'Решение', 'Ключевой сценарий, скетчи, вайрфреймы, что изменил после теста.', 150],
  ['visual', 'Визуал', 'UI-kit, компоненты, ключевые экраны, состояния.', 80],
  ['results', 'Результат', 'Цифры «было/стало», итоги тестов, что достигнуто из целей.', 80],
  ['learnings', 'Выводы', 'Чему научился и что сделал бы дальше.', 60],
];
const blankCase = () => ({ id:uid(), title:'', subtitle:'', type:'UX/UI · Мобильное приложение', year:String(new Date().getFullYear()), role:'', duration:'', team:'Один дизайнер', tools:'Figma, Miro', concept:true, cover:null, metrics:'', sections:{}, gallery:[] });
const blank = () => ({ profile:{ name:'', role:'Junior UX/UI-дизайнер', city:'', tagline:'', about:'', skills:'Исследования, прототипирование, UI-kit, юзабилити-тесты, типографика', tools:'Figma, Penpot, Miro', email:'', tg:'', behance:'', site:'', photo:null, open:true }, cases:[blankCase()], theme:'bold', accent:'#2350E0' });
let D = blank(), cur = 0, tab = 'profile';
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.profile) D = Object.assign(blank(), s); } catch (e) {}
if (!D.cases.length) D.cases.push(blankCase());
let saveT, prevT;
function save(){ clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }, 300); }
const C_ = () => D.cases[cur] || D.cases[0];

/* ---------- темы ---------- */
const THEMES = {
  bold:  { n:'Баухауз', bg:'#F6F1E7', ink:'#16140F', card:'#FFFDF8', line:'#16140F', mut:'#5E5A52', r:'22px', bw:'3px', sh:'6px 6px 0 #16140F', hf:"'Unbounded',sans-serif", bf:"'Manrope',sans-serif" },
  swiss: { n:'Швейцарский', bg:'#FFFFFF', ink:'#111111', card:'#F4F4F2', line:'#111111', mut:'#666660', r:'0px', bw:'2px', sh:'none', hf:"'Manrope',sans-serif", bf:"'Manrope',sans-serif" },
  dark:  { n:'Тёмный', bg:'#121211', ink:'#F4F1EA', card:'#1D1C1A', line:'#34322E', mut:'#A8A296', r:'18px', bw:'1px', sh:'0 20px 50px rgba(0,0,0,.35)', hf:"'Unbounded',sans-serif", bf:"'Manrope',sans-serif" },
  warm:  { n:'Тёплый журнал', bg:'#FBF5EC', ink:'#2A2118', card:'#FFFFFF', line:'#E2D3BD', mut:'#7A6A58', r:'14px', bw:'1px', sh:'0 8px 24px rgba(80,50,20,.08)', hf:"'PT Serif',serif", bf:"'Manrope',sans-serif" },
};
const ACCENTS = ['#2350E0', '#E8432E', '#14A06B', '#7A5CFF', '#FF8A1F', '#00A3B4', '#FF77B0', '#16140F'];

/* ---------- сборка сайта ---------- */
function fmt(t){
  if (!t || !t.trim()) return '';
  return t.trim().split(/\n{2,}/).map(par => {
    const ls = par.split('\n');
    if (ls.every(l => /^\s*[-•]\s+/.test(l))) return '<ul>' + ls.map(l => `<li>${esc(l.replace(/^\s*[-•]\s+/, ''))}</li>`).join('') + '</ul>';
    return '<p>' + ls.map(esc).join('<br>') + '</p>';
  }).join('');
}
const metricsOf = c => (c.metrics || '').split('\n').map(l => l.split('|').map(x => x.trim())).filter(m => m[0]);
const list = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
const link = (u, t) => u ? `<a class="btn" href="${esc(/^(https?:|mailto:)/i.test(u) ? u : 'https://' + u)}" target="_blank" rel="noopener">${t}</a>` : '';
function buildSite(){
  const p = D.profile, th = THEMES[D.theme] || THEMES.bold, a = D.accent, im = id => (id && IMG[id]) || '';
  const name = p.name || 'Имя Фамилия';
  const tg = p.tg ? 'https://t.me/' + p.tg.replace(/^@|https?:\/\/t\.me\//g, '') : '';
  const contacts = [p.email ? `<a class="btn p" href="mailto:${esc(p.email)}">✉ ${esc(p.email)}</a>` : '', tg ? `<a class="btn" href="${esc(tg)}" target="_blank" rel="noopener">Telegram</a>` : '', link(p.behance, 'Behance'), link(p.site, 'Сайт / резюме')].join('');
  const cases = D.cases.filter(c => c.title);
  const css = `:root{--bg:${th.bg};--ink:${th.ink};--card:${th.card};--line:${th.line};--mut:${th.mut};--acc:${a};--r:${th.r};--bw:${th.bw};--sh:${th.sh};--hf:${th.hf};--bf:${th.bf}}
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}body{background:var(--bg);color:var(--ink);font-family:var(--bf);font-size:17px;line-height:1.65;-webkit-font-smoothing:antialiased}
a{color:inherit}img{max-width:100%;display:block}.w{width:min(1120px,100% - 40px);margin:0 auto}
header.top{display:flex;justify-content:space-between;align-items:center;padding:22px 0;gap:16px}.logo{font-family:var(--hf);font-weight:800;font-size:18px;text-decoration:none}
nav a{margin-left:22px;text-decoration:none;font-weight:700;font-size:15px}nav a:hover{color:var(--acc)}
.hero{padding:56px 0 70px}.badge{display:inline-flex;gap:8px;align-items:center;font-weight:800;font-size:13px;border:var(--bw) solid var(--line);border-radius:999px;padding:6px 14px;background:var(--card)}
.badge i{width:9px;height:9px;border-radius:50%;background:#14A06B;display:inline-block}
.hero h1{font-family:var(--hf);font-size:clamp(40px,7vw,86px);line-height:1.03;letter-spacing:-.03em;margin:22px 0;font-weight:800}.hero h1 em{font-style:normal;color:var(--acc)}
.hero .sub{font-size:20px;max-width:660px;color:var(--mut)}.cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:28px}
.btn{display:inline-block;padding:12px 22px;border-radius:999px;font-weight:800;font-size:15px;text-decoration:none;border:var(--bw) solid var(--line);background:var(--card);transition:transform .15s}.btn:hover{transform:translateY(-2px)}
.btn.p{background:var(--acc);color:#fff;border-color:var(--acc)}
section{padding:64px 0}h2.sec{font-family:var(--hf);font-size:clamp(28px,4vw,46px);margin-bottom:26px;letter-spacing:-.02em;font-weight:800}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:24px}
.card{display:block;text-decoration:none;background:var(--card);border:var(--bw) solid var(--line);border-radius:var(--r);overflow:hidden;box-shadow:var(--sh);transition:transform .2s}.card:hover{transform:translateY(-4px)}
.card .cv{aspect-ratio:16/10;background:var(--acc) center/cover no-repeat}.card .in{padding:20px 22px 22px}
.k{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.07em;color:var(--mut)}
.card h3{font-family:var(--hf);font-size:22px;line-height:1.2;margin:6px 0}.card p{color:var(--mut);font-size:15.5px}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.chip{font-size:12.5px;font-weight:800;border-radius:999px;padding:4px 11px;background:color-mix(in srgb,var(--acc) 16%,var(--card))}
.case{border-top:var(--bw) solid var(--line)}.case h2{font-family:var(--hf);font-size:clamp(32px,5vw,58px);line-height:1.05;letter-spacing:-.03em;margin:8px 0 10px;font-weight:800}
.case .lead{font-size:21px;color:var(--mut);max-width:62ch}
.concept{display:inline-block;font-size:12.5px;font-weight:800;padding:4px 12px;border-radius:999px;border:1.5px dashed var(--mut);color:var(--mut);margin-top:14px}
.cover{border-radius:var(--r);overflow:hidden;border:var(--bw) solid var(--line);margin:28px 0;box-shadow:var(--sh)}
.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:22px 0}.meta div{background:var(--card);border:var(--bw) solid var(--line);border-radius:calc(var(--r)*.6);padding:12px 16px;font-weight:600}
.meta b{display:block;font-size:11.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--mut);margin-bottom:2px}
.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:26px 0}.metric{background:var(--acc);color:#fff;border-radius:var(--r);padding:20px 22px}
.metric b{font-family:var(--hf);font-size:32px;display:block;line-height:1.1;margin-bottom:4px}
.blk{display:grid;grid-template-columns:230px 1fr;gap:34px;padding:30px 0;border-top:1px solid var(--line)}.blk h3{font-family:var(--hf);font-size:20px;line-height:1.2}
.blk .t p{margin-bottom:12px;max-width:68ch}.blk .t ul{margin:0 0 12px 22px}.blk .t li{margin-bottom:6px}.blk.sum .t{font-size:20px;font-weight:600}
figure{margin:28px 0}figure img{border-radius:var(--r);border:var(--bw) solid var(--line);width:100%}figcaption{font-size:14px;color:var(--mut);margin-top:10px}
.back{display:inline-block;margin-top:24px;font-weight:800;text-decoration:none;color:var(--acc)}
.about{display:grid;grid-template-columns:280px 1fr;gap:40px;align-items:start}.about img{border-radius:var(--r);border:var(--bw) solid var(--line);aspect-ratio:1;object-fit:cover;width:100%}
.about .txt{font-size:19px}.about h3{font-size:13px;text-transform:uppercase;letter-spacing:.07em;color:var(--mut);margin:22px 0 8px}
.foot{padding:72px 0 60px;border-top:var(--bw) solid var(--line)}.foot h2{font-family:var(--hf);font-size:clamp(34px,5vw,64px);line-height:1.05;margin-bottom:22px;font-weight:800}
.small{font-size:13px;color:var(--mut);margin-top:40px}
@media(max-width:760px){.blk,.about{grid-template-columns:1fr;gap:10px}nav{display:none}.hero{padding-top:30px}.about img{max-width:220px}}
@media print{nav,.cta,.back{display:none}.card,.metric,.cover{box-shadow:none}.case{break-before:page}}`;
  const caseCards = cases.map((c, i) => `<a class="card" href="#case-${i + 1}"><div class="cv" style="${im(c.cover) ? `background-image:url(${im(c.cover)})` : ''}"></div><div class="in"><div class="k">${esc(c.type)} · ${esc(c.year)}</div><h3>${esc(c.title)}</h3><p>${esc(c.subtitle)}</p>${metricsOf(c).length ? `<div class="chips">${metricsOf(c).slice(0, 3).map(m => `<span class="chip">${esc(m[0])}${m[1] ? ' · ' + esc(m[1]) : ''}</span>`).join('')}</div>` : ''}</div></a>`).join('');
  const caseFull = cases.map((c, i) => {
    const s = c.sections || {}, ms = metricsOf(c);
    const blk = key => { const sec = SECTIONS.find(x => x[0] === key); return s[key] && s[key].trim() ? `<div class="blk${key === 'summary' ? ' sum' : ''}"><h3>${sec[1]}</h3><div class="t">${fmt(s[key])}</div></div>` : ''; };
    const gal = (c.gallery || []).filter(g => im(g.img)).map(g => `<figure><img src="${im(g.img)}" alt="${esc(g.cap || c.title)}" loading="lazy">${g.cap ? `<figcaption>${esc(g.cap)}</figcaption>` : ''}</figure>`);
    const half = Math.ceil(gal.length / 2);
    return `<section class="case" id="case-${i + 1}"><div class="w">
      <div class="k">Кейс ${i + 1} · ${esc(c.type)} · ${esc(c.year)}</div><h2>${esc(c.title)}</h2>${c.subtitle ? `<p class="lead">${esc(c.subtitle)}</p>` : ''}${c.concept ? '<span class="concept">Учебный концепт — не связан с компанией</span>' : ''}
      ${im(c.cover) ? `<div class="cover"><img src="${im(c.cover)}" alt="${esc(c.title)}"></div>` : ''}
      <div class="meta">${c.role ? `<div><b>Роль</b>${esc(c.role)}</div>` : ''}${c.duration ? `<div><b>Сроки</b>${esc(c.duration)}</div>` : ''}${c.team ? `<div><b>Команда</b>${esc(c.team)}</div>` : ''}${c.tools ? `<div><b>Инструменты</b>${esc(c.tools)}</div>` : ''}</div>
      ${ms.length ? `<div class="metrics">${ms.map(m => `<div class="metric"><b>${esc(m[0])}</b>${esc(m[1] || '')}</div>`).join('')}</div>` : ''}
      ${blk('summary')}${blk('problem')}${blk('research')}${blk('insights')}${gal.slice(0, half).join('')}${blk('solution')}${blk('visual')}${gal.slice(half).join('')}${blk('results')}${blk('learnings')}
      <a class="back" href="#work">← Ко всем работам</a></div></section>`;
  }).join('');
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(name)} — ${esc(p.role)}</title><meta name="description" content="${esc(p.tagline || p.role)}">
<link href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Manrope:wght@400;600;700;800&family=PT+Serif:wght@400;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<div class="w"><header class="top"><a class="logo" href="#">${esc(name)}</a><nav><a href="#work">Кейсы</a><a href="#about">Обо мне</a><a href="#contact">Контакты</a></nav></header></div>
<div class="w hero">${p.open ? '<span class="badge"><i></i>Открыт к предложениям</span>' : ''}<h1>${esc(p.role || 'Дизайнер')}${p.city ? `<br><em>${esc(p.city)}</em>` : ''}</h1>${p.tagline ? `<p class="sub">${esc(p.tagline)}</p>` : ''}<div class="cta">${cases.length ? '<a class="btn p" href="#work">Смотреть кейсы ↓</a>' : ''}${contacts}</div></div>
<section id="work"><div class="w"><h2 class="sec">Избранные кейсы</h2><div class="cards">${caseCards || '<p>Добавь первый кейс в конструкторе.</p>'}</div></div></section>
${caseFull}
<section id="about" class="case"><div class="w about">${im(p.photo) ? `<img src="${im(p.photo)}" alt="${esc(name)}">` : '<div></div>'}<div><h2 class="sec">Обо мне</h2><div class="txt">${fmt(p.about) || '<p>Расскажи о себе в конструкторе.</p>'}</div>${list(p.skills).length ? `<h3>Навыки</h3><div class="chips">${list(p.skills).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}${list(p.tools).length ? `<h3>Инструменты</h3><div class="chips">${list(p.tools).map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>` : ''}</div></div></section>
<footer class="foot" id="contact"><div class="w"><h2>Давайте поработаем вместе</h2><div class="cta">${contacts || '<span>Добавь контакты в конструкторе.</span>'}</div><p class="small">© ${new Date().getFullYear()} ${esc(name)}</p></div></footer>
</body></html>`;
}
function preview(){ clearTimeout(prevT); prevT = setTimeout(() => { const f = $('#prev'), y = f.contentWindow ? f.contentWindow.scrollY : 0; f.srcdoc = buildSite(); f.onload = () => { try { f.contentWindow.scrollTo(0, y); } catch (e) {} }; }, 350); }

/* ---------- проверка готовности ---------- */
function checks(){
  const p = D.profile, cs = D.cases.filter(c => c.title), m = cs[0], s = (m && m.sections) || {}, L = k => (s[k] || '').trim().length;
  const contactsN = [p.email, p.tg, p.behance, p.site].filter(x => x && x.trim()).length;
  return [
    [8, !!(p.name && p.role), 'Имя и роль', 'Заполни имя и роль: «Junior UX/UI-дизайнер».', 'profile'],
    [6, (p.tagline || '').length >= 30, 'Слоган', 'Одна фраза: кто ты и чем полезен. Например: «Проектирую понятные интерфейсы на основе исследований».', 'profile'],
    [8, (p.about || '').length >= 150, 'О себе', 'Напиши 3–5 предложений (от 150 символов): путь в дизайн, что умеешь, что ищешь.', 'profile'],
    [8, !!(p.email || p.tg), 'Почта или Telegram', 'Без контакта с тобой не свяжутся.', 'profile'],
    [3, contactsN >= 2, 'Минимум 2 контакта', 'Добавь второй контакт: Behance или ссылку на резюме.', 'profile'],
    [3, !!p.photo, 'Фото', 'Живое фото повышает доверие. Необязательно, но желательно.', 'profile'],
    [4, list(p.skills).length >= 3, 'Навыки', 'Перечисли 3+ навыка через запятую.', 'profile'],
    [8, cs.length >= 2, 'Два кейса', 'Добавь второй кейс — например, айдентику «Зерно» из первого месяца.', 'cases'],
    [6, !!(m && m.cover), 'Обложка главного кейса', 'Обложка решает, откроют ли кейс. Задание 23 трека.', 'cases'],
    [4, !!(m && m.role), 'Твоя роль', 'Укажи, что делал именно ты.', 'cases'],
    [6, !!(m && metricsOf(m).length >= 2), 'Цифры на обложке', 'Добавь 2–3 метрики: «48 → 14 сек | время заказа».', 'cases'],
    [8, L('problem') >= 150, 'Проблема', 'Опиши ситуацию, людей и цифры (от 150 символов).', 'cases'],
    [8, L('research') >= 150, 'Исследование', 'Что сделал и что узнал (от 150 символов).', 'cases'],
    [4, L('insights') >= 80, 'Инсайты', '3 вывода с цитатами пользователей.', 'cases'],
    [8, L('solution') >= 150, 'Решение', 'Сценарий, скетчи, итерации после теста (от 150 символов).', 'cases'],
    [8, /\d/.test(s.results || ''), 'Результат с цифрами', 'Добавь измеренный результат: время, успешность, оценки.', 'cases'],
    [4, L('learnings') >= 40, 'Выводы', 'Чему научился и что сделал бы дальше.', 'cases'],
    [8, !!(m && (m.gallery || []).length >= 4), '4+ изображения в главном кейсе', 'Исследование, вайрфреймы, UI-kit, финальные экраны.', 'cases'],
  ];
}
function score(){ const c = checks(), t = c.reduce((a, x) => a + x[0], 0), g = c.reduce((a, x) => a + (x[1] ? x[0] : 0), 0); return Math.round(g / t * 100); }
function updScore(){ const s = score(); $('#tabScore').textContent = s + '%'; if (s >= 90) P.unlock('ready90'); return s; }

/* ---------- редактор ---------- */
const fld = (k, label, val, o = {}) => {
  const id = 'f' + uid(), cnt = o.min ? `<small data-cnt="${k}">${(val || '').length}/${o.min}+</small>` : '';
  const input = o.area ? `<textarea id="${id}" data-k="${k}" rows="${o.rows || 4}" placeholder="${esc(o.ph || '')}">${esc(val)}</textarea>` : `<input id="${id}" data-k="${k}" value="${esc(val)}" placeholder="${esc(o.ph || '')}">`;
  return `<label class="fld" for="${id}"><span>${label}${cnt}</span>${input}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</label>`;
};
const imgBox = (id, act, label) => `<div class="fld"><span>${label}</span><div class="img-drop">${id && IMG[id] ? `<img src="${IMG[id]}" alt="">` : '<span class="ph">🖼</span>'}<button class="btn xs" data-act="${act}">Загрузить</button>${id ? `<button class="btn xs" data-act="${act}-del">Убрать</button>` : ''}</div></div>`;
function render(){
  $$('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const p = D.profile, ed = $('#ed');
  if (tab === 'profile') ed.innerHTML = `
    <div class="grp"><h3>👤 Кто ты</h3>${imgBox(p.photo, 'photo', 'Фото (необязательно)')}
      <div class="row2">${fld('profile.name', 'Имя и фамилия', p.name, { ph:'Анна Смирнова' })}${fld('profile.city', 'Город', p.city, { ph:'Москва · удалённо' })}</div>
      ${fld('profile.role', 'Роль', p.role, { ph:'Junior UX/UI-дизайнер' })}
      ${fld('profile.tagline', 'Слоган', p.tagline, { ph:'Проектирую понятные интерфейсы на основе исследований', hint:'Одна фраза на первом экране: кто ты и чем полезен.' })}
      ${fld('profile.about', 'О себе', p.about, { area:true, rows:5, min:150, ph:'Путь в дизайн, что умеешь, что ищешь…', hint:'3–5 предложений. Прошлый опыт в другой сфере — это плюс, расскажи о нём.' })}
      <label class="fld"><span>Статус</span><span style="font-weight:600;display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="profile.open" ${p.open ? 'checked' : ''} style="width:auto"> Открыт к предложениям</span></label></div>
    <div class="grp"><h3>🧠 Навыки</h3>${fld('profile.skills', 'Навыки (через запятую)', p.skills)}${fld('profile.tools', 'Инструменты (через запятую)', p.tools)}</div>
    <div class="grp"><h3>📬 Контакты</h3><div class="row2">${fld('profile.email', 'Почта', p.email, { ph:'name@mail.ru' })}${fld('profile.tg', 'Telegram', p.tg, { ph:'@username' })}</div>
      <div class="row2">${fld('profile.behance', 'Behance', p.behance, { ph:'behance.net/username' })}${fld('profile.site', 'Сайт или резюме', p.site, { ph:'ссылка на PDF или сайт' })}</div></div>`;
  if (tab === 'cases') {
    const c = C_(), s = c.sections || {};
    ed.innerHTML = `<div class="case-list">${D.cases.map((k, i) => `<div class="case-it${i === cur ? ' on' : ''}" data-case="${i}"><span class="cv" style="${k.cover && IMG[k.cover] ? `background-image:url(${IMG[k.cover]})` : ''}"></span><span><b>${esc(k.title || 'Без названия')}</b><small>${esc(k.type)}</small></span><span class="acts"><button data-cmv="-1" data-i="${i}" title="Выше">▲</button><button data-cmv="1" data-i="${i}" title="Ниже">▼</button><button data-cdel="${i}" title="Удалить">🗑</button></span></div>`).join('')}</div>
      <div style="display:flex;gap:8px;margin-bottom:14px"><button class="btn xs" data-act="case-add">＋ Новый кейс</button></div>
      ${!D.cases[0].title ? '<div class="note-ex">Совет: главный UX/UI-кейс ставь первым. Второй — айдентика «Зерно» из первого месяца курса.</div>' : ''}
      <div class="grp"><h3>📌 Основное</h3>${fld('case.title', 'Название-обещание', c.title, { ph:'Кофе без очереди за 2 минуты', hint:'Не «Приложение кофейни», а результат для людей.' })}
        ${fld('case.subtitle', 'Подзаголовок', c.subtitle, { ph:'Предзаказ для сети кофеен: исследование, прототип, 2 теста' })}
        <div class="row2">${fld('case.type', 'Тип', c.type)}${fld('case.year', 'Год', c.year)}</div>
        <div class="row2">${fld('case.role', 'Твоя роль', c.role, { ph:'UX-исследование, UX/UI' })}${fld('case.duration', 'Сроки', c.duration, { ph:'4 недели' })}</div>
        <div class="row2">${fld('case.team', 'Команда', c.team)}${fld('case.tools', 'Инструменты', c.tools)}</div>
        <label class="fld"><span>Честная пометка</span><span style="font-weight:600;display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="case.concept" ${c.concept ? 'checked' : ''} style="width:auto"> Учебный концепт (не коммерческий проект)</span></label>
        ${imgBox(c.cover, 'cover', 'Обложка (16:10, от 1600 px)')}
        ${fld('case.metrics', 'Цифры результата', c.metrics, { area:true, rows:3, ph:'48 → 14 сек | время повторного заказа\n5 из 5 | справились без подсказок\n4,6 / 5 | оценка удобства', hint:'По одной на строку: значение | подпись. Покажутся крупно на странице кейса.' })}</div>
      <div class="grp"><h3>📝 История кейса</h3>${SECTIONS.map(([k, n, h, m]) => fld('case.sec.' + k, n, s[k], { area:true, rows:k === 'summary' ? 3 : 5, min:m, hint:h })).join('')}</div>
      <div class="grp"><h3>🖼 Изображения</h3><div class="gal">${(c.gallery || []).map((g, i) => `<div class="gal-it"><img src="${IMG[g.img] || ''}" alt=""><input data-gcap="${i}" value="${esc(g.cap)}" placeholder="Подпись: что здесь главное"><span><button data-gmv="-1" data-i="${i}" title="Выше">▲</button><button data-gdel="${i}" title="Удалить">✕</button></span></div>`).join('') || '<span class="hint">Добавь 4–10 изображений: исследование, CJM, скетчи, вайрфреймы, UI-kit, экраны.</span>'}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn xs" data-act="gal-add">＋ Загрузить изображения</button><button class="btn xs" data-act="gal-studio">🎨 Из галереи Студии</button></div></div>`;
  }
  if (tab === 'style') ed.innerHTML = `<div class="grp"><h3>🎨 Тема оформления</h3><div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button class="theme${D.theme === k ? ' on' : ''}" data-theme="${k}"><i style="background:${t.bg};box-shadow:inset 0 -18px 0 ${t.card}, inset 20px 0 0 ${D.accent}"></i><b>${t.n}</b></button>`).join('')}</div></div>
    <div class="grp"><h3>🎯 Акцентный цвет</h3><div class="accs">${ACCENTS.map(c => `<button style="background:${c}" data-acc="${c}" class="${D.accent === c ? 'on' : ''}" title="${c}"></button>`).join('')}<input type="color" data-acc-custom value="${D.accent}" style="width:44px;height:34px;border:2px solid var(--ink);border-radius:10px;padding:2px"></div>
      <p class="hint" style="margin-top:10px;font-size:13px;color:var(--muted)">Возьми основной цвет главного кейса — так портфолио и кейс будут выглядеть единой системой.</p></div>
    <div class="grp"><h3>🌐 Как опубликовать</h3><ol class="olist" style="font-size:14px"><li>Нажми «Скачать сайт» — получишь файл portfolio.html.</li><li>Создай папку, положи файл и переименуй в <b>index.html</b>.</li><li>Перетащи папку на <a href="https://app.netlify.com/drop" target="_blank" rel="noopener">app.netlify.com/drop</a> — через минуту будет ссылка.</li><li>Или загрузи файл в GitHub-репозиторий и включи GitHub Pages.</li><li>Проверь ссылку на телефоне и в режиме инкогнито.</li></ol></div>`;
  if (tab === 'check') {
    const c = checks(), s = updScore();
    ed.innerHTML = `<div class="grp"><div class="score-big"><span class="score-ring" style="--p:${s};--sc-c:${s >= 90 ? 'var(--green)' : s >= 60 ? 'var(--orange)' : 'var(--red)'}"><b>${s}%</b></span><div><b style="font-family:var(--display);font-size:18px">${s >= 90 ? 'Готово к отправке!' : s >= 60 ? 'Почти готово' : 'Есть над чем поработать'}</b><p class="hint" style="font-size:13.5px;color:var(--muted)">Проверка по критериям, которые смотрят на портфолио-ревью. Цель — 90%+.</p></div></div>
      ${c.map(([w, ok, t, tip, tb]) => `<div class="chk-it ${ok ? 'ok' : 'no'}"><span class="ic">${ok ? '✓' : ''}</span><span><b>${t}</b> <small style="display:inline;color:var(--muted)">· ${w} баллов</small>${ok ? '' : `<small>${tip} <a href="#" data-go="${tb}">Исправить →</a></small>`}</span></div>`).join('')}</div>
      <div class="grp"><h3>👀 Человеческая проверка</h3><ul class="list" style="list-style:none;font-size:14px;display:grid;gap:6px"><li>☐ Показал портфолио опытному дизайнеру</li><li>☐ Друг за 1 минуту пересказал главный кейс</li><li>☐ Нет опечаток (прочитай вслух)</li><li>☐ Все ссылки открываются</li><li>☐ Сайт открыт на телефоне</li></ul></div>`;
  }
  updScore();
}

/* ---------- события редактора ---------- */
function setK(k, v){
  if (k.startsWith('profile.')) D.profile[k.slice(8)] = v;
  else if (k.startsWith('case.sec.')) { const c = C_(); c.sections = c.sections || {}; c.sections[k.slice(9)] = v; }
  else if (k.startsWith('case.')) C_()[k.slice(5)] = v;
}
$('#ed').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.k) {
    setK(t.dataset.k, t.type === 'checkbox' ? t.checked : t.value);
    const cnt = $(`[data-cnt="${t.dataset.k}"]`); if (cnt) { const min = cnt.textContent.split('/')[1]; cnt.textContent = `${t.value.length}/${min}`; cnt.style.color = t.value.length >= parseInt(min, 10) ? 'var(--green)' : ''; }
    if (t.dataset.k === 'case.title') { const it = $(`.case-it.on b`); if (it) it.textContent = t.value || 'Без названия'; }
  }
  if (t.dataset.gcap != null) C_().gallery[+t.dataset.gcap].cap = t.value;
  if (t.dataset.accCustom != null) { D.accent = t.value.toUpperCase(); }
  save(); preview(); updScore();
});
$('#ed').addEventListener('change', e => { if (e.target.type === 'checkbox' && e.target.dataset.k) { setK(e.target.dataset.k, e.target.checked); save(); preview(); } });
let pending = null;
function pick(multi, cb){ pending = cb; (multi ? $('#fileMulti') : $('#fileIn')).click(); }
async function fileToData(file, max = 1800){
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .86)); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); }; im.src = url;
  });
}
['#fileIn', '#fileMulti'].forEach(sel => $(sel).addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length || !pending) return;
  const cb = pending; pending = null;
  try { const ids = []; for (const f of files) ids.push(await putImg(await fileToData(f))); cb(ids); }
  catch (err) { toast('Не удалось загрузить изображение'); }
}));
$('#ed').addEventListener('click', e => {
  const b = e.target.closest('button, a[data-go], .case-it'); if (!b) return;
  const c = C_();
  if (b.dataset.go) { e.preventDefault(); tab = b.dataset.go; render(); return; }
  if (b.dataset.cmv != null) { e.stopPropagation(); const i = +b.dataset.i, j = i + +b.dataset.cmv; if (j < 0 || j >= D.cases.length) return; [D.cases[i], D.cases[j]] = [D.cases[j], D.cases[i]]; cur = j; return done(); }
  if (b.dataset.cdel != null) { e.stopPropagation(); const i = +b.dataset.cdel; if (!confirm(`Удалить кейс «${D.cases[i].title || 'Без названия'}»?`)) return; const k = D.cases[i]; dropImg(k.cover); (k.gallery || []).forEach(g => dropImg(g.img)); D.cases.splice(i, 1); if (!D.cases.length) D.cases.push(blankCase()); cur = 0; return done(); }
  if (b.dataset.case != null) { cur = +b.dataset.case; return render(); }
  if (b.dataset.gmv != null) { const i = +b.dataset.i, j = i - 1; if (j < 0) return; [c.gallery[i], c.gallery[j]] = [c.gallery[j], c.gallery[i]]; return done(); }
  if (b.dataset.gdel != null) { const g = c.gallery.splice(+b.dataset.gdel, 1)[0]; if (g) dropImg(g.img); return done(); }
  if (b.dataset.theme) { D.theme = b.dataset.theme; return done(); }
  if (b.dataset.acc) { D.accent = b.dataset.acc; return done(); }
  const act = b.dataset.act; if (!act) return;
  if (act === 'photo') pick(false, ids => { dropImg(D.profile.photo); D.profile.photo = ids[0]; done(); });
  if (act === 'photo-del') { dropImg(D.profile.photo); D.profile.photo = null; done(); }
  if (act === 'cover') pick(false, ids => { dropImg(c.cover); c.cover = ids[0]; done(); });
  if (act === 'cover-del') { dropImg(c.cover); c.cover = null; done(); }
  if (act === 'case-add') { D.cases.push(blankCase()); cur = D.cases.length - 1; done(); }
  if (act === 'gal-add') pick(true, ids => { c.gallery = c.gallery || []; ids.forEach(id => c.gallery.push({ img:id, cap:'' })); done(); });
  if (act === 'gal-studio') openGal();
});
function done(){ save(); render(); preview(); }
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); $('#ed').parentElement.scrollTop = 0; } });

/* ---------- галерея Студии ---------- */
function openGal(){
  const g = (P.state && P.state.gallery) || [];
  $('#galPick').innerHTML = g.length ? g.map((x, i) => `<button data-gi="${i}" style="border:2px solid var(--ink);border-radius:10px;padding:0;overflow:hidden;cursor:pointer;background:#fff"><img src="${x.img}" alt="Работа ${i + 1}" style="width:100%;display:block"></button>`).join('') : '<p style="grid-column:1/-1;color:var(--muted)">Галерея пуста. Сохраняй работы из Студии кнопкой «В галерею».</p>';
  $('#galDlg').showModal();
}
$('#galPick').addEventListener('click', async e => {
  const b = e.target.closest('[data-gi]'); if (!b) return;
  const x = P.state.gallery[+b.dataset.gi]; const id = await putImg(x.img); const c = C_(); c.gallery = c.gallery || []; c.gallery.push({ img:id, cap:'' });
  $('#galDlg').close(); done(); toast('Добавлено в кейс');
});
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

/* ---------- верхние кнопки ---------- */
$('#bExport').addEventListener('click', () => {
  const html = buildSite(), blob = new Blob([html], { type:'text/html' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'portfolio.html'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  P.once('portfolio-export', 100, 'Портфолио собрано'); P.unlock('portfolio');
  toast(`⬇ Сайт скачан (${(blob.size / 1048576).toFixed(1)} МБ). Как опубликовать — во вкладке «Вид»`, 4000);
});
$('#bPrint').addEventListener('click', () => { try { $('#prev').contentWindow.focus(); $('#prev').contentWindow.print(); } catch (e) { toast('Открой скачанный сайт и распечатай его в PDF'); } });
$('#bReset').addEventListener('click', async () => {
  if (!confirm('Очистить портфолио полностью: профиль, кейсы и все загруженные картинки? Это нельзя отменить.')) return;
  await idb.clear().catch(() => {}); Object.keys(IMG).forEach(k => delete IMG[k]);
  D = blank(); cur = 0; localStorage.removeItem(KEY); tab = 'profile'; done();
});
$$('[data-dev]').forEach(b => b.addEventListener('click', () => { $$('[data-dev]').forEach(x => x.classList.toggle('on', x === b)); $('#prevWrap').classList.toggle('mobile', b.dataset.dev === 'mobile'); }));

/* ---------- пример ---------- */
function rr(k, x, y, w, h, r){ k.beginPath(); if (k.roundRect) k.roundRect(x, y, w, h, r); else k.rect(x, y, w, h); }
function phoneOn(k, x, y, w, h, acc){
  k.fillStyle = '#16140F'; rr(k, x, y, w, h, w * .14); k.fill();
  const ix = x + 12, iy = y + 12, iw = w - 24, ih = h - 24;
  k.fillStyle = '#fff'; rr(k, ix, iy, iw, ih, w * .1); k.fill();
  k.fillStyle = '#16140F'; k.fillRect(ix + 18, iy + 36, iw * .45, 14);
  k.fillStyle = '#F2B880'; rr(k, ix + 18, iy + 66, iw - 36, ih * .28, 14); k.fill();
  k.fillStyle = '#FFC21A'; k.beginPath(); k.arc(ix + iw * .7, iy + 66 + ih * .12, ih * .05, 0, 7); k.fill();
  k.fillStyle = '#16140F'; k.fillRect(ix + 18, iy + 90 + ih * .28, iw * .6, 12);
  k.fillStyle = '#CFC8BA'; k.fillRect(ix + 18, iy + 112 + ih * .28, iw * .8, 8); k.fillRect(ix + 18, iy + 128 + ih * .28, iw * .65, 8);
  k.fillStyle = '#FFE7C2'; rr(k, ix + 18, iy + 156 + ih * .28, iw / 2 - 24, ih * .17, 12); k.fill();
  k.fillStyle = '#DDE7FF'; rr(k, ix + iw / 2 + 6, iy + 156 + ih * .28, iw / 2 - 24, ih * .17, 12); k.fill();
  k.fillStyle = acc; rr(k, ix + 18, iy + ih - 70, iw - 36, 44, 22); k.fill();
}
async function makeCover(title, l2, bg, acc){
  try { await document.fonts.load('800 80px Unbounded'); } catch (e) {}
  const c = document.createElement('canvas'); c.width = 1600; c.height = 1000; const k = c.getContext('2d');
  k.fillStyle = bg; k.fillRect(0, 0, 1600, 1000);
  k.fillStyle = 'rgba(255,255,255,.12)'; k.beginPath(); k.arc(1320, 220, 300, 0, 7); k.fill();
  k.fillStyle = '#fff'; k.font = '800 84px Unbounded, sans-serif'; k.fillText(title, 90, 360); k.fillStyle = '#FFC21A'; k.fillText(l2, 90, 470);
  k.fillStyle = 'rgba(255,255,255,.85)'; k.font = '600 34px Manrope, sans-serif'; k.fillText('UX/UI · Мобильное приложение · учебный кейс', 90, 560);
  phoneOn(k, 960, 160, 300, 640, '#FF8A1F'); phoneOn(k, 1290, 240, 270, 580, acc);
  return c.toDataURL('image/jpeg', .86);
}
async function svgImg(name){
  if (!window.FIGS || !FIGS[name]) return null;
  let s = FIGS[name](); const m = s.match(/viewBox="0 0 (\d+) (\d+)"/); if (!m) return null;
  const sc = 1600 / +m[1]; s = s.replace('<svg ', `<svg width="${Math.round(+m[1] * sc)}" height="${Math.round(+m[2] * sc)}" `);
  return new Promise(res => { const im = new Image(), url = URL.createObjectURL(new Blob([s], { type:'image/svg+xml' })); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.drawImage(im, 0, 0); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .85)); }; im.onerror = () => res(null); im.src = url; });
}
$('#bSample').addEventListener('click', async () => {
  if (D.cases.some(c => c.title) && !confirm('Заменить текущие данные примером? Твои тексты будут перезаписаны.')) return;
  toast('✨ Собираю пример…');
  const cover1 = await putImg(await makeCover('Кофе без очереди', 'за 2 минуты', '#2350E0', '#14A06B'));
  const cover2 = await putImg(await makeCover('Айдентика', 'кофейни «Зерно»', '#8E3B2F', '#FFC21A'));
  const gal = [];
  for (const [f, cap] of [['affinity', 'Аффинити-карта по 5 интервью: три главные группы проблем'], ['persona', 'Персона: собрана по данным интервью'], ['cjm', 'Карта пути: главная «яма» — ожидание без статуса'], ['crazy8', 'Crazy 8: 16 идей ключевого экрана → 1 решение'], ['componentAnatomy', 'UI-kit: компонент кнопки с 12 вариантами'], ['mockups', 'Финальные экраны ключевого сценария']]) { const d = await svgImg(f); if (d) gal.push({ img:await putImg(d), cap }); }
  const gal2 = [];
  for (const [f, cap] of [['moodboard', 'Мудборд: тепло, ремесло, утро'], ['logoTypes', 'Варианты знака и итоговая система'], ['posterSteps', 'Плакат открытия: от эскиза к финалу']]) { const d = await svgImg(f); if (d) gal2.push({ img:await putImg(d), cap }); }
  D = blank(); cur = 0;
  Object.assign(D.profile, { name:'Имя Фамилия', city:'Москва · удалённо', tagline:'Проектирую понятные интерфейсы на основе исследований с реальными людьми', about:'Пришла в дизайн из управления проектами: умею слышать бизнес и людей одновременно.\n\nЗа два месяца прошла курс основ визуального дизайна и сделала UX/UI-кейс с исследованием, двумя юзабилити-тестами и UI-kit. Ищу позицию младшего продуктового дизайнера в команде, где есть наставник.', email:'name@mail.ru', tg:'@username', behance:'behance.net/username' });
  D.cases = [
    { ...blankCase(), title:'Кофе без очереди за 2 минуты', subtitle:'Предзаказ для кофейни у метро: исследование, прототип, 2 теста, UI-kit', role:'UX-исследование, UX/UI, тестирование', duration:'4 недели', cover:cover1, accent:'#2350E0', metrics:'48 → 14 сек | повторный заказ\n5 из 5 | справились без подсказок\n4,6 / 5 | оценка удобства',
      sections:{ summary:'Утром в кофейне очередь 10–15 минут, и часть гостей уходит. Я провёл исследование, спроектировал предзаказ ко времени и сократил повторный заказ с 48 до 14 секунд.', problem:'С 8 до 10 утра в кофейне у метро очередь 10–15 минут. По словам бариста, примерно каждый пятый гость уходит, не дождавшись. Постоянные клиенты берут один и тот же напиток, но каждый раз объясняют заказ заново.', research:'Проанализировал 5 конкурентов (3 приложения кофеен и 2 сервиса доставки), провёл 5 интервью с гостями кофейни и построил карту пути пользователя. Главная «яма» — ожидание без понимания, когда заказ будет готов.', insights:'- 4 из 5 берут одно и то же: «Каждый день беру флэт уайт на овсяном и каждый раз объясняю заново»\n- Время важнее скидок: «Я готов платить больше, лишь бы не опоздать»\n- Люди не доверяют приложениям без статуса: «А вдруг его уже сделали и он остыл?»', solution:'Ключевой сценарий — «Как обычно ко времени»: повтор прошлого заказа в одно нажатие и выбор времени, когда забрать. На первом тесте 3 из 5 не нашли повтор: кнопка была в «Истории». Я вынес «Как обычно» на главный экран и добавил статус «Готовим / Готово».', visual:'Тёплая палитра бренда, крупные кнопки для использования на ходу одной рукой, UI-kit из 8 компонентов с вариантами и токенами цвета и отступов. Отдельно спроектированы пустые состояния, ошибки сети и «напиток закончился».', results:'Повторный заказ: 48 → 14 секунд. Успешность: 3 из 5 → 5 из 5. Оценка удобства: 3,6 → 4,6 из 5. Все цели из брифа достигнуты.', learnings:'Понял, что первая идея почти никогда не лучшая: решение изменилось после каждого теста. Дальше я бы проверил предзаказ на реальных гостях в течение недели и измерил, сколько людей перестанут уходить из очереди.' }, gallery:gal },
    { ...blankCase(), title:'Айдентика кофейни «Зерно»', subtitle:'Знак, палитра, шрифты, меню и плакат открытия', type:'Графический дизайн · Айдентика', role:'Графический дизайн', duration:'2 недели', tools:'Figma', cover:cover2, metrics:'3 | носителя: плакат, меню, иконки\n2 | гарнитуры в системе',
      sections:{ summary:'Визуальная система для новой кофейни: тёплая, ремесленная, утренняя.', problem:'Новой кофейне нужно выделиться среди сетевых конкурентов и выглядеть как место, где заботятся о деталях.', solution:'От мудборда к знаку: 20 эскизов, 3 направления, 1 знак-зерно. Палитра на тёплых нейтральных с акцентом, пара шрифтов: акцидентный для заголовков и гротеск для текста.', results:'Система применена к плакату открытия, меню и набору пиктограмм.', learnings:'Научился проверять знак в 16 px и в одном цвете — это сразу отсекает слабые варианты.' }, gallery:gal2 },
  ];
  done(); toast('✨ Пример готов — замени тексты и картинки своими', 3500);
});

/* ---------- старт ---------- */
(async () => {
  try { const keys = await idb.keys(); for (const k of keys) IMG[k] = await idb.get(k); } catch (e) {}
  render(); preview();
})();
})();
