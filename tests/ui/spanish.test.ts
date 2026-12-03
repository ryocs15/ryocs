// lang: es
// Spanish: texts from src/lang/es.json, news from El País
const { equal, truthy, q } = RT;
equal('language', [LANG, document.documentElement.lang], ['es', 'es']);
equal('static text from the table', q('#settingsTitle').textContent, 'Ajustes');
equal('L()', [R.CARD_NAMES.hava, R.CARD_NAMES.gorevler, L('Save')], ['Tiempo', 'Tareas', 'Guardar']);
equal('Lf() fills the placeholder', Lf('{0}° warmer than yesterday', 3), '3° más cálido que ayer');
equal('news tabs', Object.keys(R.NEWS_CATEGORIES)[0] + ' ' + R.newsSource('es_top'), 'es_top El País');
truthy(
  'language picker has Polish and Spanish',
  ['pl', 'es'].every((v) => q(`#setLanguage option[value=${v}]`)),
);
truthy(
  'no English left in the settings labels',
  ![...document.querySelectorAll('#settings .settingsNav button')].some((b) =>
    /^(Profile|Appearance|Notifications|Privacy and security)$/.test(b.textContent.trim()),
  ),
);
equal(
  'Spanish one form',
  [1, 5].map((n) => n + Ln(' tasks', n, ' task')),
  ['1 tarea', '5 tareas'],
);
equal(
  'time ago reads as in Spanish',
  [R.timeAgo(Date.now() - 5 * 6e4), R.timeAgo(Date.now() - 3 * 36e5)],
  ['hace 5 min', 'hace 3 h'],
);
// news tabs that do not fit fade at the right edge (they scroll sideways), and not once scrolled to the end.
// markOverflow() is called by hand: headless Edge draws no frames, so the ResizeObserver and scroll events never come
const tabs = q('#newsTabs');
tabs.style.width = '200px';
R.markOverflow(tabs);
const solar = tabs.classList.contains('overflows');
tabs.scrollLeft = tabs.scrollWidth;
R.markOverflow(tabs);
equal('news tabs show there are more', [solar, tabs.classList.contains('overflows')], [true, false]);
tabs.style.width = '';
