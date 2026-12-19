const { equal, truthy } = RT;
const css = (n: string) => getComputedStyle(R.K).getPropertyValue(n).trim();
const own = { id: 'own-a1', name: '<b>Sun</b>', color: '#c27b88', dark: true, tint: 40, brightness: 60 };
const ready = JSON.stringify(THEMES);
R.S.settings.ownThemes = [own];
R.S.theme = 'own-a1';
R.applySettings();
const r = R.ownColors(own);
equal(
  'the page uses its colours',
  [css('--bg'), css('--tx'), css('--accent'), R.K.dataset.theme],
  [r[0], r[3], r[6], 'dark'],
);
equal('kept for the next start', JSON.parse(localStorage.ownTheme), { id: 'own-a1', k: 1, r });
equal('the name is escaped', THEMES['own-a1'].name, R.esc(own.name));
// the preview wins, is not remembered, and leaves nothing behind
R.setPreview({ ...own, id: 'own-x', color: '#2f6fb3', dark: false });
R.applySettings();
equal('preview shown', [R.K.dataset.palette, R.K.dataset.theme], ['ownPreview', '']);
equal('preview not remembered', localStorage.palet, 'own-a1');
R.setPreview(null);
R.applySettings();
equal('back to the chosen one', [R.K.dataset.palette, 'ownPreview' in THEMES], ['own-a1', false]);
// glass on a light own theme: the glass rules still win over the theme's
R.S.settings.ownThemes = [{ ...own, dark: false }];
R.S.settings.glass = true;
R.applySettings();
truthy('glass works', css('--glassBase') === THEMES['own-a1'].r[0] && css('--bg').includes('color-mix'));
R.S.settings.glass = false;
// automatic switch
R.S.theme = 'sun';
R.S.settings.dayTheme = R.S.settings.nightTheme = 'own-a1';
equal('day / night theme', R.targetTheme(), 'own-a1');
// an id that is not in the list
R.S.settings.ownThemes = [];
R.applySettings();
truthy('unknown: Light or Dark', ['', 'dark'].includes(R.K.dataset.palette));
R.S.theme = 'own-a1';
R.applySettings();
equal('unknown chosen theme: Light', [R.K.dataset.palette, 'ownTheme' in localStorage], ['', false]);
equal('the ready themes are untouched', JSON.stringify(THEMES), ready);
