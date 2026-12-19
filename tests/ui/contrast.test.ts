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
equal(
  'an open task is not crossed out',
  css('#todos .row:not(.done) > span:nth-child(2)', 'text-decoration-line'),
  'none',
);
R.S.todos[0].done = true;
R.drawTasks();
equal('a finished task is', css('#todos .done > span:nth-child(2)', 'text-decoration-line'), 'line-through');
equal('today has an edge', css('.grid .today', 'outline-style'), 'solid');
