// dil: en
// sure: 20000
// 1.0: every background animation shows moving objects, new themes are offered, every settings category has its panel
const { esit, dogru, q, bek } = RT;
R.S.settings.animations = true;
R.applySettings();
const bos = [];
for (const o of q('#setBackground').options) {
  if (o.value === 'none') continue;
  R.S.settings.background = o.value;
  R.applySettings();
  await bek(30);
  const g = [...document.querySelectorAll('#backdrop i')].filter(
    (i) => getComputedStyle(i).display !== 'none' && getComputedStyle(i).animationName !== 'none',
  );
  if (!g.length) bos.push(o.value || 'light');
}
esit('every background has animated objects', bos, []);
R.S.settings.background = 'lava';
R.applySettings();
await bek(30);
dogru(
  'lava lamp: blobs start at the bottom and rise',
  [...document.querySelectorAll('#backdrop i')].every(
    (i) => getComputedStyle(i).animationName === 'lava' && parseFloat(getComputedStyle(i).top) > innerHeight * 0.5,
  ),
);
R.S.theme = 'plum';
R.applySettings();
esit(
  'the theme for the next splash is kept in the saved word',
  [R.K.dataset.palette, localStorage.palet],
  ['plum', 'erik'],
);
R.S.theme = '';
R.applySettings();
R.openSettings();
await bek(200);
dogru(
  'new themes in the picker',
  ['mint', 'peach', 'ocean', 'plum'].every(
    (v) =>
      q(`#setThemeOthers [data-v="${v}"], #setThemeOthers [data-t="${v}"]`) ||
      q('#setThemeOthers').innerHTML.includes(THEMES[v].name),
  ),
);
const kat = [...document.querySelectorAll('.settingsNav [data-b]')].map((b) => b.dataset.b);
esit('categories', kat, [
  'profil',
  'gorunum',
  'kartlar',
  'bildirim',
  'takvim',
  'odak',
  'bolge',
  'genel',
  'hesaplar',
  'gizlilik',
  'veri',
]);
esit(
  'each category has one panel',
  kat.filter((b) => document.querySelectorAll(`.settingsPart[data-b="${b}"]`).length !== 1),
  [],
);
q('.settingsNav [data-b="bolge"]').click();
await bek(50);
esit(
  'language and region',
  [
    q('#settingsHead').textContent.trim(),
    !!q('#setLanguage').offsetParent,
    !!q('#setClock2').offsetParent,
    !!q('#setWork').offsetParent,
  ],
  ['Language and region', true, true, false],
);
q('#settings [data-close]').click();
await bek(300);
q('#avatar').click();
await bek(200);
esit(
  'avatar opens the profile',
  [q('#settingsHead').textContent.trim(), !!q('#setName').offsetParent],
  ['Profile', true],
);
