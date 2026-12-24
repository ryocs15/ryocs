// lang: en
// Surfaces of the styles, coloured cards and cards over a picture: text always reaches its contrast limit
const { equal, truthy } = RT;
const at = (surface: string, r: string[]) => [R.contrastOf(r[3], surface), R.contrastOf(r[4], surface)];
const themes: [string, string[]][] = Object.entries(THEMES).map(([k, t]) => [k || 'light', t.r]);
for (const color of ['#c27b88', '#2f6fb3', '#ffe000', '#808080', '#0b3d0b'])
  for (const dark of [false, true])
    for (const tint of [0, 25, 50, 75, 100])
      for (const brightness of [0, 33, 66, 100])
        themes.push([`own ${color} ${dark} ${tint} ${brightness}`, R.ownColors({ color, dark, tint, brightness })]);
truthy('enough themes', themes.length >= 216);

const low: string[] = [];
for (const [name, r] of themes) {
  const [tx, mu] = at(r[0], r);
  if (tx < 7 || mu < 4.5) low.push(name + ': the background itself');
  for (const to of [r[1], r[5]]) {
    const [t, m] = at(R.surfaceOf(r, to, 1), r);
    if (t < 7 || m < 4.5) low.push(`${name}: ${to} ${t.toFixed(2)} ${m.toFixed(2)}`);
  }
}
equal('surfaces hold 7 and 4.5', low, []);
const dark = THEMES.dark.r;
truthy('Dark: its lighter colour is too light for grey text', R.surfaceOf(dark, dark[1], 1) !== dark[1]);
truthy('Dark: still lighter than the background', R.surfaceOf(dark, dark[1], 1) !== dark[0]);
equal('as much as allowed, not more', R.surfaceOf(THEMES[''].r, '#ffffff', 0.5), R.mixHex('#e9eaec', '#ffffff', 0.5));
equal(
  'no share fits: the background',
  R.surfaceOf(['#777777', '', '', '#888888', '#888888', '', ''], '#ffffff', 1),
  '#777777',
);

const weak: string[] = [],
  same: string[] = [];
for (const [name, r] of themes)
  for (const color of ['#ff0000', '#ffff00', '#0000ff', '#ffffff', '#000000', '#8fb996']) {
    const c = R.tintedCard(r, r[0], color);
    if (R.contrastOf(c.text, c.card) < 7 || R.contrastOf(c.muted, c.card) < 4.5) weak.push(name + ' ' + color);
    if (color === '#ff0000' && c.card === r[0]) same.push(name);
  }
equal('coloured cards hold 7 and 4.5', weak, []);
equal('red shows on every theme', same, []);
const easy = R.tintedCard(THEMES[''].r, '#e9eaec', '#8fb996', [4.5, 4.5]);
truthy(
  'lower limits for a picture',
  R.contrastOf(easy.text, easy.card) >= 4.5 && R.contrastOf(easy.muted, easy.card) >= 4.5,
);

// cards over a picture without limits: the results of the released version
const OLD: [string, string, string, number, string][] = [
  ['', '#000000', '#ffffff', 90, '#585b62'],
  ['', '#202020', '#909090', 89, '#585b62'],
  ['', '#707070', '#808080', 81, '#585b62'],
  ['', '#e0e0e0', '#ffffff', 60, '#585b62'],
  ['dark', '#000000', '#ffffff', 86, '#b7bbc2'],
  ['dark', '#202020', '#909090', 70, '#b7bbc2'],
  ['dark', '#707070', '#808080', 64, '#b7bbc2'],
  ['dark', '#e0e0e0', '#ffffff', 86, '#b7bbc2'],
  ['sand', '#000000', '#ffffff', 88, '#5d5549'],
  ['sand', '#202020', '#909090', 86, '#5d5549'],
  ['sand', '#707070', '#808080', 77, '#5d5549'],
  ['sand', '#e0e0e0', '#ffffff', 60, '#5d5549'],
  ['contrast', '#000000', '#ffffff', 61, '#272a30'],
  ['contrast', '#202020', '#909090', 60, '#272a30'],
  ['contrast', '#707070', '#808080', 60, '#272a30'],
  ['contrast', '#e0e0e0', '#ffffff', 60, '#272a30'],
  ['midnight', '#000000', '#ffffff', 83, '#b9c1d1'],
  ['midnight', '#202020', '#909090', 64, '#b9c1d1'],
  ['midnight', '#707070', '#808080', 60, '#b9c1d1'],
  ['midnight', '#e0e0e0', '#ffffff', 83, '#b9c1d1'],
];
for (const [t, d, l, solid, muted] of OLD)
  equal(`picture ${t || 'light'} ${d} ${l}`, R.pictureSurface(THEMES[t].r, d, l), { solid, muted });
const strict = R.pictureSurface(THEMES[''].r, '#202020', '#909090', [7, 4.5]);
truthy('higher limits: more solid', strict.solid > R.pictureSurface(THEMES[''].r, '#202020', '#909090').solid);
