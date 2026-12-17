/* =========================================================
   Главная страница курса: календарь, книги, люди,
   инструменты, итоговый тест, чек-лист проекта
   ========================================================= */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const B = window.Books;
const { C, onFor, esc } = B;
const P = window.Play || { add(){}, unlock(){}, once(){}, onLessons(){}, save(){}, toast(){}, state:{ read:{} } };
const toast = m => P.toast ? P.toast(m) : null;

/* ---------------- storage ---------------- */
const KEY = 'design-course-1';
let state = { lessons:{}, proj:{}, quiz:{}, checks:{} };
try { state = Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

const PEOPLE = [
  {n:'Дитер Рамс', q:'Dieter Rams', y:'род. 1932 · Германия', role:'Промышленный дизайнер, Braun', works:'Радиола SK 4, калькулятор ET 66, стеллаж 606', learn:'Честность и функция: 10 принципов хорошего дизайна', c:'red'},
  {n:'Пол Рэнд', q:'Paul Rand logos', y:'1914–1996 · США', role:'Графический дизайнер, логотипы', works:'Логотипы IBM, ABC, UPS, Westinghouse', learn:'Простота и игра: знак, который помнят', c:'blue'},
  {n:'Массимо Виньелли', q:'Massimo Vignelli', y:'1931–2014 · Италия, США', role:'Графический и промышленный дизайнер', works:'Схема метро Нью-Йорка (1972), логотип American Airlines', learn:'Дисциплина и малый набор шрифтов', c:'yellow'},
  {n:'Йозеф Мюллер-Брокманн', q:'Josef Müller-Brockmann posters', y:'1914–1996 · Швейцария', role:'Графический дизайнер, теоретик', works:'Плакаты для Tonhalle Zürich, книга о сетках', learn:'Модульная сетка и объективность', c:'green'},
  {n:'Сол Басс', q:'Saul Bass', y:'1920–1996 · США', role:'Дизайнер титров и знаков', works:'Титры «Головокружения» и «Психо», знаки AT&T и Bell', learn:'Одна сильная идея в одном образе', c:'orange'},
  {n:'Милтон Глейзер', q:'Milton Glaser', y:'1929–2020 · США', role:'Графический дизайнер, иллюстратор', works:'I ♥ NY (1977), плакат Боба Дилана (1966)', learn:'Дизайн как простое человеческое сообщение', c:'pink'},
  {n:'Паула Шер', q:'Paula Scher Public Theater', y:'род. 1948 · США', role:'Партнёр Pentagram', works:'Айдентика Public Theater, логотип Citi', learn:'Шрифт как изображение, смелая типографика', c:'violet'},
  {n:'Отл Айхер', q:'Otl Aicher Munich 1972 pictograms', y:'1922–1991 · Германия', role:'Графический дизайнер, системы', works:'Пиктограммы Олимпиады-1972 в Мюнхене, айдентика Lufthansa', learn:'Системность: правила вместо случайности', c:'teal'},
  {n:'Ян Чихольд', q:'Jan Tschichold', y:'1902–1974 · Германия, Швейцария', role:'Типограф, книжный дизайнер', works:'«Новая типографика» (1928), макеты Penguin Books, шрифт Sabon', learn:'Порядок в книге и роль белого поля', c:'red'},
  {n:'Адриан Фрутигер', q:'Adrian Frutiger typefaces', y:'1928–2015 · Швейцария', role:'Шрифтовой дизайнер', works:'Шрифты Univers, Frutiger, Avenir', learn:'Читаемость и системы начертаний', c:'blue'},
  {n:'Эль Лисицкий', q:'El Lissitzky', y:'1890–1941 · Россия', role:'Художник, конструктивист', works:'«Клином красным бей белых», «Проуны», книга «Для голоса»', learn:'Динамика, диагонали, геометрия как язык', c:'red'},
  {n:'Александр Родченко', q:'Alexander Rodchenko posters', y:'1891–1956 · Россия', role:'Конструктивист, фотограф', works:'Плакат «Книги» (1924), фотомонтажи, ракурсы', learn:'Смелые ракурсы и фотография в графике', c:'yellow'},
  {n:'Кэнъя Хара', q:'Kenya Hara MUJI', y:'род. 1958 · Япония', role:'Арт-директор MUJI', works:'Айдентика MUJI, книги «Дизайн дизайна», «Белый»', learn:'Пустота и тишина как ценность', c:'green'},
  {n:'Ирма Бум', q:'Irma Boom books', y:'род. 1960 · Нидерланды', role:'Книжный дизайнер', works:'SHV Think Book (2136 страниц), книги для Rijksmuseum', learn:'Книга как объект: формат, срез, материал', c:'pink'},
  {n:'Джони Айв', q:'Jony Ive design', y:'род. 1967 · Великобритания', role:'Промышленный дизайнер', works:'iMac G3, iPod, iPhone; студия LoveFrom', learn:'Одержимость деталями и материалом', c:'orange'},
  {n:'Дон Норман', q:'Don Norman design', y:'род. 1935 · США', role:'Когнитивист, исследователь UX', works:'«Дизайн привычных вещей», Nielsen Norman Group', learn:'Дизайн с позиции человека, а не вещи', c:'violet'},
  {n:'Эллен Луптон', q:'Ellen Lupton', y:'род. 1963 · США', role:'Дизайнер, куратор, педагог', works:'Thinking with Type, выставки Cooper Hewitt', learn:'Как объяснять дизайн просто', c:'teal'},
  {n:'Стефан Загмайстер', q:'Stefan Sagmeister', y:'род. 1962 · Австрия', role:'Графический дизайнер', works:'Обложки для Lou Reed и Talking Heads, The Happy Show', learn:'Эмоция, эксперимент, личная честность', c:'red'},
  {n:'Джессика Уолш', q:'Jessica Walsh &Walsh', y:'род. 1986 · США', role:'Арт-директор, студия &Walsh', works:'Проект «40 Days of Dating», яркие бренды', learn:'Цвет и смелость в айдентике', c:'pink'},
  {n:'Артемий Лебедев', q:'Студия Артемия Лебедева', y:'род. 1975 · Россия', role:'Дизайнер, основатель студии', works:'«Ководство», схема московского метро (студия, 2013)', learn:'Русская типографика и навигация', c:'blue'},
];

const TOOLS = [
  {cat:'Макеты и интерфейсы', c:'blue', items:[
    ['Figma','https://www.figma.com','Стандарт индустрии: макеты, прототипы, совместная работа','m'],
    ['Penpot','https://penpot.app','Открытая бесплатная альтернатива Figma','f'],
    ['Pixso','https://pixso.net','Ещё одна альтернатива Figma с похожим интерфейсом','m'],
    ['Framer','https://www.framer.com','Дизайн и публикация живых сайтов','m'],
    ['Canva','https://www.canva.com','Быстрые макеты для соцсетей, презентаций, печати','m'],
  ]},
  {cat:'Графика и фото', c:'red', items:[
    ['Photopea','https://www.photopea.com','Аналог Photoshop в браузере, открывает PSD','f'],
    ['Vectorpea','https://www.vectorpea.com','Векторный редактор от авторов Photopea','f'],
    ['Squoosh','https://squoosh.app','Сжатие картинок без потери качества','f'],
    ['SVGOMG','https://jakearchibald.github.io/svgomg/','Оптимизация SVG-файлов','f'],
    ['remove.bg','https://www.remove.bg','Удаление фона с фото в один клик','m'],
  ]},
  {cat:'Цвет', c:'pink', items:[
    ['Coolors','https://coolors.co','Генератор палитр по пробелу','m'],
    ['Adobe Color','https://color.adobe.com','Цветовой круг, гармонии, палитра из фото','f'],
    ['Realtime Colors','https://www.realtimecolors.com','Палитра сразу на макете сайта','f'],
    ['Huemint','https://huemint.com','Палитры с помощью машинного обучения','f'],
    ['Khroma','https://www.khroma.co','Учится на твоих любимых цветах','f'],
    ['WebAIM Contrast','https://webaim.org/resources/contrastchecker/','Проверка контраста по WCAG','f'],
  ]},
  {cat:'Шрифты', c:'green', items:[
    ['Google Fonts','https://fonts.google.com/?subset=cyrillic','Сотни бесплатных шрифтов с кириллицей','f'],
    ['Fontshare','https://www.fontshare.com','Качественные бесплатные шрифты от студии ITF','f'],
    ['ParaType','https://www.paratype.ru','Крупнейшая библиотека кириллических шрифтов','m'],
    ['Typescale','https://typescale.com','Модульная шкала размеров','f'],
    ['Fontjoy','https://fontjoy.com','Подбор шрифтовых пар','f'],
    ['WhatTheFont','https://www.myfonts.com/pages/whatthefont','Определить шрифт по картинке','f'],
  ]},
  {cat:'Доски и наброски', c:'yellow', items:[
    ['Excalidraw','https://excalidraw.com','Скетчи и схемы «от руки»','f'],
    ['tldraw','https://www.tldraw.com','Быстрая бесконечная доска','f'],
    ['Miro','https://miro.com','Мудборды, карты, совместная работа','m'],
  ]},
  {cat:'3D, анимация, формы', c:'violet', items:[
    ['Spline','https://spline.design','3D-дизайн прямо в браузере','m'],
    ['Rive','https://rive.app','Интерактивная анимация для интерфейсов','m'],
    ['Haikei','https://haikei.app','Генератор волн, пятен и фонов в SVG','m'],
    ['LottieFiles','https://lottiefiles.com','Библиотека лёгких анимаций','m'],
  ]},
  {cat:'Референсы и насмотренность', c:'orange', items:[
    ['Pinterest','https://www.pinterest.com','Доски вдохновения','f'],
    ['Behance','https://www.behance.net','Кейсы и портфолио дизайнеров','f'],
    ['Dribbble','https://dribbble.com','Шоты интерфейсов и иллюстраций','f'],
    ['Mobbin','https://mobbin.com','Скриншоты реальных приложений','m'],
    ['Savee','https://savee.it','Эстетичные референсы без шума','m'],
    ['Awwwards','https://www.awwwards.com','Лучшие сайты мира','f'],
  ]},
  {cat:'Иконки, иллюстрации, фото', c:'teal', items:[
    ['Lucide','https://lucide.dev','Аккуратные открытые иконки','f'],
    ['Phosphor','https://phosphoricons.com','Иконки в 6 стилях','f'],
    ['unDraw','https://undraw.co','Иллюстрации в твоём цвете','f'],
    ['Unsplash','https://unsplash.com','Бесплатные фото высокого качества','f'],
    ['Pexels','https://www.pexels.com','Бесплатные фото и видео','f'],
  ]},
  {cat:'Тренажёры-игры', c:'red', items:[
    ['The Kerning Game','https://type.method.ac','Расставь межбуквенные интервалы','f'],
    ['The Bézier Game','https://bezier.method.ac','Научись рисовать пером','f'],
    ['Color Game','https://color.method.ac','Угадай оттенок, контраст, комплемент','f'],
    ['Shape Type','https://shape.method.ac','Поправь форму букв','f'],
    ['Boolean Game','https://boolean.method.ac','Объединение и вычитание фигур','f'],
    ["Can't Unsee",'https://cantunsee.space','Найди лучший из двух интерфейсов','f'],
  ]},
];


const PROJECT = [
  'Бриф заполнен по шаблону (день 27)',
  'Собран мудборд из 15+ референсов',
  'Сделано 8+ быстрых эскизов («Crazy 8»)',
  'Сетка настроена, все отступы кратны 8',
  'Не больше 2 шрифтов, размеры из модульной шкалы',
  'Палитра 3–5 цветов, контраст текста не ниже 4,5:1',
  'Проверено по 4 принципам: контраст, повтор, выравнивание, близость',
  'Тест «прищурься»: главное видно первым',
  'Показано минимум 3 людям, собрана критика',
  'Сделано минимум 3 итерации, версии сохранены',
  'Оформлен кейс: задача → процесс → решение → результат',
  'Кейс опубликован на Behance или своём сайте',
];

const QUIZ = [
  {q:'Главный критерий хорошего дизайна —', a:['Нравится автору','Решает задачу для людей','Модно выглядит'], r:1, why:'Дизайн оценивают по тому, работает ли он для аудитории.'},
  {q:'Принцип Рамса «меньше, но лучше» — это прежде всего…', a:['Экономия бюджета','Отказ от лишнего ради главного','Уменьшение размеров вещей'], r:1, why:'Минимализм у Рамса — сосредоточенность на сути, а не скупость.'},
  {q:'Табличка «на себя» на двери говорит о том, что…', a:['Дверь тяжёлая','Сигнификатор (ручка) вводит в заблуждение','Дверь новая'], r:1, why:'Если форма не подсказывает действие, дизайн провалился.'},
  {q:'Подпись поля стоит ближе к соседнему полю, чем к своему. Нарушен закон…', a:['Близости','Сходства','Непрерывности'], r:0, why:'Отступ определяет принадлежность.'},
  {q:'Какие четыре принципа описывает Робин Уильямс?', a:['Цвет, шрифт, сетка, фото','Контраст, повтор, выравнивание, близость','Баланс, ритм, акцент, единство'], r:1, why:'Contrast, Repetition, Alignment, Proximity.'},
  {q:'Пропорция листа A4 —', a:['1 : 1,618','1 : √2','16 : 9'], r:1, why:'Поэтому половинка листа сохраняет пропорцию.'},
  {q:'Эффект фон Ресторфф — это…', a:['Лучше запоминается отличающийся элемент','Глаз идёт по F','Цвета смешиваются'], r:0, why:'Изоляция делает элемент заметным.'},
  {q:'Экран использует цветовую модель…', a:['CMYK','RGB','Pantone'], r:1, why:'Экран складывает свет красного, зелёного и синего.'},
  {q:'По правилу 60·30·10 акцент занимает…', a:['60%','30%','10%'], r:2, why:'Акцент — самая маленькая и заметная часть.'},
  {q:'Какой контраст важнее всего для читаемости?', a:['Тона','Светлоты','Насыщенности'], r:1, why:'Читаемость держится на разнице светлоты.'},
  {q:'Оптимальная длина строки основного текста —', a:['15–30 знаков','45–75 знаков','100–140 знаков'], r:1, why:'Около 60–66 знаков — идеал.'},
  {q:'Промежуток между колонками сетки называется…', a:['Средник (gutter)','Поле (margin)','Модуль'], r:0, why:'Поле — отступ от края, модуль — ячейка сетки.'},
  {q:'Минимальный контраст обычного текста по WCAG AA —', a:['2:1','4,5:1','10:1'], r:1, why:'4,5:1 для обычного текста, 3:1 для крупного.'},
  {q:'Сколько людей достаточно для простого юзабилити-теста?', a:['1','5','100'], r:1, why:'Пять человек находят большую часть проблем.'},
  {q:'Первый «алмаз» модели Double Diamond — это…', a:['Исследование и определение проблемы','Разработка и запуск','Тестирование и продажа'], r:0, why:'Сначала решаем правильную задачу, потом решаем её правильно.'},
];

const L = COURSE.lessons, TOTAL = L.length;
const doneCount = () => Object.keys(state.lessons).filter(k => state.lessons[k] && +k <= TOTAL).length;

/* ---------------- marquee ---------------- */
(() => {
  const names = ['Дитер Рамс','Пол Рэнд','Массимо Виньелли','Мюллер-Брокманн','Сол Басс','Паула Шер','Отл Айхер','Эль Лисицкий','Родченко','Кэнъя Хара','Ян Чихольд','Милтон Глейзер','Эллен Луптон','Адриан Фрутигер'];
  $('#marquee').innerHTML = [...names, ...names].map(n => `<span>${n}</span>`).join('');
})();

/* ---------------- stats ---------------- */
const counts = { lessons:TOTAL, books:B.BOOKS.length, people:PEOPLE.length, tools:TOOLS.reduce((s, c) => s + c.items.length, 0) };
$$('[data-count]').forEach(el => el.textContent = counts[el.dataset.count]);

/* ---------------- calendar ---------------- */
function renderCalendar(){
  const next = L.find(l => !state.lessons[l.d]);
  $('#calendar').innerHTML = COURSE.weeks.map(w => {
    const days = L.filter(l => l.w === w.n), done = days.filter(l => state.lessons[l.d]).length;
    return `<div class="cal-week" style="--c:${C[w.color]};--on:${onFor(w.color)}">
      <div class="cal-head"><h3><i></i>Неделя ${w.n} · ${w.title}</h3><span>${w.sub}</span><span class="wk-prog">${done}/${days.length}</span></div>
      <div class="cal">${days.map(l => `<a class="cday${l.kind === 'practice' ? ' prac' : ''}${state.lessons[l.d] ? ' done' : ''}${next && next.d === l.d ? ' next' : ''}" href="lesson.html?d=${l.d}">
        <span class="dn">День ${l.d}</span><span class="ic">${l.icon}</span><b>${esc(l.title)}</b><small>⏱ ${l.time}</small></a>`).join('')}</div>
    </div>`;
  }).join('');
  const go = $('#heroGo'), cont = $('#heroContinue'), n = doneCount();
  if (next) { go.href = `lesson.html?d=${next.d}`; go.textContent = n ? `Продолжить: день ${next.d} →` : 'Начать день 1 →'; cont.textContent = n ? `Пройдено ${n} из ${TOTAL}. Следующий урок: «${next.title}».` : ''; }
  else { go.href = '#project'; go.textContent = '🎓 Курс пройден — к проекту'; cont.textContent = 'Все 28 уроков пройдены. Осталось оформить финальный проект и сдать итоговый тест.'; }
}

/* ---------------- progress pill ---------------- */
function renderProgress(){
  const n = doneCount();
  $('#progressTxt').textContent = `${n}/${TOTAL}`;
  $('#ring').style.setProperty('--p', n / TOTAL * 100);
}

/* ---------------- books ---------------- */
const topics = ['Все', ...new Set(B.BOOKS.map(b => b.tag))];
$('#bookFilter').innerHTML = topics.map((t, i) => `<button class="chip${i ? '' : ' on'}" data-t="${t}">${t}</button>`).join('');
let bookFilter = 'Все';
function renderBooks(f = bookFilter){
  bookFilter = f;
  const order = { 'Старт':0, 'Основа':1, 'Глубже':2 }, read = B.readMap();
  $('#booksGrid').innerHTML = B.BOOKS.filter(b => f === 'Все' || b.tag === f)
    .sort((a, b) => order[a.lvl] - order[b.lvl])
    .map(b => `<article class="book${read[b.id] ? ' read' : ''}" data-open="${b.id}" tabindex="0" role="button" aria-label="Открыть книгу ${esc(b.t)}">
      <div class="cover-wrap">${B.coverHTML(b)}${read[b.id] ? '<span class="read-badge">✓ прочитано</span>' : ''}</div>
      <div class="book-meta"><b>${esc(b.t)}</b>${b.o !== b.t ? `<span class="orig">${esc(b.o)}</span>` : ''}
      <p>${esc(b.a)} · ${b.y}</p><p>${esc(b.why)}</p>
      <div class="book-tags"><span class="btag lvl">${b.lvl}</span><span class="btag">${b.tag}</span>${B.BOOK_DAY[b.id] ? `<span class="btag">день ${B.BOOK_DAY[b.id]}</span>` : ''}</div>
      <span class="more">Подробнее и где читать →</span></div></article>`).join('');
}
renderBooks();
$('#bookFilter').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('#bookFilter .chip').forEach(x => x.classList.toggle('on', x === b));
  renderBooks(b.dataset.t);
});
document.addEventListener('books:changed', () => renderBooks());

