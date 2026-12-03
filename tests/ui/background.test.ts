// lang: tr
// Random background: a real pattern, kept while settings change, a new one each time the window hides, never the same twice
const { equal, truthy, q } = RT;
equal('option in the list', q('#setBackground option[value=random]')?.textContent, 'Rastgele');
R.S.settings.background = 'random';
R.applySettings();
const a = R.K.dataset.background;
truthy('a real pattern', R.BACKGROUNDS.includes(a));
R.applySettings();
equal('other settings change: same pattern', R.K.dataset.background, a);
let previous = a,
  repeats = 0;
const seen = new Set([a]);
for (let i = 0; i < 20; i++) {
  i % 2 ? R.windowClosed() : R.hiddenChanged(true);
  const y = R.K.dataset.background;
  if (y === previous) repeats++;
  previous = y;
  seen.add(y);
  R.hiddenChanged(false);
}
equal('each hide picks another, never the previous one', repeats, 0);
truthy('several patterns come up', seen.size >= 5);
let last = '';
try {
  last = localStorage.arkaSon;
} catch {}
equal(
  'the last one is remembered for the next start, in the saved words',
  [R.VALUES.background[last], last in R.VALUES.background],
  [R.K.dataset.background, true],
);
equal('the setting stays random', R.S.settings.background, 'random');
R.S.settings.background = 'snow';
R.applySettings();
R.hiddenChanged(true);
R.hiddenChanged(false);
equal('a chosen pattern does not change', R.K.dataset.background, 'snow');
delete R.S.settings.background;
R.applySettings();
