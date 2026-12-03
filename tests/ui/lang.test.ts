// lang: en,tr,pl,es
// L, Lf and Ln: the English text is the key, a trailing @context separates English texts with two translations and is never shown
const { equal, truthy, q } = RT;
const want = (o: Record<string, unknown>) => o[LANG];
equal(
  'one English text, two meanings',
  [L('Clear'), L('Clear@sky')],
  want({
    en: ['Clear', 'Clear'],
    tr: ['Temizle', 'Açık'],
    pl: ['Wyczyść', 'Bezchmurnie'],
    es: ['Borrar', 'Despejado'],
  }),
);
equal(
  'the other contexts in Turkish',
  LANG === 'tr' && [
    L('Light@theme'),
    L('Off@holidays'),
    L('What you are working on@prompt'),
    L('Resume@timer'),
    L('Saved for later@done'),
    L('Start@welcome'),
    L('connected@done'),
    L('Snow@weather'),
  ],
  LANG === 'tr' && [
    'Açık',
    'Gösterme',
    'Üzerinde çalıştığın iş',
    'Sürdür',
    'Sonra okumak için kaydedildi',
    'Başla',
    'bağlandı',
    'Karlı',
  ],
);
equal(
  'Lf fills the placeholder',
  Lf('{0}° warmer than yesterday', 3),
  want({
    en: '3° warmer than yesterday',
    tr: 'Dünden 3° daha sıcak',
    pl: 'o 3° cieplej niż wczoraj',
    es: '3° más cálido que ayer',
  }),
);
equal(
  'Ln: singular and plural, one form in Turkish',
  [1, 2, 5].map((n) => n + Ln(' tasks', n, ' task')),
  want({
    en: ['1 task', '2 tasks', '5 tasks'],
    tr: ['1 görev', '2 görev', '5 görev'],
    pl: ['1 zadanie', '2 zadania', '5 zadań'],
    es: ['1 tarea', '2 tareas', '5 tareas'],
  }),
);
// a text that is in no dictionary shows in English, without its context
equal('missing text', [L('No such text'), L('No such text@sky')], ['No such text', 'No such text']);
equal('missing Lf', Lf('{0} of {1}@sky', 1, 2), '1 of 2');
equal('missing Ln', [Ln(' none such@sky', 1), Ln(' none suchs', 1, ' none such')], [' none such', ' none such']);
// only @ and lower-case letters at the end are a context: an e-mail address or a lone @ in a text stays
equal(
  'other @ stay',
  ['name@example.com', 'a @ b', 'x@', 'x@Y', '50@2x'].map((x) => L(x)),
  ['name@example.com', 'a @ b', 'x@', 'x@Y', '50@2x'],
);
// the page's own text
equal(
  'static text and attributes',
  [
    q('#settingsTitle').textContent,
    q('#titlebar [data-p=minimize]').title,
    q('#setBackground option[value=""]').textContent,
  ],
  want({
    en: ['Settings', 'Minimize', 'Light'],
    tr: ['Ayarlar', 'Simge durumuna küçült', 'Işık'],
    pl: ['Ustawienia', DICT['Minimize'], DICT['Light']],
    es: ['Ajustes', DICT['Minimize'], DICT['Light']],
  }),
);
equal('proper names in the page stay', q('#setLanguage').textContent, 'WindowsEnglishEspañolPolskiTürkçe');
truthy('the theme list has the other Light', THEMES[''].name === L('Light@theme'));
