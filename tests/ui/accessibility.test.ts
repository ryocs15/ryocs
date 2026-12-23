// lang: en
// time: 25000
// Accessibility: contrast in all 16 themes, and every button / field has a name a screen reader can read
const { equal, q, wait } = RT;
const lum = (h: any) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a: any, b: any) => {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const hex = (h: any) => (h.length === 4 ? '#' + [1, 2, 3].map((i) => h[i] + h[i]).join('') : h);
const mix = (a: any, b: any) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const low = [];
for (const [v, t] of Object.entries<any>(THEMES)) {
  const [bg, , , tx, mu, , green] = t.r.map(hex),
    glass = t.glass || (v === '' ? '#e9ecf1' : null),
    name = v || 'light';
  if (contrast(tx, bg) < 7) low.push(`${name}: text ${contrast(tx, bg).toFixed(2)}`);
  for (const [n, b] of [
    ['background', bg],
    ['glass', glass],
  ])
    if ((b && !t.k && contrast(mu, b) < 4.5) || (n === 'background' && contrast(mu, b) < 4.5))
      low.push(`${name}: muted on ${n} ${contrast(mu, b).toFixed(2)}`);
  if (contrast(mix(green, tx), bg) < 3) low.push(`${name}: focus ring ${contrast(mix(green, tx), bg).toFixed(2)}`);
}
equal('contrast in every theme', low, []);

// accessible names: visible buttons and fields in the main page, every card's settings and every settings category
const unnamed = new Set();
const scan = (label: any) => {
  for (const e of document.querySelectorAll(
    'button,input:not([type=hidden]),select,textarea,[role=button],[role=switch]',
  )) {
    if (!e.offsetParent && e.type !== 'file') continue;
    if (e.type === 'file') continue;
    const lbl = e.id && document.querySelector(`label[for="${e.id}"]`);
    const n = (
      e.getAttribute('aria-label') ||
      (e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby'))?.textContent) ||
      e.title ||
      e.textContent ||
      e.placeholder ||
      e.closest('label')?.textContent ||
      lbl?.textContent ||
      (e.value && e.type === 'submit') ||
      ''
    )
      .toString()
      .trim();
    if (!n) unnamed.add(label + ': ' + e.outerHTML.slice(0, 90));
  }
};
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
R.S.todos.push(
  { text: 'Today', done: false, plan: { start: R.dayStr(new Date()) + 'T23:00', minutes: 30 } },
  { text: 'Old', done: false, plan: { start: '2026-01-02T10:00', minutes: 30 } },
);
for (const k of ['kur', 'sistem', 'pano', 'mail', 'plan']) R.setCardOpen(k, true);
await wait(300);
scan('main');
for (const k of Object.keys(R.CARD_NAMES)) {
  R.cardSettings(k);
  await wait(60);
  scan('card settings ' + k);
  q('dialog[open] [data-close]')?.click();
  await wait(250);
}
R.openSettings();
await wait(300);
for (const b of document.querySelectorAll('.settingsNav [data-b]')) {
  b.click();
  await wait(60);
  scan('settings ' + b.dataset.b);
}
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
equal('every control has a name', [...unnamed], []);
