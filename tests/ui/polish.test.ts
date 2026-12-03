// dil: pl
// Polish: plural forms after a number (Ln), texts from src/lang/pl.json, numbers and dates from the pl locale, news from Polsat News, wind directions in Polish
const { esit, dogru, q } = RT;
esit('language', [LANG, document.documentElement.lang], ['pl', 'pl']);
esit('static text from the table', q('#settingsTitle').textContent, 'Ustawienia');
esit('L()', [R.CARD_NAMES.hava, R.CARD_NAMES.gorevler, L('Save')], ['Pogoda', 'Zadania', 'Zapisz']);
esit('Lf() fills the placeholder', Lf('{0}° warmer than yesterday', 3), 'o 3° cieplej niż wczoraj');
esit('news tabs', Object.keys(R.NEWS_CATEGORIES)[0] + ' ' + R.newsSource('pl_top'), 'pl_top Polsat News');
dogru(
  'language picker has Polish and Spanish',
  ['pl', 'es'].every((v) => q(`#setLanguage option[value=${v}]`)),
);
dogru(
  'no English left in the settings labels',
  ![...document.querySelectorAll('#settings .settingsNav button')].some((b) =>
    /^(Profile|Appearance|Notifications|Privacy and security)$/.test(b.textContent.trim()),
  ),
);
esit(
  'plural forms: 1, 2–4, 5+',
  [1, 3, 5, 22, 25].map((n) => n + Ln(' tasks', n)),
  ['1 zadanie', '3 zadania', '5 zadań', '22 zadania', '25 zadań'],
);
