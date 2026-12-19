// lang: en
// What the moving background costs: no blur where it is not seen, a limited frame rate, still on battery
const { equal, truthy, q } = RT;
const blur = (s: string) => getComputedStyle(q(s)!).backdropFilter;
R.S.settings.glass = true;
for (const b of ['light', 'aurora']) {
  R.S.settings.background = b;
  R.applySettings();
  equal(b + ': soft already, no blur', ['.frame', '.card', 'nav'].map(blur), ['none', 'none', 'none']);
}
R.S.settings.background = 'stars';
R.applySettings();
for (const s of ['.frame', '.card', 'nav']) truthy('stars: ' + s + ' still blurs', blur(s).includes('blur'));
