// lang: en
// Ready-made looks: one click sets style, theme, background and clock face; Undo brings back what it changed, nothing else
const { equal, truthy, q, wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
const s = R.S.settings;
s.animations = false;
const TABLE: Record<string, string[]> = {
  RYOCS: ['soft', '', 'light', 'plain'],
  'Clean desk': ['flat', 'sage', 'none', 'station'],
  Blueprint: ['line', 'ice', 'geometry', 'ticks'],
  'Night city': ['glass', 'midnight', 'bokeh', 'night'],
  'Northern lights': ['glass', 'dark', 'aurora', 'minimal'],
  Newspaper: ['paper', 'sand', 'none', 'roman'],
  Console: ['terminal', 'forest', 'none', 'digital'],
  'Comic book': ['comic', 'peach', 'bubbles', 'numbers'],
  Cabin: ['soft', 'coffee', 'fireflies', 'wood'],
};
const now = () => [R.K.dataset.style, R.S.theme ?? '', R.K.dataset.background, s.clockStyle ?? 'plain'];
const undo = () => q('#toast button')!.click();
const said = () => q('#toast span')!.textContent;
const pressed = () => [...document.querySelectorAll('#setLooks [aria-pressed="true"]')].map((b: any) => b.textContent);
R.openSettings();
R.settingsTab('gorunum');
equal(
  'nine looks',
  [...document.querySelectorAll('#setLooks button')].map((b: any) => b.textContent),
  Object.keys(TABLE),
);
for (const [name, want] of Object.entries(TABLE)) {
  const b = ([...document.querySelectorAll('#setLooks button')] as any[]).find((b) => b.textContent === name);
  b.focus(); // as a real click does
  b.click();
  equal(name + ': values', now(), want);
  equal(name + ': marked', pressed(), [name]);
  equal(name + ': the focus stays on its tile', (document.activeElement as any).textContent, name);
  truthy(name + ': no message about the picture', said()!.includes(name));
}
s.clockStyle = 'plain';
R.applySettings();
equal('another clock face ends it', pressed(), []);
equal('the clock is drawn anew by a look', (R.applyLook(R.READY_LOOKS[6]), (q('.dial') as any).dataset.m), 'digital');

// only what the look holds is touched, and Undo restores exactly that
const mine = {
  style: 'line',
  accent: '#123456',
  background: 'snow',
  clockStyle: 'wood',
  corners: 'round',
  spacing: 'airy',
  textSize: 'large',
  cardColors: { hava: '#c27b88' },
  dayTheme: 'ice',
  nightTheme: 'plum',
  noteSize: 'small',
};
for (const k of ['glass', ...Object.keys(mine)]) delete s[k];
Object.assign(s, JSON.parse(JSON.stringify(mine)));
R.S.theme = 'auto';
R.applySettings();
const copy = (more = {}) =>
  Object.fromEntries(Object.entries(JSON.parse(JSON.stringify({ theme: R.S.theme, ...s, ...more }))).sort());
const before = copy();
R.applyLook(R.READY_LOOKS.find((l: any) => l.name === 'Newspaper'));
const after = copy();
equal(
  'changed',
  [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]))
    .sort(),
  ['accent', 'background', 'clockStyle', 'corners', 'glass', 'style', 'theme'],
);
truthy(
  'the message names the look and the automatic switch',
  said()!.includes('Newspaper') && said()!.includes('automatic switch'),
);
s.noteSize = 'large';
undo();
equal(
  'Undo restores all of it, a later change stays',
  copy(),
  Object.fromEntries(Object.entries({ ...before, noteSize: 'large' }).sort()),
);
equal('and shows it', [R.K.dataset.style, R.K.dataset.corners], ['line', 'round']);
R.applyLook(R.READY_LOOKS.find((l: any) => l.name === 'Newspaper'));
s.accent = '#abcdef';
undo();
equal('Undo leaves a value changed since', s.accent, '#abcdef');
truthy('cards use the new space at once', Math.abs(R.gapNow() - 14 * 1.25) < 0.1);

// the theme editor's preview ends
R.editTheme();
truthy('preview is on', !!THEMES.ownPreview);
R.applyLook(R.READY_LOOKS[1]);
equal(
  'a look ends the preview',
  [!!THEMES.ownPreview, q('#themeEditor')!.hidden, R.K.dataset.palette],
  [false, true, 'sage'],
);
q('#settings').close();

// search
const run = (text: string) => {
  const k = R.commands().find((c: any) => c[0].includes(text));
  truthy('a command for ' + text, !!k);
  k?.[2]();
};
run('Blueprint');
equal('search applies a look', now(), TABLE.Blueprint);
run('Terminal');
equal('and a style alone', now(), ['terminal', 'ice', 'geometry', 'ticks']);
await wait(20);
