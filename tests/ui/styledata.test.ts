// lang: en
// Styles and fine-tuning: the saved values are checked on load, and which style shows without one
const { equal, truthy } = RT;
const load = (s: any) => R.normal({ version: 1, todos: [], settings: s }).settings;
const FIELDS = ['style', 'textSize', 'corners', 'spacing', 'cardColors'];
const kept = (s: any) => Object.fromEntries(Object.entries(load(s)).filter(([k]) => FIELDS.includes(k)));

const good = { style: 'paper', textSize: 'large', corners: 'round', spacing: 'tight', cardColors: { hava: '#c27b88' } };
equal('good values stay', kept(good), good);
equal('bad values go one by one', kept({ ...good, style: 'x', textSize: 3, corners: '<b>', spacing: null }), {
  cardColors: good.cardColors,
});
equal('one bad value does not take the others', kept({ ...good, corners: 'normal' }), {
  style: 'paper',
  textSize: 'large',
  spacing: 'tight',
  cardColors: good.cardColors,
});
equal(
  'card colours: only names with #rrggbb',
  kept({
    cardColors: {
      hava: '#c27b88',
      saat: 'red',
      odak: '#fff',
      '<b>': '#112233',
      mail: 5,
      notlar: null,
      plan: '#112233;}',
    },
  }),
  { cardColors: { hava: '#c27b88' } },
);
for (const v of [null, 5, 'x', ['#112233']])
  equal('card colours: ' + JSON.stringify(v), kept({ cardColors: v }), { cardColors: {} });
equal('absent stays absent', kept({}), {});
equal('saved and loaded again', R.fromStored(R.toStored({ settings: good })).settings, good);

// which style shows
R.S.settings.animations = false;
for (const [style, glass, dark, want] of [
  [undefined, false, false, 'soft'],
  [undefined, true, false, 'glass'],
  [undefined, true, true, 'soft'],
  ['paper', true, false, 'paper'],
  ['glass', false, true, 'glass'],
] as const) {
  Object.assign(R.S.settings, { style, glass });
  equal(`shows: ${style} ${glass} ${dark}`, R.styleNow(dark), want);
}

// the old switch with an automatic theme: Glass by day, Soft by night
delete R.S.settings.style;
R.S.settings.glass = true;
R.S.settings.dayTheme = '';
R.S.settings.nightTheme = 'dark';
const shown = (theme: string) => {
  R.S.theme = theme;
  R.applySettings();
  return [R.K.dataset.style, R.K.dataset.skin];
};
equal('day, night, day', ['', 'dark', ''].map(shown), [
  ['glass', 'glass'],
  ['soft', ''],
  ['glass', 'glass'],
]);
R.setStyle('flat');
equal(
  'picking a style also writes the old switch',
  [R.S.settings.style, R.S.settings.glass, R.K.dataset.style],
  ['flat', false, 'flat'],
);
R.setStyle('glass');
equal('Glass turns the old switch on', [R.S.settings.style, R.S.settings.glass], ['glass', true]);

// over a picture Glass shows as Soft
R.S.settings.background = 'picture';
R.setPicture({ blob: new Blob(['x']), dark: '#202020', light: '#909090' });
R.applySettings();
equal('over a picture', [R.K.dataset.style, R.K.dataset.skin], ['soft', '']);
R.S.settings.style = 'line';
R.applySettings();
equal('another style stays over a picture', R.K.dataset.style, 'line');
delete R.S.settings.background;

// the next start knows them before the data loads
Object.assign(R.S.settings, { style: 'comic', textSize: 'small', corners: 'sharp', spacing: 'airy' });
R.applySettings();
const d = R.K.dataset;
equal('on the page', [d.style, d.textSize, d.corners, d.spacing], ['comic', 'small', 'sharp', 'airy']);
equal('kept for the next start', JSON.parse(localStorage[STORAGE.look]), {
  style: 'comic',
  textSize: 'small',
  corners: 'sharp',
  spacing: 'airy',
});
for (const k of ['style', 'textSize', 'corners', 'spacing']) delete R.S.settings[k];
R.S.settings.glass = false;
R.applySettings();
equal('back to normal', [d.style, d.textSize, d.corners, d.spacing], ['soft', '', '', '']);
truthy('nothing is written into the settings', !FIELDS.some((k) => k in R.S.settings));
