// lang: en
// Own themes: the saved list is checked when it is loaded
const { equal, truthy } = RT;
const load = (l: any) => R.normal({ version: 1, todos: [], settings: { ownThemes: l } }).settings.ownThemes;
const ok = { id: 'own-a1', name: 'Sunset', color: '#c27b88', dark: true, tint: 40, brightness: 60 };
equal('a good entry stays as it is', load([ok]), [ok]);
equal('a field of a newer version stays', load([{ ...ok, extra: 1 }]), [{ ...ok, extra: 1 }]);
for (const b of [
  null,
  5,
  'x',
  { ...ok, id: 'sand' },
  { ...ok, id: 'own-A' },
  { ...ok, id: 'own-a]{}' },
  { ...ok, id: 'own-a\n' },
  { ...ok, color: 'red' },
  { ...ok, color: '#fff;x' },
])
  equal('dropped: ' + JSON.stringify(b), load([b]), []);
equal('a repeated id: the first stays', load([ok, { ...ok, name: 'Two' }]), [ok]);
equal(
  'bad values get the defaults',
  load([{ id: 'own-b', color: '#112233', name: 7, dark: 'yes', tint: 140, brightness: '<b>' }]),
  [{ id: 'own-b', color: '#112233', name: 'My theme', dark: false, tint: 33, brightness: 50 }],
);
equal('a long name is cut', load([{ ...ok, name: 'x'.repeat(60) }])[0].name.length, 40);
// half an emoji: the host refuses to save text that is not well formed
for (const [n, name, want] of [
  ['cut between characters', 'x'.repeat(39) + '😀😀', 'x'.repeat(39)],
  ['an emoji that fits stays', 'x'.repeat(38) + '😀😀', 'x'.repeat(38) + '😀'],
  ['a half from a foreign file', 'a\ud83db\ude00c', 'a\ufffdb\ufffdc'],
])
  equal(n, load([{ ...ok, name }])[0].name, want);
equal('at most 10', load(Array.from({ length: 12 }, (_, i) => ({ ...ok, id: 'own-' + i }))).length, 10);
equal('not a list', load('x'), []);
truthy('absent stays absent', !('ownThemes' in R.normal({ version: 1, todos: [], settings: {} }).settings));
const saved = R.toStored(
  R.normal({ version: 1, todos: [], theme: 'own-a1', settings: { ownThemes: [ok], nightTheme: 'own-a1' } }),
);
equal('saved and loaded again', R.normal(R.fromStored(saved)).settings.ownThemes, [ok]);
equal('the choices too', [saved.tema, saved.ayar.temaGece], ['own-a1', 'own-a1']);
