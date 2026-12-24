// lang: en
// Glass is a style now: see-through in dark themes too, and readable there
const { equal, truthy, q, wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
R.S.settings.animations = false;
delete R.S.settings.glass;
delete R.S.settings.background;
R.S.settings.style = 'glass';
const css = (s: string, k: string) => getComputedStyle(q(s)!).getPropertyValue(k);
const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
const over = (...colors: string[]) => {
  for (const x of colors) {
    c.fillStyle = x;
    c.fillRect(0, 0, 1, 1);
  }
  return (
    '#' +
    [...c.getImageData(0, 0, 1, 1).data]
      .slice(0, 3)
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
};
const alpha = (s: string) => {
  c.clearRect(0, 0, 1, 1);
  c.fillStyle = css(s, 'background-color');
  c.fillRect(0, 0, 1, 1);
  return c.getImageData(0, 0, 1, 1).data[3] / 255;
};
R.showMenu(20, 90, [['One', () => 0]]);
const low: string[] = [],
  solid: string[] = [];
for (const [theme, t] of Object.entries(THEMES).filter(([, t]) => t.k)) {
  R.S.theme = theme;
  R.applySettings();
  equal(theme + ': glass shows', [R.K.dataset.style, R.K.dataset.skin], ['glass', 'glass']);
  if (!(alpha('.card') < 1)) solid.push(theme);
  const card = css('.card', 'background-color');
  equal(theme + ': no picture under the text', css('.card', 'background-image'), 'none');
  for (const under of [t.r[2], R.mixHex(t.r[0], t.r[6], 0.6)])
    // what lies on a card: its text, a button and a field
    for (const inner of ['.card', '.card .btn', '.card .in', '.card .seg'])
      for (const [k, need] of [
        ['--tx', 7],
        ['--mu', 4.5],
      ] as const) {
        const bg =
          inner === '.card' ? over('#000', under, card) : over('#000', under, card, css(inner, 'background-color'));
        const n = R.contrastOf(over(css('.card', k)), bg);
        if (n < need) low.push(`${theme} ${inner} ${k} on ${under}: ${n.toFixed(2)}`);
      }
  for (const s of ['#settings', '#menu']) if (alpha(s) < 0.9) low.push(theme + ' ' + s + ' too see-through');
}
equal('readable in every dark theme', low, []);
equal('see-through in every dark theme', solid, []);
equal('blurred', css('.card', 'backdrop-filter'), 'none'); // Light is soft already
R.S.settings.background = 'bubbles';
R.applySettings();
truthy('blurred over a pattern', css('.card', 'backdrop-filter').startsWith('blur'));
truthy('the texts of a tile are readable: grey is a colour of its own', !!css('.card', '--mu'));

// light themes: nothing of the dark look is left
R.S.theme = '';
R.applySettings();
equal(
  'light: no dark surface values',
  ['--glassSolid', '--glassMuted'].map((k) => R.K.style.getPropertyValue(k)),
  ['', ''],
);
truthy('light: the white glass', css('.card', 'background-image').includes('radial-gradient'));

// over a picture
R.S.settings.background = 'picture';
R.setPicture({ blob: new Blob(['x']), dark: '#202020', light: '#909090' });
R.setStyle('flat');
R.setStyle('glass');
await wait(50);
equal('over a picture it shows as Soft', R.K.dataset.style, 'soft');
equal(
  'and says why',
  q('#toast').querySelector('span')?.textContent ?? q('#toast').textContent,
  'The glass look shows without a picture',
);
R.setPicture(null);

// the old switch and its commands are gone; every style can be found
equal('no switch', q('#setGlass'), null);
const names = R.commands().map((k: any) => k[0]);
equal(
  'no old commands',
  names.filter((n: string) => /glass look/i.test(n)),
  [],
);
truthy(
  'every style is a command',
  Object.values(R.STYLES).every((s: any) => names.includes('Style: ' + s)),
);
R.S.settings.background = 'none';
R.commands().find((k: any) => k[0] === 'Style: Terminal')[2]();
equal('a command picks the style', [R.S.settings.style, R.K.dataset.style], ['terminal', 'terminal']);
