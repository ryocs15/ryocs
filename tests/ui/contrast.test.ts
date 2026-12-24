// lang: en
// contrast: on
// Windows contrast themes remove shadows and replace colours: edges, selection and open tasks must stay readable
const { equal, truthy, q, wait } = RT;
truthy('contrast mode is on', matchMedia('(forced-colors: active)').matches);
const css = (s: string, k: string) => getComputedStyle(q(s)!).getPropertyValue(k);
const selected = '.seg [aria-pressed="true"]';
for (const [skin, accent] of [
  ['', ''],
  ['glass', ''],
  ['', '#e58f9a'],
]) {
  R.S.settings.glass = skin === 'glass';
  if (accent) R.S.settings.accent = accent;
  else delete R.S.settings.accent;
  R.applySettings();
  await wait(50);
  const n = ` (${skin || 'plain'} ${accent})`;
  for (const s of ['.card', 'nav', '.btn', '.rb', '.in', '.seg'])
    equal(s + ' has an edge' + n, css(s, 'border-top-style'), 'solid');
  for (const s of [selected, '.primary'])
    truthy(s + ': text differs from its background' + n, css(s, 'color') !== css(s, 'background-color'));
  truthy(
    'the selected tab differs from the others' + n,
    css(selected, 'background-color') !== css('.seg [aria-pressed="false"]', 'background-color'),
  );
  equal('no moving background' + n, css('#backdrop', 'display'), 'none');
}
// every style: solid edges, no tint and no solid shadow (Windows chooses the colours)
const first = document.querySelector('[data-card]') as HTMLElement;
R.S.settings.cardColors = { [first.dataset.card!]: '#c27b88' };
for (const style of Object.keys(R.STYLES)) {
  R.S.settings.style = style;
  R.applySettings();
  await wait(50);
  for (const s of ['.card', 'nav', '.btn', '.rb', '.in', '.seg'])
    equal(
      `${style}: ${s} has solid edges and no shadow`,
      [css(s, 'border-top-style'), css(s, 'border-left-style'), css(s, 'box-shadow')],
      ['solid', 'solid', 'none'],
    );
  const plain = [...document.querySelectorAll('[data-card]')].find((c) => c !== first)!;
  equal(
    style + ': a card colour is not shown',
    getComputedStyle(first).backgroundColor,
    getComputedStyle(plain).backgroundColor,
  );
}
delete R.S.settings.cardColors;
delete R.S.settings.style;
R.applySettings();
// a picture of the user's own gives way to the contrast theme
const jpeg = await new Promise<Blob>((r) => {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  c.toBlob((b) => r(b!), 'image/jpeg');
});
R.S.settings.background = 'picture';
R.setPicture({ blob: jpeg, dark: '#000000', light: '#ffffff' });
R.applySettings();
equal('the picture is loaded', R.K.dataset.background, 'picture');
const probe = document.createElement('i');
probe.style.backgroundColor = 'Canvas';
document.body.append(probe);
const canvas = getComputedStyle(probe).backgroundColor;
probe.remove();
equal('but not shown', css('#backdrop', 'display'), 'none');
for (const s of ['.card', 'nav'])
  equal(
    s + ' over a picture: no blur, solid',
    [css(s, 'backdrop-filter'), css(s, 'background-color')],
    ['none', canvas],
  );
delete R.S.settings.background;
R.setPicture(null);
R.applySettings();
equal(
  'an open task is not crossed out',
  css('#todos .row:not(.done) > span:nth-child(2)', 'text-decoration-line'),
  'none',
);
R.S.todos[0].done = true;
R.drawTasks();
equal('a finished task is', css('#todos .done > span:nth-child(2)', 'text-decoration-line'), 'line-through');
equal('today has an edge', css('.grid .today', 'outline-style'), 'solid');
// Edge paints its own box behind text unless forced-color-adjust is none: a Canvas-on-CanvasText toast was blank
R.toast('x');
for (const s of ['#toast', '.avatar']) {
  equal(s + ': keeps its own colours', css(s, 'forced-color-adjust'), 'none');
  truthy(s + ': text differs from its background', css(s, 'color') !== css(s, 'background-color'));
}
// unticked checkboxes and habit days are drawn by a shadow only: they get an edge, a ticked one still differs
R.S.habits = [{ name: 'h', days: {} }];
R.S.todos[0].subtasks = [
  { text: 'a', done: false },
  { text: 'b', done: true },
];
R.drawTasks();
equal('an unticked checkbox has an edge', css('.subRow:not(.finished) .subDot', 'border-top-style'), 'solid');
R.drawHabits();
truthy('the page shows a habit day', !!q('.habitDay'));
R.S.habits[0].days[R.dayStr(new Date())] = true;
R.drawHabits();
equal('a habit day has an edge', css('.habitDay', 'border-top-style'), 'solid');
truthy(
  'a ticked habit day differs from an unticked one',
  css('.habitDay.on', 'background-color') !== css('.habitDay:not(.on)', 'background-color'),
);
// selections: a mark besides colour
R.openSettings();
const cats = [...document.querySelectorAll('.settingsNav [data-b]')];
const pick = cats.find((b) => b.getAttribute('aria-selected') === 'true')!;
const other = cats.find((b) => b !== pick)!;
const bg = (e: Element) => getComputedStyle(e).backgroundColor;
equal('the selected settings category is marked like a tab', bg(pick), css(selected, 'background-color'));
truthy('the selected settings category differs from another', bg(pick) !== bg(other));
equal('settings: only one nav frame', css('.settingsNav', 'border-top-style'), 'none');
document.querySelectorAll('dialog[open]').forEach((d: any) => d.close());
q('#search').focus();
R.S.todos = [{ text: 'abcx' }, { text: 'abcy' }];
q('#search').value = 'abc';
q('#search').dispatchEvent(new Event('input', { bubbles: true }));
await wait(200);
const hits = [...document.querySelectorAll('#searchResults [role=option]')];
truthy('the search has results', hits.length > 1);
equal('the selected search result is marked like a tab', bg(hits[0]), css(selected, 'background-color'));
truthy('the selected search result differs from another', bg(hits[0]) !== bg(hits[1]));
// calendar: a selected day carries an outline; dots keep their colour
R.set({
  events: [{ id: 'z', summary: 'e', start: { date: R.dayStr(new Date()) }, end: { date: R.dayStr(new Date()) } }],
});
R.setSelectedDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() === 15 ? 16 : 15)); // not today: today has an outline already
R.drawGrid();
equal('the selected day has an outline', css('.grid .sel', 'outline-style'), 'solid');
equal('event dots keep their colours', css('.dayDots span', 'forced-color-adjust'), 'none');