/* ---------------- people ---------------- */
$('#peopleGrid').innerHTML = PEOPLE.map((p, i) => {
  const ini = p.n.split(' ').map(w => w[0]).slice(0, 2).join('');
  return `<article class="person" style="--c:${C[p.c]};--on:${onFor(p.c)}">
    <div class="ava s${i % 4}">${ini}</div>
    <div><h3>${esc(p.n)}</h3><div class="yrs">${esc(p.y)}</div></div>
    <div class="role">${esc(p.role)}</div>
    <div class="works">${esc(p.works)}</div>
    <div class="learn"><b>Чему учиться:</b> ${esc(p.learn)}</div>
    <a href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(p.q)}" target="_blank" rel="noopener">Смотреть работы ↗</a>
  </article>`;
}).join('');

/* ---------------- tools ---------------- */
$('#toolsWrap').innerHTML = TOOLS.map(cat => `
  <div class="tool-cat" style="--c:${C[cat.c]};--on:${onFor(cat.c)}">
    <h3><i></i>${cat.cat}</h3>
    <div class="tools">${cat.items.map(([n, u, d, f]) => `
      <a class="tool" href="${u}" target="_blank" rel="noopener">
        <span class="tl">${esc(n.replace(/^The /, '')[0])}</span>
        <span><b>${esc(n)}</b><p>${esc(d)}</p><span class="free ${f}">${f === 'f' ? 'бесплатно' : 'есть бесплатный тариф'}</span></span>
      </a>`).join('')}</div>
  </div>`).join('');

