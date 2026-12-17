/* Если выбран казахский язык — подгружает переводы уроков (data/kk-lessons.js)
   сразу после файлов курса, до отрисовки страницы. */
(function(){
  var lang = (window.I18N && I18N.lang) || (function(){ try { return localStorage.getItem('site-lang'); } catch(e) { return null; } })();
  if (lang === 'kk') document.write('<script src="data/kk-lessons.js"><\/script>');
  // курс уже отрисован — при смене языка перезагружаем страницу
  document.addEventListener('langchange', function(e){
    var l = e && e.detail;
    if ((l === 'kk') !== (lang === 'kk')) location.reload();
  });
})();
