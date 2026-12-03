// dil: tr
// Random background: a real pattern, kept while settings change, a new one each time the window hides, never the same twice
const { esit, dogru, q } = RT;
esit('option in the list', q('#setBackground option[value=random]')?.textContent, 'Rastgele');
R.S.settings.background = 'random';
R.applySettings();
const a = R.K.dataset.background;
dogru('a real pattern', R.BACKGROUNDS.includes(a));
R.applySettings();
esit('other settings change: same pattern', R.K.dataset.background, a);
let onceki = a,
  tekrar = 0;
const gorulen = new Set([a]);
for (let i = 0; i < 20; i++) {
  i % 2 ? R.windowClosed() : R.hiddenChanged(true);
  const y = R.K.dataset.background;
  if (y === onceki) tekrar++;
  onceki = y;
  gorulen.add(y);
  R.hiddenChanged(false);
}
esit('each hide picks another, never the previous one', tekrar, 0);
dogru('several patterns come up', gorulen.size >= 5);
let son = '';
try {
  son = localStorage.arkaSon;
} catch {}
esit(
  'the last one is remembered for the next start, in the saved words',
  [R.VALUES.background[son], son in R.VALUES.background],
  [R.K.dataset.background, true],
);
esit('the setting stays random', R.S.settings.background, 'random');
R.S.settings.background = 'snow';
R.applySettings();
R.hiddenChanged(true);
R.hiddenChanged(false);
esit('a chosen pattern does not change', R.K.dataset.background, 'snow');
delete R.S.settings.background;
R.applySettings();
