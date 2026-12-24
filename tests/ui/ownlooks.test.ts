// lang: en
// My looks: save, apply, rename, update, delete; everything read from a file or from data.json is checked
const { equal, truthy, q, wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
const s = R.S.settings;
s.animations = false;
const KEYS = [
  'style',
  'glass',
  'dayTheme',
  'nightTheme',
  'accent',
  'background',
  'clockStyle',
  'corners',
  'spacing',
  'cardColors',
  'textSize',
  'looks',
];
const reset = () => {
  for (const k of KEYS) delete s[k];
  R.S.theme = '';
  R.applySettings();
};
const sorted = (o: any) => Object.fromEntries(Object.entries(o).sort());
const undo = () => q('#toast button')!.click();
const said = () => q('#toast')!.textContent;
const save = async (name: string) => {
  R.set({ askForm: async () => [name] });
  q('#setMyLooks [data-look-new]')!.click();
  await wait(20);
};
const tiles = () => [...document.querySelectorAll('#setMyLooks .ownTile .themeCard')].map((b: any) => b.textContent);
const menu = async (i: number, item: string) => {
  const b = q(`#setMyLooks [data-look-menu="${i}"]`)!;
  b.focus();
  b.click();
  const m = [...document.querySelectorAll('#menu button')].find((x: any) => x.textContent === item) as any;
  truthy('menu: ' + item, !!m);
  m?.click();
  await wait(20);
};
reset();
R.openSettings();
R.settingsTab('gorunum');

// a look writes every value, defaults too
await save('Plain');
const plain = {
  name: 'Plain',
  style: 'soft',
  theme: '',
  accent: 'none',
  background: 'light',
  clockStyle: 'plain',
  corners: 'normal',
  spacing: 'normal',
  cardColors: {},
};
equal('all defaults are written', s.looks, [plain]);
equal('its tile is marked', q('#setMyLooks [aria-pressed="true"]')?.textContent, 'Plain');
const all = {
  style: 'comic',
  accent: '#123456',
  background: 'snow',
  clockStyle: 'wood',
  corners: 'round',
  spacing: 'airy',
  cardColors: { hava: '#c27b88' },
  textSize: 'large',
};
Object.assign(s, all);
R.S.theme = 'plum';
R.applySettings();
equal('no longer marked', q('#setMyLooks [aria-pressed="true"]'), null);
await save('Full');
equal('text size is never in a look', 'textSize' in s.looks[1], false);
equal('the rest is', sorted({ textSize: 'large', ...s.looks[1] }), sorted({ name: 'Full', theme: 'plum', ...all }));
(q('#setMyLooks .ownTile .themeCard') as any).click();
equal(
  'applying it brings all defaults back',
  [
    R.K.dataset.style,
    R.S.theme,
    'accent' in s,
    R.K.dataset.background,
    s.clockStyle ?? 'plain',
    'corners' in s,
    'spacing' in s,
    'cardColors' in s,
    s.textSize,
  ],
  ['soft', '', false, 'light', 'plain', false, false, false, 'large'],
);
undo();
equal('Undo', [s.style, R.S.theme, s.accent, s.cardColors], ['comic', 'plum', '#123456', { hava: '#c27b88' }]);
s.looks[1].cardColors.hava = '#000000';
equal('a saved look and the settings share nothing', s.cardColors.hava, '#c27b88');

// what is on the screen is saved
reset();
s.glass = true;
R.applySettings();
equal('the old glass switch in a light theme', R.currentLook('x').style, 'glass');
R.S.theme = 'dark';
equal('and in a dark one', R.currentLook('x').style, 'soft');
R.S.theme = 'auto';
s.nightTheme = 'plum';
R.applySettings();
const auto = R.currentLook('x');
equal('the automatic switch and both themes', [auto.theme, auto.dayTheme, auto.nightTheme], ['auto', '', 'plum']);
reset();
R.applyLook(auto);
equal('and back', [R.S.theme, s.dayTheme, s.nightTheme], ['auto', '', 'plum']);
truthy('no message about switching it off', !said()!.includes('automatic'));

// names and the limit
reset();
s.looks = [];
await save('   ');
await save('x'.repeat(60));
await save('y'.repeat(39) + '😀');
await save('<img src=x onerror=1>');
equal(
  'names',
  s.looks.map((l: any) => l.name),
  ['My look', 'x'.repeat(40), 'y'.repeat(39), '<img src=x onerror=1>'],
);
equal('markup is text', [q('#setMyLooks img'), tiles()[3]], [null, '<img src=x onerror=1>']);
R.set({ askForm: async () => null });
q('#setMyLooks [data-look-new]')!.click();
await wait(20);
equal('cancelled: nothing saved', s.looks.length, 4);
s.looks = Array.from({ length: 10 }, (_, i) => ({ ...plain, name: 'L' + i }));
R.drawLooks();
await save('eleventh');
equal('ten at most', s.looks.length, 10);
truthy('and says why', said()!.includes('10 looks are saved already'));

// the menu of a look
R.set({ askForm: async (_: string, f: any) => [f[0].v + '!'] });
await menu(2, 'Rename');
equal('Rename', [s.looks[2].name, tiles()[2]], ['L2!', 'L2!']);
equal('the focus is back on its button', (document.activeElement as any).dataset.lookMenu, '2');
s.style = 'paper';
R.applySettings();
await menu(2, 'Update to the current look');
equal('Update keeps the name', [s.looks[2].name, s.looks[2].style], ['L2!', 'paper']);
await menu(2, 'Delete');
equal('Delete', [s.looks.length, s.looks[2].name], [9, 'L3']);
truthy(
  'the focus is still in the window',
  q('#settings').contains(document.activeElement) && document.activeElement !== q('#settings'),
);
undo();
equal('Undo: back in its place', s.looks[2].name, 'L2!');
await menu(9, 'Delete');
const again = q('#toast button') as HTMLElement;
s.looks.push({ ...plain, name: 'new' });
again.click();
equal('Undo never makes eleven', s.looks.length, 10);

// a deleted own theme
R.applyLook({ name: 'x', theme: 'own-gone' });
equal('an own theme that is gone shows Light', R.K.dataset.palette, '');
R.drawLooks();
truthy('and its tile can be drawn', !!document.querySelectorAll('#setMyLooks .themeCard').length);

// loading: bad values go one by one
const load = (l: any) => R.normal({ version: 1, todos: [], settings: { looks: l } }).settings.looks;
equal('not a list', load('x'), []);
equal('bad entries go', load([null, 5, 'x', [], {}, { name: 'only a name' }, { name: 'ok', style: 'flat' }]), [
  { name: 'ok', style: 'flat' },
]);
equal(
  'bad values go one by one',
  load([
    {
      name: 5,
      style: 'neon',
      theme: '"><b>',
      dayTheme: 'auto',
      nightTheme: 'plum',
      accent: 'red',
      background: 'url(x)',
      clockStyle: '<i>',
      corners: 'none',
      spacing: 'airy',
      cardColors: { hava: '#c27b88', 'a"b': '#c27b88', saat: 'red' },
      extra: 1,
    },
  ]),
  [{ name: 'My look', nightTheme: 'plum', spacing: 'airy', cardColors: { hava: '#c27b88' } }],
);
equal('eleven become ten', load(Array.from({ length: 11 }, () => plain)).length, 10);
truthy('none stays none', !('looks' in R.normal({ version: 1, todos: [], settings: {} }).settings));
const full = {
  version: 1,
  todos: [],
  settings: { looks: [{ ...plain, theme: 'midnight', background: 'snow', clockStyle: 'wood' }, auto] },
};
const stored = R.toStored(full) as any;
equal(
  'the stored words',
  [
    stored.ayar.looks[0].theme,
    stored.ayar.looks[0].background,
    stored.ayar.looks[0].clockStyle,
    stored.ayar.looks[1].nightTheme,
  ],
  ['gece', 'kar', 'ahsap', 'erik'],
);
equal(
  'saved and loaded again',
  R.normal(R.fromStored(JSON.parse(JSON.stringify(stored)))).settings.looks,
  full.settings.looks,
);
