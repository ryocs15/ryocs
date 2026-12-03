// lang: pl
// Polish: plural forms after a number (Ln), texts from src/lang/pl.json, numbers and dates from the pl locale, news from Polsat News, wind directions in Polish
const { equal, truthy, q } = RT;
equal('language', [LANG, document.documentElement.lang], ['pl', 'pl']);
equal('static text from the table', q('#settingsTitle').textContent, 'Ustawienia');
equal('L()', [R.CARD_NAMES.hava, R.CARD_NAMES.gorevler, L('Save')], ['Pogoda', 'Zadania', 'Zapisz']);
equal('Lf() fills the placeholder', Lf('{0}° warmer than yesterday', 3), 'o 3° cieplej niż wczoraj');
equal('news tabs', Object.keys(R.NEWS_CATEGORIES)[0] + ' ' + R.newsSource('pl_top'), 'pl_top Polsat News');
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
  'plural forms: 1, 2–4, 5+',
  [1, 3, 5, 22, 25].map((n) => n + Ln(' tasks', n)),
  ['1 zadanie', '3 zadania', '5 zadań', '22 zadania', '25 zadań'],
);