/* ---------------- project checklist ---------------- */
$('#checklist').insertAdjacentHTML('beforeend', PROJECT.map((t, i) =>
  `<label class="check"><input type="checkbox" data-proj="${i}" ${state.proj[i] ? 'checked' : ''}><span>${t}</span></label>`).join(''));
$('#checklist').addEventListener('change', e => {
  const cb = e.target.closest('[data-proj]'); if (!cb) return;
  state.proj[cb.dataset.proj] = cb.checked; save();
  if (cb.checked) P.once('proj-' + cb.dataset.proj, 15, 'Пункт проекта');
  if (PROJECT.every((_, i) => state.proj[i])) P.unlock('project');
});

/* ---------------- final quiz ---------------- */
$('#quizBox').innerHTML = QUIZ.map((q, i) => `
  <div class="q"><h4><span>${String(i + 1).padStart(2, '0')}</span>${q.q}</h4>
    ${q.a.map((a, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${a}</label>`).join('')}
    <div class="why">💡 ${q.why}</div></div>`).join('');
$('#quizCheck').addEventListener('click', () => {
  let score = 0;
  QUIZ.forEach((q, i) => {
    $$(`input[name=q${i}]`).forEach(inp => { const l = inp.parentElement; l.classList.remove('right', 'wrong'); if (+inp.value === q.r) l.classList.add('right'); else if (inp.checked) l.classList.add('wrong'); });
    const sel = $(`input[name=q${i}]:checked`); if (sel && +sel.value === q.r) score++;
  });
  $('#quizBox').classList.add('checked');
  const pass = score >= 12;
  $('#quizScore').textContent = `${score}/${QUIZ.length} · ` + (pass ? '🏆 Курс засчитан!' : score >= 8 ? 'Почти! Повтори уроки с ошибками' : 'Перечитай уроки и попробуй ещё раз');
  if (pass) { toast('🏆 Отлично! Курс 1 пройден'); P.once('quiz', 150, 'Итоговый тест'); P.unlock('quiz_pass'); if (P.confetti) P.confetti(); }
  if (score === QUIZ.length) P.unlock('quiz_perfect');
});
$('#quizReset').addEventListener('click', () => {
  $$('#quizBox input').forEach(i => i.checked = false);
  $$('#quizBox label').forEach(l => l.classList.remove('right', 'wrong'));
  $('#quizBox').classList.remove('checked'); $('#quizScore').textContent = '';
});

/* ---------------- nav, scroll, reveal ---------------- */
$('#menuBtn').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('#navLinks a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));
const bar = $('#scrollbar');
addEventListener('scroll', () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive:true });
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold:.12 });
  $$('.reveal').forEach(el => io.observe(el));
} else $$('.reveal').forEach(el => el.classList.add('in'));

renderCalendar(); renderProgress();
P.onLessons(doneCount());
})();