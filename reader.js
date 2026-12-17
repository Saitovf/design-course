/* =========================================================
   Читалка: открытые книги с GitHub прямо на сайте.
   Тексты не хранятся в проекте — они загружаются из исходных
   репозиториев при чтении и показываются без изменений,
   с указанием автора, лицензии и ссылки на оригинал.
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const P = window.Play || { add(){}, unlock(){}, once(){}, save(){}, toast(){}, confetti(){}, state:{} };
const toast = (m, ms) => P.toast ? P.toast(m, ms) : null;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[m]));
const C = { red:'var(--red)', yellow:'var(--yellow)', blue:'var(--blue)', green:'var(--green)', pink:'var(--pink)', violet:'var(--violet)', orange:'var(--orange)', teal:'var(--teal)' };
const ON = c => ['yellow', 'pink', 'orange'].includes(c) ? 'var(--ink)' : '#fff';
const enc = p => p.split('/').map(encodeURIComponent).join('/');
const RAW = (b, p) => `https://raw.githubusercontent.com/${b.repo}/${b.br}/${enc(p)}`;
const BLOB = (b, p) => `https://github.com/${b.repo}/blob/${b.br}/${enc(p)}`;

/* ---------- библиотека ---------- */
const PD = ['Public domain (CC0)', 'https://creativecommons.org/publicdomain/zero/1.0/'];
const PG = ['Общественное достояние · Project Gutenberg', 'https://www.gutenberg.org/policy/license.html'];
/* книга Project Gutenberg из зеркала GITenberg: один HTML-файл, главы режутся автоматически */
const gut = (id, t, a, repo, n, c, note) => ({ id:'pg-' + id, t, a, repo:'GITenberg/' + repo, br:'master', lic:PG, c, fmt:'gut', split:true, file:`${n}-h/${n}-h.htm`, note, pg:n });
/* книжки-картинки на русском: перевод лежит в data/ru-books.js, картинки — из зеркала Gutenberg */
const RU = (window.RU_BOOKS || []).map(r => Object.assign({}, r, { br:'master', lic:PG, fmt:'ru', a:r.a + ' · ' + (r.year || 'XIX в.'), au:r.a, note:r.hook, src:`${r.dir}/${r.dir}.htm` }))
  .map(b => (b.cover = RAW(b, b.dir + '/' + b.cover), b));
const SHELVES = [
  { id:'ru', name:'⭐ Начни отсюда: книжки-картинки на русском', sub:'Короткие, смешные и очень красивые книги, где картинок больше, чем слов. Каждую можно прочитать за 10–15 минут. Перевод — специально для этого сайта, оригинал на английском спрятан под каждой страницей.', books:RU },
  { id:'books', name:'Книги по дизайну', sub:'Целые книги, которые авторы выпустили под открытыми лицензиями.', books:[
    { id:'rwd', t:'Resilient Web Design', a:'Jeremy Keith', repo:'adactio/resilientwebdesign', br:'main', lic:['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'], c:'violet', fmt:'md',
      files:['markdown/chapter01.md', 'markdown/chapter02.md', 'markdown/chapter03.md', 'markdown/chapter04.md', 'markdown/chapter05.md', 'markdown/chapter06.md', 'markdown/chapter07.md'],
      note:'Книга о том, как проектировать для веба, который всегда разный: материалы, слои, прогрессивное улучшение, история идей в дизайне интерфейсов.' },
    { id:'webtype', t:'The Elements of Typographic Style Applied to the Web', a:'Richard Rutter · по книге Роберта Брингхерста', repo:'clagnut/webtypography', br:'master', lic:['CC BY-NC 4.0', 'https://creativecommons.org/licenses/by-nc/4.0/'], c:'red', fmt:'html', list:'webtype',
      note:'Правила «Основ стиля в типографике» Брингхерста, переложенные на веб: ритм, интерлиньяж, длина строки, абзацы. К дням 19–21 курса.' },
  ]},
  { id:'color', name:'Цвет: классика теории цвета', sub:'Книги, на которых выросла теория цвета: Гёте спорил с Ньютоном, Манселл придумал систему «тон — светлота — насыщенность», которой пользуются до сих пор. Общественное достояние, Project Gutenberg.', books:[
    gut('goethe', "Goethe's Theory of Colours", 'Иоганн Вольфганг фон Гёте · перевод Charles Eastlake', 'Goethe-s-Theory-of-Colours_50572', '50572', 'orange',
      'Знаменитая «Теория цветов»: как глаз воспринимает цвет, цветные тени, контрасты, психология и символика цвета. Основа идей Иттена и Альберса. К дням 15–18.'),
    gut('munsell', 'A Color Notation', 'Albert H. Munsell', 'A-Color-NotationValue-and-Chroma_26054', '26054', 'blue',
      'Автор системы Манселла объясняет, как описывать цвет тремя измерениями — тоном, светлотой и насыщенностью. Прямой предок HSL. К дню 15.'),
    gut('colorvalue', 'Color Value', 'C. R. Clifford', 'Color-Value_25042', '25042', 'pink',
      'Практическая книга о сочетании цветов в интерьере и декоре: гармонии, контрасты, баланс тёплого и холодного. К дням 16–17.'),
  ]},
  { id:'signs', name:'Знаки, буквы и форма', sub:'Леттеринг, товарные знаки и основы формы — фундамент для логотипов. Общественное достояние, Project Gutenberg.', books:[
    gut('lettering', 'Letters & Lettering', 'Frank Chouteau Brown', 'Letters-and-LetteringA-Treatise-With-200-Examples_20590', '20590', 'red',
      'Трактат о рисовании букв с 200 образцами: римский капитал, готика, современные начертания, композиция надписи. Основа для логотипов-надписей. К дню 13.'),
    gut('trademarks', 'Things to Know About Trade-Marks', 'J. Walter Thompson Company', 'Things-to-Know-About-Trade-Marks-A-Manual-of-Trade-Mark-Information_49016', '49016', 'yellow',
      'Справочник старейшего рекламного агентства о товарных знаках: каким должен быть знак, как он работает и чем отличается от названия, десятки исторических примеров. К дню 13.'),
    gut('easylettering', 'A System of Easy Lettering', 'John Howard Cromwell', 'A-System-of-Easy-Lettering_39398', '39398', 'teal',
      'Короткое пособие: как построить буквы алфавита на простой сетке. Хорошая разминка перед вордмарком.'),
    gut('lineform', 'Line and Form', 'Walter Crane', 'Line-and-Form--1900-_25290', '25290', 'violet',
      'Лекции художника и дизайнера движения «Искусства и ремёсла» о линии, форме, силуэте и пропорциях. К дню 8.'),
    gut('bases', 'The Bases of Design', 'Walter Crane', 'The-Bases-of-Design_47967', '47967', 'green',
      'Как из архитектуры, материала, ремесла и функции рождается орнамент и дизайн. Классика о связи формы и назначения.'),
  ]},
  { id:'guides', name:'Руководства: UX, исследования, тексты, системы', sub:'Открытые руководства команд, которые проектируют сервисы для миллионов людей. Отлично дополняют карьерный трек.', books:[
    { id:'18f-ux', t:'18F UX Guide', a:'18F · U.S. General Services Administration', repo:'18F/ux-guide', br:'main', root:'', site:'https://ux-guide.18f.gov', lic:PD, c:'blue', fmt:'md', tpl:true, tree:/^_pages\/.+\.md$/, groups:true,
      note:'Как устроен UX-процесс в команде: исследования, дизайн, прототипы, тестирование. К карьерному треку.' },
    { id:'18f-methods', t:'18F Methods', a:'18F · U.S. General Services Administration', repo:'18F/methods', br:'main', root:'', site:'https://methods.18f.gov', lic:PD, c:'teal', fmt:'md', tpl:true, tree:/^_methods\/[^/]+\.md$/, skip:/_template/,
      note:'Карточки методов дизайн-исследования: интервью, аффинити-карта, сортировка карточек, юзабилити-тест и другие. К неделям 1–2 трека.' },
    { id:'18f-content', t:'18F Content Guide', a:'18F · U.S. General Services Administration', repo:'18F/content-guide', br:'18f-pages', root:'', site:'https://content-guide.18f.gov', lic:PD, c:'orange', fmt:'md', tpl:true, tree:/^_pages\/.+\.md$/, groups:true,
      note:'Как писать тексты для интерфейсов и сайтов: ясно, коротко, для людей. К урокам про UX-тексты.' },
    { id:'govuk', t:'GOV.UK Design System', a:'Government Digital Service', repo:'alphagov/govuk-design-system', br:'main', root:'src', site:'https://design-system.service.gov.uk', lic:['MIT', 'https://github.com/alphagov/govuk-design-system/blob/main/LICENSE'], c:'blue', fmt:'md', tpl:true, list:'govuk',
      note:'Одна из самых известных открытых дизайн-систем: стили, компоненты, паттерны и доступность. К дням 22–26 и карьерному треку.' },
    { id:'a11y', t:'The A11Y Project', a:'Сообщество The A11Y Project', repo:'a11yproject/a11yproject.com', br:'main', root:'src', site:'https://www.a11yproject.com', lic:['Apache-2.0', 'https://github.com/a11yproject/a11yproject.com/blob/main/LICENSE-APLv2'], c:'green', fmt:'md', tpl:true, tree:/^src\/posts\/[^/]+\.md$/,
      note:'Статьи о доступном дизайне: контраст, альтернативный текст, формы, навигация с клавиатуры. К дням 18 и 26.' },
  ]},
];
/* Бесплатно на сайтах авторов: встраивать нельзя (лицензия), открываются в новой вкладке */
const EXTERNAL = [
  { t:'Atomic Design', a:'Brad Frost', u:'https://atomicdesign.bradfrost.com', c:'pink', note:'Как собирать интерфейсы из атомов, молекул и организмов — основа дизайн-систем.' },
  { t:'Practical Typography', a:'Matthew Butterick', u:'https://practicaltypography.com', c:'yellow', note:'Практическая типографика для всех, кто пишет и верстает.' },
  { t:'Laws of UX', a:'Jon Yablonski', u:'https://lawsofux.com', c:'teal', note:'Законы психологии, которые стоят за удобными интерфейсами.' },
];
const BOOKS = SHELVES.flatMap(s => s.books.map(b => (b.shelf = s.id, b)));
const WEBTYPE_ITEMS = ['2.1.1', '2.1.2', '2.1.3', '2.1.4', '2.1.5', '2.1.6', '2.1.7', '2.1.8', '2.1.9', '2.1.10', '2.2.1', '2.2.2', '2.3.1', '2.3.2', '2.3.3', '2.3.4', '2.4.1', '2.4.3', '2.4.5', '2.4.6', '2.4.8', '3.1.1', '3.2.1', '3.2.2'];

