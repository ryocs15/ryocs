// lang: en
// time: 25000
const { equal, truthy } = RT;
const worst: Record<string, number> = {};
const low = (k: string, v: number) => (worst[k] = Math.min(worst[k] ?? 99, v));
const picks = [
  '#000000',
  '#ffffff',
  '#808080',
  '#d8fefb',
  '#030036',
  '#ffff00',
  '#ff0000',
  '#00ff00',
  '#0000ff',
  '#c27b88',
  '#90fd77',
  '#1b020a',
];
let bad = 0;
for (const color of picks)
  for (const dark of [false, true])
    for (const tint of [0, 33, 66, 100])
      for (const brightness of [0, 25, 50, 75, 100]) {
        const r = R.ownColors({ color, dark, tint, brightness }),
          [bg, hi, lo, tx, mu, , ac] = r;
        if (r.length !== 7 || !r.every((c: string) => /^#[0-9a-f]{6}$/.test(c))) bad++;
        low('text', R.contrastOf(tx, bg));
        low('muted', R.contrastOf(mu, bg));
        low('ring', R.contrastOf(R.mixHex(ac, tx, 0.5), bg));
        low(dark ? 'accent dark' : 'accent light', R.contrastOf(ac, bg));
        low('edge', Math.min(R.contrastOf(hi, bg), R.contrastOf(bg, lo)));
      }
equal('seven hex colours each', bad, 0);
for (const [k, min] of Object.entries({
  text: 7,
  muted: 4.5,
  ring: 3,
  'accent light': 1.8,
  'accent dark': 3,
  edge: 1.1,
}))
  truthy(`${k} at least ${min}, got ${worst[k].toFixed(2)}`, worst[k] >= min);
const grey = R.ownColors({ color: '#808080', dark: false, tint: 100, brightness: 50 })[0];
equal('a grey pick gives a grey theme', new Set([1, 3, 5].map((i) => grey.slice(i, i + 2))).size, 1);
