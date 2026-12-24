// lang: en
// A look as a file: holds the look and the own themes it uses, nothing else; a file from outside is checked before anything of it is kept
const { equal, truthy, q, wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
const s = R.S.settings;
s.animations = false;
const theme = (id: string, color = '#c27b88', name = 'Mine') => ({
  id,
  name,
  color,
  dark: true,
  tint: 40,
  brightness: 60,
});
const look = (more = {}) => ({
  name: 'Evening',
  style: 'glass',
  theme: 'midnight',
  accent: 'none',
  background: 'snow',
  clockStyle: 'wood',
  corners: 'normal',
  spacing: 'airy',
  cardColors: { hava: '#c27b88' },
  ...more,
});
s.ownThemes = [theme('own-a'), theme('own-b', '#335577', 'Other')];
R.applySettings();
const text = (l: any) => JSON.stringify(R.lookFile(l));
const back = (l: any) => R.readLookFile(text(l));
equal('written and read again', back(look()), { look: look(), themes: [] });
equal(
  'the marker, and the stored words',
  [R.lookFile(look()).ryocsLook, R.lookFile(look()).look.theme, R.lookFile(look()).look.background],
  [1, 'gece', 'kar'],
);
equal('a picture is not part of it', 'background' in R.lookFile(look({ background: 'picture' })).look, false);
equal('its own theme comes along, no other', back(look({ theme: 'own-b' })).themes, [
  theme('own-b', '#335577', 'Other'),
]);
equal(
  'both of the automatic switch',
  back(look({ theme: 'auto', dayTheme: 'own-a', nightTheme: 'own-b' })).themes.map((t: any) => t.id),
  ['own-a', 'own-b'],
);

// nothing private gets in
Object.assign(s, {
  name: 'PRIVATE',
  photo: 'data:PRIVATE',
  pin: { salt: 'PRIVATE', hash: 'PRIVATE' },
  cities: [{ name: 'PRIVATE' }],
  mailAccount: 'PRIVATE',
  layout: { left: ['PRIVATE'] },
  focusTask: 'PRIVATE',
  hiddenWords: 'PRIVATE',
});
R.S.todos.push({ text: 'PRIVATE' });
R.S.noteList.push({ name: 'PRIVATE', text: 'PRIVATE' });
equal('no private text', /PRIVATE/.test(text(R.currentLook('x'))), false);
equal('only three fields', Object.keys(R.lookFile(R.currentLook('x'))), ['ryocsLook', 'look', 'themes']);

// refused
const error = (t: string) => R.readLookFile(t).error;
truthy('no marker', error(JSON.stringify({ look: look() }))?.includes('not a RYOCS look'));
truthy('a newer version', error(JSON.stringify({ ...R.lookFile(look()), ryocsLook: 2 }))?.includes('newer RYOCS'));
truthy('too big', error(text(look()) + ' '.repeat(65536))?.includes('too large'));
truthy('broken JSON', error('{"ryocsLook":1,')?.includes('not valid JSON'));
for (const [what, v] of [
  ['a list', []],
  ['null', null],
  ['no look in it', { ryocsLook: 1 }],
  ['a look of nothing known', { ryocsLook: 1, look: { name: 'x', style: 'neon' } }],
  ['a marker of another kind', { ryocsLook: '1', look: look() }],
] as const)
  truthy(what, error(JSON.stringify(v))?.includes('not a RYOCS look'));
equal(
  'unknown values are left out',
  R.readLookFile(
    JSON.stringify({
      ryocsLook: 1,
      look: { name: 'x', style: 'flat', theme: 'neon', background: 'picture', accent: 'url(x)', more: 1 },
      themes: 'x',
    }),
  ),
  { look: { name: 'x', style: 'flat' }, themes: [] },
);
equal(
  'an own theme that is not in the file, or is a bad one, is left out',
  R.readLookFile(
    JSON.stringify({
      ryocsLook: 1,
      look: { name: 'x', style: 'flat', theme: 'own-a', nightTheme: 'own-z' },
      themes: [{ ...theme('own-a'), color: 'red' }, theme('own-c')],
    }),
  ),
  { look: { name: 'x', style: 'flat' }, themes: [] },
);

// opening
R.openSettings();
R.settingsTab('gorunum');
const open = async (t: string) => {
  await R.openLookFile(new File([t], 'x.json'));
  await wait(20);
};
const said = () => q('#toast')!.textContent!;
const shown = () =>
  JSON.stringify([R.K.dataset.style, R.K.dataset.palette, R.K.dataset.background, R.S.theme, s.style]);
const was = shown();
s.looks = [];
await open(text(look({ name: '<img src=x onerror=1>', theme: 'own-a' })));
equal('added, not applied', [s.looks.length, shown()], [1, was]);
truthy('the name is text', !q('#settings img[src=x]') && !q('#toast img') && said().includes('<img'));
equal('an identical own theme is used again', [s.ownThemes.length, s.looks[0].theme], [2, 'own-a']);
const other = JSON.parse(text(look({ theme: 'own-a' })));
other.themes[0].color = '#112233';
await open(JSON.stringify(other));
const added = s.ownThemes.at(-1);
equal(
  'a new one gets an id of its own',
  [s.ownThemes.length, added.color, added.id !== 'own-a', s.looks[1].theme === added.id],
  [3, '#112233', true, true],
);
equal('the old one is untouched', s.ownThemes[0], theme('own-a'));
truthy('it is a theme now', !!THEMES[added.id] && !!q(`#setThemeOwn [data-t="${added.id}"]`));
const count = () => [s.looks.length, s.ownThemes.length];
s.ownThemes = Array.from({ length: 10 }, (_, i) => theme('own-' + i, '#00000' + i));
await open(JSON.stringify(other));
equal('ten own themes: nothing is added', count(), [2, 10]);
truthy('and it says so', said().includes('10 themes'));
await open(text(look()));
equal('a look without one still fits', count(), [3, 10]);
s.ownThemes = [];
s.looks = Array.from({ length: 10 }, () => look());
await open(JSON.stringify(other));
equal('ten looks: nothing is added', count(), [10, 0]);
truthy('and it says so', said().includes('10 looks'));
await open('x');
truthy('a bad file says why', said().includes('not valid JSON'));

// the menu sends it to the host
let sent: any = null;
(window as any).fetch = async (p: any, o: any) => {
  if (p === '/api/looks/export') sent = [p, JSON.parse(o.body)];
  return { json: async () => ({ status: 'ok' }) };
};
(q('#setMyLooks [data-look-menu="0"]') as any).click();
([...document.querySelectorAll('#menu button')] as any[]).find((b) => b.textContent === 'Save as a file').click();
await wait(20);
equal('sent', [sent[0], sent[1].name, sent[1].data], ['/api/looks/export', 'Evening', R.lookFile(look())]);
truthy('a message', said().includes('Downloads'));
truthy('a button opens a file', !!q('#setMyLooks [data-look-open]') && (q('#lookFile') as any).type === 'file');