/* ---------- состояние ---------- */
const SK = 'reader-state';
let st = { set:{ theme:'light', font:'serif', size:19, lh:1.75, width:'m' }, pos:{}, read:{}, titles:{}, bm:[], notes:{}, last:null, lists:{} };
try { const s = JSON.parse(localStorage.getItem(SK) || 'null'); if (s) st = Object.assign(st, s, { set:Object.assign(st.set, s.set || {}) }); } catch (e) {}
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(SK, JSON.stringify(st)); } catch (e) {} }, 250); };

/* ---------- кэш (IndexedDB) ---------- */
const cache = (() => {
  let dbp; const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('reader-cache', 1); r.onupgradeneeded = () => r.result.createObjectStore('txt'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (m, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('txt', m), q = fn(t.objectStore('txt')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return { get:k => tx('readonly', s => s.get(k)).catch(() => null), set:(k, v) => tx('readwrite', s => s.put(v, k)).catch(() => {}) };
})();
async function fetchText(url, maxAgeDays = 7){
  const c = await cache.get(url);
  if (c && Date.now() - c.t < maxAgeDays * 864e5) return c.v;
  try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); const v = await r.text(); cache.set(url, { v, t:Date.now() }); return v; }
  catch (e) { if (c) return c.v; throw e; }
}
async function fetchTree(b){
  const k = b.repo + '@' + b.br, l = st.lists[k];
  if (l && Date.now() - l.t < 7 * 864e5) return l.paths;
  const r = await fetch(`https://api.github.com/repos/${b.repo}/git/trees/${b.br}?recursive=1`);
  if (!r.ok) { if (l) return l.paths; throw new Error('tree ' + r.status); }
  const j = await r.json(), paths = j.tree.filter(x => x.type === 'blob').map(x => x.path);
  st.lists[k] = { t:Date.now(), paths }; save(); return paths;
}

/* ---------- списки глав ---------- */
const LABEL = f => { const n = f.split('/').pop().replace(/\.md$/, ''); if (n === 'foreword') return 'Вступление'; if (n === 'preface') return 'Предисловие'; if (n === 'thanks') return 'Благодарности'; let m = n.match(/^(?:ch|chapter)0*(\d+)$/); if (m) return 'Глава ' + m[1]; m = n.match(/^ap([A-Z])$/); if (m) return 'Приложение ' + m[1]; return n; };
const titleCase = s => s.replace(/[-_]+/g, ' ').replace(/^\w/, c => c.toUpperCase());
const chapters = {};
async function getChapters(b){
  if (chapters[b.id]) return chapters[b.id];
  let list;
  if (b.fmt === 'ru') list = [{ path:'book', label:'Вся книга · ' + b.pages.length + ' стр.' }];
  else if (b.split) { const ps = await parseSplit(b); list = ps.sections.map((s, i) => ({ path:`${b.file}#s${i}`, label:s.label, group:s.group, i })); }
  else if (b.files) list = b.files.map(f => ({ path:f, label:LABEL(f) }));
  else if (b.list === 'webtype') {
    let names = {};
    try { const php = await fetchText(RAW(b, 'includes/data.inc.php'), 30); for (const m of php.matchAll(/'([\d.]+)'\s*=>\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) names[m[1]] = (m[2] != null ? m[2] : m[3]).replace(/\\(['"])/g, '$1').replace(/&amp;/g, '&'); } catch (e) {}
    list = WEBTYPE_ITEMS.map(n => ({ path:`items/${n}.html`, label:`${n} ${names[n] || ''}`.trim(), group:`${n.split('.').slice(0, 2).join('.')} ${names[n.split('.').slice(0, 2).join('.')] || ''}`.trim() }));
  } else if (b.list === 'govuk') {
    const paths = await fetchTree(b), order = ['get-started', 'styles', 'components', 'patterns', 'accessibility'], GN = { 'get-started':'Get started', styles:'Styles', components:'Components', patterns:'Patterns', accessibility:'Accessibility' };
    list = paths.filter(p => /^src\/(get-started|styles|components|patterns|accessibility)\/(.+\/)?index\.md$/.test(p))
      .map(p => { const seg = p.split('/'), g = seg[1], name = seg.length > 3 ? seg[seg.length - 2] : 'Overview'; return { path:p, label:titleCase(name), group:GN[g], o:order.indexOf(g), ov:seg.length === 3 ? 0 : 1 }; })
      .sort((x, y) => x.o - y.o || x.ov - y.ov || x.label.localeCompare(y.label));
  } else if (b.tree) {
    const paths = await fetchTree(b);
    list = paths.filter(p => b.tree.test(p) && !(b.skip && b.skip.test(p)) && !/(^|\/)(README|LICENSE|CONTRIBUTING)\.md$/i.test(p)).map(p => {
      const seg = p.split('/'), name = seg[seg.length - 1].replace(/\.md$/, ''), dir = seg.length > 2 ? seg[seg.length - 2] : '';
      return { path:p, label:name === 'index' ? (dir ? 'Overview' : 'Introduction') : titleCase(name), group:b.groups ? (dir ? titleCase(dir) : 'Start') : undefined, ix:name === 'index' ? 0 : 1 };
    }).sort((x, y) => {
      if (!b.groups) return x.label.localeCompare(y.label);
      const rk = g => g === 'Start' ? 0 : /^our approach$/i.test(g) ? 1 : /^resources$/i.test(g) ? 3 : 2;
      return rk(x.group) - rk(y.group) || x.group.localeCompare(y.group) || x.ix - y.ix || (x.label === 'About' ? -1 : y.label === 'About' ? 1 : x.label.localeCompare(y.label));
    });
  }
  return (chapters[b.id] = list || []);
}
/* ---------- деление книги-файла на главы ---------- */
const parsed = {};
async function parseSplit(b){
  if (parsed[b.id]) return parsed[b.id];
  const text = await fetchText(RAW(b, b.file), 60);
  const src = new DOMParser().parseFromString(text, 'text/html');
  src.querySelectorAll('.pagenum, .pageno, .linenum').forEach(e => e.remove());
  src.querySelectorAll('a[name]').forEach(a => { if (!a.id) a.id = a.getAttribute('name'); });
  const root = sanitize(src.body.innerHTML), doc = root.ownerDocument;
  const clean = s => s.replace(/\s+/g, ' ').trim();
  const lv = ['H2', 'H3', 'H4'].find(t => { const n = [...root.getElementsByTagName(t)].filter(h => clean(h.textContent)).length; return n >= 4 && n <= 150; });
  const sections = [];
  const pushRange = (r, label, group) => { const frag = r.cloneContents(); if (clean(frag.textContent).length > 40 || frag.querySelector && frag.querySelector('img')) sections.push({ label, group, frag }); };
  if (lv) {
    const cuts = [...root.getElementsByTagName(lv)].filter(h => clean(h.textContent));
    const ups = lv === 'H2' ? [] : [...root.getElementsByTagName(lv === 'H3' ? 'H2' : 'H3')].filter(h => clean(h.textContent));
    const first = doc.createRange(); first.setStart(root, 0); first.setEndBefore(cuts[0]);
    if (clean(first.toString()).length > 150) pushRange(first, 'Начало книги', ups.length ? 'Вступление' : undefined);
    cuts.forEach((h, i) => {
      const r = doc.createRange(); r.setStartBefore(h);
      if (cuts[i + 1]) r.setEndBefore(cuts[i + 1]); else r.setEnd(root, root.childNodes.length);
      let group; ups.forEach(u => { if (u.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) group = clean(u.textContent).slice(0, 60); });
      pushRange(r, clean(h.textContent).slice(0, 90), group);
    });
  } else {
    let box = root; while (box.children.length === 1 && box.firstElementChild.children.length) box = box.firstElementChild;
    let buf = [], len = 0, part = 1;
    const flush = () => { if (!buf.length) return; const frag = doc.createDocumentFragment(); buf.forEach(n => frag.appendChild(n.cloneNode(true))); const hd = frag.querySelector && frag.querySelector('h1,h2,h3,h4,h5'); sections.push({ label:`Часть ${part++}` + (hd ? ' · ' + clean(hd.textContent).slice(0, 60) : ''), frag }); buf = []; len = 0; };
    [...box.childNodes].forEach(n => { buf.push(n); len += (n.textContent || '').length; if (len > 14000) flush(); });
    flush();
  }
  /* слишком длинные главы делим на части ≈ 20 тыс. знаков */
  const out = [];
  sections.forEach(s => {
    if (clean(s.frag.textContent).length <= 45000) { out.push(s); return; }
    let box = s.frag; while (box.childNodes.length === 1 && box.firstChild.childNodes && box.firstChild.childNodes.length > 1) box = box.firstChild;
    const kids = [...box.childNodes]; if (kids.length < 4) { out.push(s); return; }
    let buf = [], len = 0, k = 1;
    const flush = () => { if (!buf.length) return; const f = doc.createDocumentFragment(); buf.forEach(n => f.appendChild(n.cloneNode(true))); out.push({ label:`${s.label} · часть ${k++}`, group:s.group || s.label, frag:f }); buf = []; len = 0; };
    kids.forEach(n => { buf.push(n); len += (n.textContent || '').length; if (len > 20000) flush(); });
    flush();
  });
  const ids = new Map();
  out.forEach((s, i) => s.frag.querySelectorAll && s.frag.querySelectorAll('[id]').forEach(e => { if (!ids.has(e.id)) ids.set(e.id, i); }));
  return (parsed[b.id] = { sections:out, ids });
}
const key = (b, p) => b.id + ':' + p;
const titleOf = (b, ch) => st.titles[key(b, ch.path)] || '';

/* ---------- markdown → HTML ---------- */
function inline(s){
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  const parts = s.split(/(<\/?[a-zA-Z][^>]*>)/g);
  s = parts.map((p, i) => i % 2 ? p : esc(p)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, '<img src="$2" alt="$1">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>').replace(/(^|[\s(])_([^_\s][^_]*?)_(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>')
  ).join('');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${esc(codes[+i])}</code>`);
}
function listHTML(lines){
  const items = [];
  lines.forEach(l => { const m = l.match(/^(\s*)([*+-]|\d+[.)])\s+(.*)$/); if (m) items.push({ ind:m[1].replace(/\t/g, '    ').length, ord:/\d/.test(m[2]), t:m[3] }); else if (items.length) items[items.length - 1].t += ' ' + l.trim(); });
  let h = ''; const stack = [];
  items.forEach(it => {
    while (stack.length && it.ind < stack[stack.length - 1].ind) h += '</li></' + stack.pop().tag + '>';
    if (!stack.length || it.ind > stack[stack.length - 1].ind) { const tag = it.ord ? 'ol' : 'ul'; stack.push({ ind:it.ind, tag }); h += `<${tag}><li>`; }
    else h += '</li><li>';
    h += inline(it.t);
  });
  while (stack.length) h += '</li></' + stack.pop().tag + '>';
  return h;
}
function md(src){
  const L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0;
  const isList = l => /^\s*([*+-]|\d+[.)])\s+/.test(l), isBlock = l => /^(#{1,6}\s*[^#\s]|```|~~~|>\s?|\s*([*+-]|\d+[.)])\s+|\s*(-{3,}|\*{3,}|_{3,})\s*$|<\/?(figure|div|p|img|table|details|section|h\d|pre|blockquote)\b)/i.test(l);
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^\s*(```|~~~)\s*([\w-]*)/))) { const fence = m[1], lang = m[2]; const buf = []; i++; while (i < L.length && !L[i].trim().startsWith(fence)) buf.push(L[i++]); i++; out.push(`<pre><code data-lang="${esc(lang)}">${esc(buf.join('\n'))}</code></pre>`); continue; }
    if ((m = l.match(/^(#{1,6})\s*([^#\s].*?)\s*#*\s*$/))) { out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(l)) { const buf = []; while (i < L.length && /^>\s?/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${md(buf.join('\n'))}</blockquote>`); continue; }
    if (isList(l)) { const buf = []; while (i < L.length && (L[i].trim() ? (isList(L[i]) || /^\s{2,}\S/.test(L[i])) : (i + 1 < L.length && (isList(L[i + 1]) || /^\s{2,}\S/.test(L[i + 1]))))) { if (L[i].trim()) buf.push(L[i]); i++; } out.push(listHTML(buf)); continue; }
    if (l.includes('|') && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) {
      const row = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
      const head = row(l); i += 2; const rows = []; while (i < L.length && L[i].includes('|') && L[i].trim()) rows.push(row(L[i++]));
      out.push(`<table><thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`); continue;
    }
    if (/^\s*<\/?[a-zA-Z]/.test(l)) { const buf = []; while (i < L.length && L[i].trim()) buf.push(L[i++]); out.push(buf.join('\n')); continue; }
    const buf = []; while (i < L.length && L[i].trim() && !(buf.length && isBlock(L[i]))) buf.push(L[i++]);
    out.push(`<p>${inline(buf.join('\n')).replace(/ {2,}\n/g, '<br>').replace(/\n/g, ' ')}</p>`);
  }
  return out.join('\n');
}

/* ---------- очистка HTML ---------- */
const OK_TAGS = new Set('P H1 H2 H3 H4 H5 H6 UL OL LI PRE CODE BLOCKQUOTE EM STRONG B I A IMG FIGURE FIGCAPTION BR HR TABLE THEAD TBODY TR TH TD SUP SUB SPAN KBD SMALL DIV DEL S ABBR DL DT DD SECTION ARTICLE DETAILS SUMMARY Q CITE MARK'.split(' '));
const DROP = new Set('SCRIPT STYLE IFRAME OBJECT EMBED FORM INPUT BUTTON TEXTAREA SELECT LINK META SVG MATH TEMPLATE NOSCRIPT'.split(' '));
const OK_ATTR = new Set(['href', 'src', 'alt', 'title', 'id', 'width', 'height', 'colspan', 'rowspan', 'data-lang', 'class']);
function sanitize(html){
  const doc = new DOMParser().parseFromString(`<div id="__r">${html}</div>`, 'text/html'), root = doc.getElementById('__r');
  (function walk(n){
    [...n.children].forEach(el => {
      if (DROP.has(el.tagName)) { el.remove(); return; }
      walk(el);
      if (!OK_TAGS.has(el.tagName)) { el.replaceWith(...el.childNodes); return; }
      [...el.attributes].forEach(a => { const v = a.value.trim(); if (!OK_ATTR.has(a.name) || ((a.name === 'href' || a.name === 'src') && /^(javascript|data|vbscript):/i.test(v))) el.removeAttribute(a.name); });
      if (el.hasAttribute('class') && !/^(ex-ph|ru-[a-z-]+)$/.test(el.getAttribute('class'))) el.removeAttribute('class');
    });
  })(root);
  return root;
}
function resolve(dir, rel){
  const parts = (dir ? dir.split('/') : []).concat(rel.split('/')), out = [];
  parts.forEach(p => { if (!p || p === '.') return; if (p === '..') out.pop(); else out.push(p); });
  return out.join('/');
}

/* ---------- подсветка JS ---------- */
const KW = /\b(var|let|const|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|super|import|export|from|default|try|catch|finally|throw|typeof|instanceof|in|of|async|await|yield|null|undefined|true|false|delete|void|static|get|set)\b/;
function highlight(code){
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)\b(?=\s*\()|\b([A-Za-z_$][\w$]*)\b/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    const t = esc(m[0]);
    if (m[1]) out += `<span class="tk-c">${t}</span>`; else if (m[2]) out += `<span class="tk-s">${t}</span>`; else if (m[3]) out += `<span class="tk-n">${t}</span>`;
    else if (m[4]) out += KW.test(m[4]) && m[4].match(KW)[0] === m[4] ? `<span class="tk-k">${t}</span>` : `<span class="tk-f">${t}</span>`;
    else out += KW.test(m[5]) && m[5].match(KW)[0] === m[5] ? `<span class="tk-k">${t}</span>` : t;
  }
  return out + esc(code.slice(last));
}

/* ---------- отрисовка главы ---------- */
let curBook = null, curCh = null, io = null;
function prep(b, text, path){
  let title = '';
  text = text.replace(/^﻿/, '');
  const fm = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fm) { const t = fm[1].match(/^title:\s*["']?(.+?)["']?\s*$/m); if (t) title = t[1]; text = text.slice(fm[0].length); }
  if (b.tpl) {
    const page = b.site + '/' + path.replace(/^(src|_pages|_methods)\//, '').replace(/(index)?\.md$/, '');
    text = text.replace(/\{%[\s\S]*?%\}/g, '').replace(/\{\{[\s\S]*?\}\}/g, `\n\n<p class="ex-ph">▶ Здесь в оригинале интерактивный пример — <a href="${page}">открыть на сайте</a></p>\n\n`);
  }
  return { title, text };
}
/* книжка-картинка на русском: собирается из data/ru-books.js */
const verse = s => (s || '').split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
function ruHTML(b){
  const img = p => RAW(b, b.dir + '/' + p), idx = RU.indexOf(b), nxt = RU[(idx + 1) % RU.length];
  const page = (p, i) => {
    const n = i + 1, orig = p.en ? `<details class="ru-orig"><summary>Как это звучит в оригинале (англ.)</summary>${verse(p.en)}</details>` : '';
    const note = p.note ? `<p class="ru-note">💡 ${esc(p.note)}</p>` : '';
    if (b.paint) return `<section class="ru-pg"><h2 id="p${n}">${n}. ${esc(p.title)}</h2>
      <figure class="ru-img"><img src="${img(p.line)}" alt="${esc(p.title)} — контур для раскраски"><figcaption>Контур — раскрась по-своему</figcaption></figure>
      <div class="ru-verse">${verse(p.ru)}</div>${note}${orig}
      <p class="ru-acts"><a class="ru-paint" href="studio.html#paint=${encodeURIComponent(img(p.line))}">🎨 Раскрасить в Студии</a></p>
      <details class="ru-peek"><summary>👀 Подсмотреть цвета Уолтера Крейна</summary><figure class="ru-img"><img src="${img(p.color)}" alt="${esc(p.title)} — в цвете" loading="lazy"></figure></details></section>`;
    return `<section class="ru-pg"><h2 id="p${n}">${b.id === 'ru-rocket' ? '🚀 ' : ''}${esc(p.title)}</h2>
      <figure class="ru-img"><img src="${img(p.img)}" alt="${esc(p.title)}"></figure>
      ${p.ru ? `<div class="ru-verse">${p.hole ? `<img class="ru-hole" src="${img(p.hole)}" alt="">` : ''}${verse(p.ru)}</div>` : ''}${note}${orig}</section>`;
  };
  return `<h1>${esc(b.t)}</h1>
    <p class="ru-by">${esc(b.au)}${b.year ? ' · ' + b.year : ''} · в оригинале «${esc(b.orig)}»</p>
    <figure class="ru-cover"><img src="${b.cover}" alt="Обложка: ${esc(b.t)}"></figure>
    <div class="ru-intro"><p><b>Почему эта книга классная.</b> ${esc(b.intro)}</p></div>
    ${b.epigraph ? `<blockquote class="ru-epi">${verse(b.epigraph.ru)}</blockquote>` : ''}
    ${b.pages.map(page).join('')}
    <div class="ru-end"><p class="ru-big">🎉 Конец!</p><p>Какая картинка понравилась больше всего? Запиши в заметках ниже — через неделю будет интересно перечитать.</p>
    ${nxt && nxt !== b ? `<p><a href="#b=${encodeURIComponent(nxt.id)}">Следующая книжка: «${esc(nxt.t)}» →</a></p>` : ''}</div>`;
}
async function openChapter(b, path){
  curBook = b; const list = await getChapters(b); curCh = list.find(c => c.path === path) || list[0]; if (!curCh) return renderLib();
  st.last = { b:b.id, c:curCh.path }; save();
  renderSide();
  const col = $('#col'); col.innerHTML = `<div class="loading">Загружаю «${esc(curCh.label)}» из GitHub…</div>`;
  window.scrollTo(0, 0);
  const srcPath = b.split ? b.file : b.fmt === 'ru' ? b.src : curCh.path;
  let text, pr = { title:'', text:'' }, root, ps;
  try {
    if (b.fmt === 'ru') root = sanitize(ruHTML(b));
    else if (b.split) { ps = await parseSplit(b); root = document.createElement('div'); root.appendChild(document.importNode(ps.sections[curCh.i].frag, true)); }
    else text = await fetchText(RAW(b, curCh.path));
  }
  catch (e) { col.innerHTML = `<div class="loading">Не удалось загрузить главу. Проверь интернет.<br><br><button class="btn sm" id="retry">↻ Повторить</button> <a class="btn sm" href="${BLOB(b, srcPath)}" target="_blank" rel="noopener">Открыть на GitHub ↗</a></div>`; $('#retry').onclick = () => openChapter(b, path); return; }
  if (b.fmt === 'ru') root.querySelectorAll('a.ru-paint').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  else if (!b.split) { pr = prep(b, text, curCh.path); root = sanitize(b.fmt === 'html' ? pr.text : md(pr.text)); }
  const dir = srcPath.split('/').slice(0, -1).join('/');
  if (b.split) root.querySelectorAll('a[href^="#"]').forEach(a => {
    const id = decodeURIComponent(a.getAttribute('href').slice(1)), j = ps.ids.get(id);
    if (j != null && j !== curCh.i) a.href = `#b=${encodeURIComponent(b.id)}&c=${encodeURIComponent(b.file + '#s' + j)}&a=${encodeURIComponent(id)}`;
  });
  root.querySelectorAll('img[src]').forEach(im => { const s = im.getAttribute('src'); if (/^https?:/i.test(s)) return; const p = s.startsWith('/') ? resolve(b.root || '', s) : resolve(dir, s); im.src = RAW(b, p); im.loading = 'lazy'; });
  if (b.fmt !== 'ru') root.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (h.startsWith('#')) return;
    if (/^(https?:|mailto:)/i.test(h)) { a.target = '_blank'; a.rel = 'noopener'; return; }
    const [p, anchor] = h.split('#');
    if (h.startsWith('/') && b.site) { a.href = b.site + h; a.target = '_blank'; a.rel = 'noopener'; return; }
    const target = resolve(dir, p);
    const hit = list.find(c => c.path === target || c.path === target + '.md' || c.path === target.replace(/\/$/, '') + '/index.md');
    if (hit) a.href = `#b=${encodeURIComponent(b.id)}&c=${encodeURIComponent(hit.path)}`;
    else { a.href = BLOB(b, target) + (anchor ? '#' + anchor : ''); a.target = '_blank'; a.rel = 'noopener'; }
  });
  const h1s = root.querySelectorAll('h1');
  if (h1s.length > 1 && /you don.?t know js/i.test(h1s[0].textContent)) h1s[0].className = 'booktitle';
  let title = b.split ? curCh.label : pr.title || (h1s.length ? (h1s.length > 1 && h1s[0].className ? h1s[1] : h1s[0]).textContent.trim() : '');
  if (!b.split && (b.fmt === 'html' || pr.title)) { const h = document.createElement('h1'); h.textContent = title || curCh.label; root.prepend(h); }
  if (title && !b.split) { st.titles[key(b, curCh.path)] = title.slice(0, 120); save(); }
  root.querySelectorAll('h2,h3').forEach((h, i) => { if (!h.id) h.id = 'h-' + i; });
  root.querySelectorAll('pre code').forEach(c => { const lang = (c.getAttribute('data-lang') || '').toLowerCase(); if (/^(js|javascript)$/.test(lang)) c.innerHTML = highlight(c.textContent); });
  const words = root.textContent.trim().split(/\s+/).length, mins = Math.max(1, Math.round(words / 220));
  const idx = list.indexOf(curCh), prev = list[idx - 1], next = list[idx + 1];
  const k = key(b, curCh.path);
  col.innerHTML = `<div class="rd-tools"><button class="side-btn" id="tSide">☰ Главы</button><button id="tBm" title="Закладка">🔖</button><button id="tSet" title="Настройки чтения">Aa</button><button id="tFocus" title="Фокус-режим">🎯 Фокус</button>${b.fmt === 'ru' ? '' : '<button id="tTr" title="Перевести главу на русский прямо в браузере">🌐 RU</button>'}</div>
    <div class="rd-meta">${esc(b.t)}${b.ed ? ' · ' + b.ed : ''} · ${esc(curCh.label)} · ≈ ${mins} мин${b.draft ? ' · черновик автора' : ''}</div>
    <article class="md" id="md"></article>
    ${b.fmt === 'ru' ? `<div class="attr">📖 <b>«${esc(b.orig)}»</b> — ${esc(b.au)}${b.year ? ', ' + b.year : ''}. Книга в общественном достоянии (<a href="https://www.gutenberg.org/ebooks/${b.pg}" target="_blank" rel="noopener">Project Gutenberg №${b.pg}</a>). Перевод на русский сделан для этого сайта; иллюстрации загружаются из <a href="${BLOB(b, srcPath)}" target="_blank" rel="noopener">зеркала Gutenberg на GitHub</a>.</div>` : `<div class="attr">📖 <b>${esc(b.t)}</b> — ${esc(b.a)}. Лицензия <a href="${b.lic[1]}" target="_blank" rel="noopener">${b.lic[0]}</a>. Текст загружен из <a href="${BLOB(b, srcPath)}" target="_blank" rel="noopener">${b.pg ? 'зеркала Project Gutenberg на GitHub' : 'оригинального репозитория на GitHub'}</a>${b.pg ? ` (<a href="https://www.gutenberg.org/ebooks/${b.pg}" target="_blank" rel="noopener">книга №${b.pg} на gutenberg.org</a>)` : ''}${b.nd ? ' и показан без изменений; переводы и переработки этой книги лицензией не разрешены' : ' и показан без изменений'}. Только для некоммерческого личного чтения.</div>`}
    <div class="ch-notes"><h4>📝 Мои заметки к главе</h4><textarea id="chNotes" placeholder="Мысли, вопросы, что применить в работе…">${esc(st.notes[k] || '')}</textarea></div>
    <nav class="ch-nav">${prev ? `<a href="#b=${encodeURIComponent(b.id)}&c=${encodeURIComponent(prev.path)}"><small>← Назад</small><b>${esc(prev.label)}</b></a>` : '<a href="reader.html"><small>←</small><b>Вся библиотека</b></a>'}${next ? `<a class="nx" href="#b=${encodeURIComponent(b.id)}&c=${encodeURIComponent(next.path)}"><small>Дальше →</small><b>${esc(next.label)}</b></a>` : '<a class="nx" href="reader.html"><small>Книга закончена 🎉</small><b>В библиотеку</b></a>'}</nav>`;
  $('#md').appendChild(root);
  document.title = `${title || curCh.label} · ${b.t}`;
  $('#tSet').onclick = () => $('#setPop').classList.toggle('on');
  $('#tFocus').onclick = () => { document.body.classList.toggle('focus'); $('#tFocus').classList.toggle('on', document.body.classList.contains('focus')); };
  $('#tFocus').classList.toggle('on', document.body.classList.contains('focus'));
  $('#tSide').onclick = () => document.body.classList.toggle('side-open');
  $('#tBm').onclick = addBookmark;
  if ($('#tTr')) $('#tTr').onclick = translateChapter;
  let nt; $('#chNotes').addEventListener('input', e => { st.notes[k] = e.target.value; clearTimeout(nt); nt = setTimeout(save, 400); });
  renderToc();
  const r = st.pos[k];
  if (r && r > .03 && r < .97) requestAnimationFrame(() => { window.scrollTo(0, r * (document.documentElement.scrollHeight - innerHeight)); toast('Продолжаем с того места, где остановились'); });
}

/* ---------- перевод главы на русский встроенным переводчиком браузера (Chrome/Edge, на устройстве) ---------- */
let translator = null;
async function translateChapter(){
  const btn = $('#tTr'), md = $('#md');
  if (md.dataset.tr === 'on') { $$('[data-orig]', md).forEach(n => { n.innerHTML = n.dataset.orig; n.removeAttribute('data-orig'); }); md.dataset.tr = ''; btn.classList.remove('on'); btn.textContent = '🌐 RU'; return; }
  if (!('Translator' in self)) { toast('В этом браузере нет встроенного переводчика. Нажми правой кнопкой по тексту → «Перевести на русский» (Chrome, Edge, Яндекс Браузер)', 6000); return; }
  btn.disabled = true; btn.textContent = '⏳ …';
  try {
    if (!translator) {
      /* в некоторых сборках браузера API есть, но не отвечает — не даём кнопке зависнуть */
      const within = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
      const av = await within(Translator.availability({ sourceLanguage:'en', targetLanguage:'ru' }), 8000);
      if (av === 'unavailable') throw new Error('unavailable');
      if (av !== 'available') toast('Скачиваю модель перевода в браузер — один раз, дальше будет быстро', 4000);
      translator = await within(Translator.create({ sourceLanguage:'en', targetLanguage:'ru', monitor(m){ m.addEventListener('downloadprogress', e => { btn.textContent = `⏳ ${Math.round(e.loaded * 100)}%`; }); } }), av === 'available' ? 15000 : 300000);
    }
    const blocks = $$('p, li, h1, h2, h3, h4, h5, h6, blockquote, figcaption, td, th, dt, dd, summary', md).filter(el => !el.querySelector('p, li, ul, ol, pre, blockquote, table, h1, h2, h3, h4, h5, h6, div') && !el.closest('pre') && el.textContent.trim().length > 1);
    let done = 0;
    for (const el of blocks) {
      el.dataset.orig = el.innerHTML;
      if (el.querySelector('a, code, img, br')) {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = []; while (walker.nextNode()) if (walker.currentNode.nodeValue.trim().length > 1 && !walker.currentNode.parentElement.closest('code')) nodes.push(walker.currentNode);
        for (const t of nodes) { const lead = t.nodeValue.match(/^\s*/)[0], tail = t.nodeValue.match(/\s*$/)[0]; t.nodeValue = lead + await translator.translate(t.nodeValue.trim()) + tail; }
      } else el.textContent = await translator.translate(el.textContent.trim());
      if (++done % 5 === 0) btn.textContent = `⏳ ${Math.round(done / blocks.length * 100)}%`;
      if (!$('#md') || $('#md') !== md) return; // ушли на другую главу
    }
    md.dataset.tr = 'on'; btn.classList.add('on'); btn.textContent = '🌐 EN'; btn.title = 'Вернуть оригинал';
    toast('Глава переведена автоматически — перевод машинный, термины сверяй с оригиналом (кнопка 🌐 EN)', 4500);
  } catch (e) {
    $$('[data-orig]', md).forEach(n => { n.innerHTML = n.dataset.orig; n.removeAttribute('data-orig'); });
    toast('Автоперевод недоступен в этом браузере. Нажми правой кнопкой → «Перевести на русский»', 6000); btn.textContent = '🌐 RU';
  } finally { btn.disabled = false; }
}

/* ---------- оглавление главы ---------- */
function renderToc(){
  const hs = $$('#md h2, #md h3');
  $('#toc').innerHTML = hs.length ? `<b>В этой главе</b>${hs.map(h => `<a href="#${h.id}" data-to="${h.id}" class="${h.tagName === 'H3' ? 'h3' : ''}">${esc(h.textContent)}</a>`).join('')}` : '';
  $$('#toc a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.getElementById(a.dataset.to).scrollIntoView({ behavior:'smooth' }); }));
  if (io) io.disconnect();
  if ('IntersectionObserver' in window && hs.length) {
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('#toc a').forEach(a => a.classList.toggle('on', a.dataset.to === e.target.id)); }), { rootMargin:'-15% 0px -75% 0px' });
    hs.forEach(h => io.observe(h));
  }
}

/* ---------- закладки ---------- */
function addBookmark(){
  if (!curBook) return;
  const hs = $$('#md h2, #md h3'); let near = null; hs.forEach(h => { if (h.getBoundingClientRect().top < 140) near = h; });
  const ratio = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  st.bm.unshift({ b:curBook.id, c:curCh.path, r:ratio, label:`${curBook.t} · ${titleOf(curBook, curCh) || curCh.label}${near ? ' · ' + near.textContent.slice(0, 40) : ''}`, t:Date.now() });
  st.bm = st.bm.slice(0, 30); save(); renderSide(); toast('🔖 Закладка добавлена');
}

/* ---------- боковая панель ---------- */
let openBooks = new Set();
function renderSide(){
  if (curBook) openBooks.add(curBook.id);
  const side = $('#side');
  side.innerHTML = `<a class="ch" href="reader.html" style="font-weight:800;margin-bottom:8px">🏛 Вся библиотека</a>` + SHELVES.map(s => `<div class="side-sec" style="margin-top:8px"><h4>${s.name}</h4>${s.books.map(b => {
    const list = chapters[b.id], open = openBooks.has(b.id);
    const done = list ? list.filter(c => st.read[key(b, c.path)]).length : 0;
    let lastG = null;
    return `<div class="bk${open ? ' open' : ''}" style="--c:${C[b.c]};--on:${ON(b.c)}"><button class="bk-h" data-bk="${b.id}"><span class="mini">${({ ru:'Ру', books:'Аа', color:'Цв', signs:'Зн' })[b.shelf] || 'UX'}</span><span><b>${esc(b.t)}</b><small>${b.ed || esc(b.a.split('·')[0])}${list ? ` · ${done}/${list.length}` : ''}${b.draft ? ' · черновик' : ''}</small></span></button>
      <div class="chs">${list ? list.map(c => { const k = key(b, c.path), g = c.group && c.group !== lastG ? (lastG = c.group, `<div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--r-mut);margin:8px 0 4px 10px">${esc(c.group)}</div>`) : ''; return g + `<a class="ch${curCh && curBook === b && curCh.path === c.path ? ' cur' : ''}${st.read[k] ? ' read' : ''}" href="#b=${encodeURIComponent(b.id)}&c=${encodeURIComponent(c.path)}" style="--p:${Math.round((st.pos[k] || 0) * 100)}"><span class="pr"></span><span>${esc(c.label)}${titleOf(b, c) && !c.label.includes(titleOf(b, c)) ? `<br><small style="opacity:.7;font-weight:600">${esc(titleOf(b, c))}</small>` : ''}</span></a>`; }).join('') : '<div class="ch" style="opacity:.6">Загружаю список…</div>'}</div></div>`;
  }).join('')}</div>`).join('') + (st.bm.length ? `<div class="side-sec"><h4>🔖 Закладки</h4>${st.bm.map((m, i) => `<div class="bm"><a href="#b=${encodeURIComponent(m.b)}&c=${encodeURIComponent(m.c)}&r=${m.r.toFixed(3)}">${esc(m.label)}</a><button data-bmdel="${i}" title="Удалить">✕</button></div>`).join('')}</div>` : '');
  const cur = side.querySelector('.ch.cur'); if (cur) cur.scrollIntoView({ block:'nearest' });
}
$('#side').addEventListener('click', async e => {
  const h = e.target.closest('[data-bk]');
  if (h) { const id = h.dataset.bk; if (openBooks.has(id)) openBooks.delete(id); else { openBooks.add(id); const b = BOOKS.find(x => x.id === id); renderSide(); try { await getChapters(b); } catch (err) { toast('Не удалось получить список глав'); } } renderSide(); return; }
  const d = e.target.closest('[data-bmdel]'); if (d) { st.bm.splice(+d.dataset.bmdel, 1); save(); renderSide(); return; }
  if (e.target.closest('a')) document.body.classList.remove('side-open');
});

/* ---------- библиотека ---------- */
async function renderLib(){
  curBook = null; curCh = null; document.title = 'Читалка · открытые книги';
  $('#toc').innerHTML = ''; renderSide();
  const lb = st.last && BOOKS.find(b => b.id === st.last.b);
  const card = b => {
    const list = chapters[b.id], done = list ? list.filter(c => st.read[key(b, c.path)]).length : 0, pct = list && list.length ? Math.round(done / list.length * 100) : 0;
    return `<a class="lb" href="#b=${encodeURIComponent(b.id)}" style="--c:${C[b.c]};--on:${ON(b.c)}"><div class="cv${b.cover ? ' img' : ''}" ${b.cover ? `style="background-image:url('${b.cover}')"` : ''}><span class="t">${esc(b.t)}</span><span class="a">${esc(b.a.split('·')[0])}</span></div><b>${esc(b.t)}</b><small>${b.fmt === 'ru' ? `<span class="ru-tag">на русском · ${b.pages.length} стр. · ≈ ${b.paint ? 20 : 10} мин</span>${esc(b.hook)}` : (b.ed ? b.ed + ' · ' : '') + esc(b.lic[0])}${b.draft ? ' · черновик' : ''}${list ? ` · ${done}/${list.length} глав` : ''}</small><span class="bar"><i style="width:${pct}%"></i></span></a>`;
  };
  $('#col').innerHTML = `<div class="lib">
    <h1>📖 Читалка</h1>
    <p class="sub">Открытые книги и руководства по дизайну с GitHub — читай прямо на сайте. Прогресс, закладки, заметки и настройки шрифта сохраняются. Начни с книжек-картинок на русском. Остальные книги на английском, но любую главу можно перевести кнопкой «🌐 RU» прямо в читалке.</p>
    ${lb ? `<a class="continue" href="#b=${encodeURIComponent(lb.id)}&c=${encodeURIComponent(st.last.c)}"><span style="font-size:34px">📘</span><span><small style="font-weight:800;color:var(--r-mut)">ПРОДОЛЖИТЬ ЧТЕНИЕ</small><b>${esc(lb.t)}</b><span>${esc(st.titles[key(lb, st.last.c)] || LABEL(st.last.c))}</span></span></a>` : ''}
    ${SHELVES.map(s => `<h2 style="font-family:'Unbounded';font-size:24px;margin-top:10px">${s.name}</h2><p class="sub" style="font-size:15px">${s.sub}</p>
      <div class="lib-grid">${s.books.map(card).join('')}</div>`).join('')}
    <h2 style="font-family:'Unbounded';font-size:24px;margin-top:10px">Бесплатно на сайтах авторов</h2><p class="sub" style="font-size:15px">Эти книги нельзя встроить по лицензии, но авторы дают читать их бесплатно у себя. Откроются в новой вкладке.</p>
    <div class="lib-grid">${EXTERNAL.map(x => `<a class="lb" href="${x.u}" target="_blank" rel="noopener" style="--c:${C[x.c]};--on:${ON(x.c)}"><div class="cv"><span class="t">${esc(x.t)}</span><span class="a">${esc(x.a)}</span></div><b>${esc(x.t)} ↗</b><small>${esc(x.a)} · ${esc(x.note)}</small></a>`).join('')}</div>
    <div class="lib-note">⚖️ <b>Лицензии и авторство.</b> «The Rocket Book» (1912) и «The Slant Book» (1910) Питера Ньюэлла, «Walter Crane's Painting Book» Уолтера Крейна — общественное достояние, Project Gutenberg; русский перевод сделан для этого сайта, иллюстрации загружаются из зеркала GITenberg.Resilient Web Design — Jeremy Keith, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. The Elements of Typographic Style Applied to the Web — Richard Rutter, <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a>. 18F UX Guide, Methods и Content Guide — U.S. General Services Administration, общественное достояние (CC0). Книги о цвете, леттеринге и форме (Гёте, Манселл, Клиффорд, Браун, Кромвель, Крейн, J. Walter Thompson Co.) — общественное достояние, электронные издания <a href="https://www.gutenberg.org" target="_blank" rel="noopener">Project Gutenberg</a> через зеркало GITenberg. GOV.UK Design System — Crown Copyright (GDS), MIT. The A11Y Project — Apache-2.0. Тексты загружаются из оригинальных репозиториев и показываются без изменений, только для личного некоммерческого чтения.</div>
  </div>`;
}
async function openBook(id){
  const b = BOOKS.find(x => x.id === id); if (!b) return renderLib();
  let list; try { list = await getChapters(b); } catch (e) { toast('Не удалось получить список глав — проверь интернет'); return renderLib(); }
  const firstUnread = list.find(c => !st.read[key(b, c.path)]) || list[0];
  location.replace(`#b=${encodeURIComponent(b.id)}&c=${encodeURIComponent((st.last && st.last.b === b.id ? st.last.c : firstUnread.path))}`);
}

/* ---------- прогресс чтения ---------- */
let scT;
addEventListener('scroll', () => {
  const h = document.documentElement, r = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight);
  $('#rdBar').style.width = (curBook ? r * 100 : 0) + '%';
  if (!curBook || !curCh) return;
  clearTimeout(scT); scT = setTimeout(() => {
    const k = key(curBook, curCh.path); st.pos[k] = Math.max(0, Math.min(1, r));
    if (r > .92 && !st.read[k]) {
      st.read[k] = true; toast('✓ Глава прочитана');
      P.once('rd-' + k, 15, 'Глава прочитана');
      if (Object.keys(st.read).length >= 5) P.unlock('reader5');
      const list = chapters[curBook.id]; if (list && list.every(c => st.read[key(curBook, c.path)])) { P.unlock('reader_book'); P.confetti && P.confetti(); toast(`🏅 Книга «${curBook.t}» прочитана!`, 3500); }
      renderSide();
    }
    save();
  }, 300);
}, { passive:true });

/* ---------- настройки ---------- */
const FONTS = { serif:"'PT Serif',Georgia,serif", lora:"'Lora',Georgia,serif", sans:"'Manrope',system-ui,sans-serif" }, WID = { n:'58ch', m:'68ch', w:'82ch' };
function applySet(){
  const s = st.set, r = document.documentElement.style;
  document.body.dataset.theme = s.theme; r.setProperty('--r-font', FONTS[s.font]); r.setProperty('--r-size', s.size + 'px'); r.setProperty('--r-lh', s.lh); r.setProperty('--r-w', WID[s.width]);
  $$('#setPop .seg').forEach(g => $$('button', g).forEach(b => b.classList.toggle('on', s[g.dataset.set] === b.dataset.v)));
  $('#szIn').value = s.size; $('#szV').textContent = s.size + ' px'; $('#lhIn').value = s.lh; $('#lhV').textContent = (+s.lh).toFixed(2);
}
$('#setPop').addEventListener('click', e => { const b = e.target.closest('.seg button'); if (!b) return; st.set[b.parentElement.dataset.set] = b.dataset.v; applySet(); save(); });
$('#szIn').addEventListener('input', e => { st.set.size = +e.target.value; applySet(); save(); });
$('#lhIn').addEventListener('input', e => { st.set.lh = +e.target.value; applySet(); save(); });
document.addEventListener('click', e => { if (!e.target.closest('#setPop, #tSet')) $('#setPop').classList.remove('on'); });

/* ---------- маршрутизация ---------- */
async function route(){
  const q = new URLSearchParams(location.hash.slice(1)), id = q.get('b'), c = q.get('c'), r = q.get('r');
  if (location.hash.length > 1 && !id) return; // якорь внутри главы
  if (!id) return renderLib();
  const b = BOOKS.find(x => x.id === id); if (!b) return renderLib();
  if (!c) return openBook(id);
  const anc = q.get('a');
  if (r) st.pos[key(b, c)] = +r;
  if (anc) st.pos[key(b, c)] = 0;
  await openChapter(b, c);
  if (anc) setTimeout(() => { const el = document.getElementById(anc); if (el) el.scrollIntoView({ block:'start' }); }, 60);
}
addEventListener('hashchange', route);
document.addEventListener('keydown', e => {
  if (e.target.matches('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey || !curCh) return;
  if (e.key === 'ArrowRight') { const a = $('.ch-nav .nx'); if (a) location.href = a.href; }
  if (e.key === 'ArrowLeft') { const a = $('.ch-nav a:not(.nx)'); if (a) location.href = a.href; }
  if (e.key === 'Escape') { document.body.classList.remove('focus', 'side-open'); $('#setPop').classList.remove('on'); }
  if (e.key.toLowerCase() === 'f' || e.key.toLowerCase() === 'а') { const f = $('#tFocus'); if (f) f.click(); }
});
$('#menuBtn').addEventListener('click', () => $('#nav').classList.toggle('open'));

applySet(); route();
})();
