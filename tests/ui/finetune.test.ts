// lang: en
// time: 40000
// window: 1456,819|1076,772
// Settings > Appearance > Fine-tuning, and a colour for a single card
const { equal, truthy, q, wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
R.S.settings.animations = false;
R.S.settings.background = 'none';
R.applySettings();
await wait(300);
const css = (e: any, k: string) => getComputedStyle(e).getPropertyValue(k);
const near = (a: number, b: number) => Math.abs(a - b) < 0.02;
const pick = (id: string, v: string) => q(`${id} [data-v="${v}"]`).click();
const pressed = (id: string) => q(`${id} [aria-pressed="true"]`)?.dataset.v;
R.openSettings();
equal('all start at Normal', ['#setTextSize', '#setCorners', '#setSpacing'].map(pressed), ['', '', '']);

// text size
const texts = [...document.querySelectorAll('main *, nav *')].filter(
  (e: any) => !e.closest('.dial, .appBtn i') && [...e.childNodes].some((n: any) => n.nodeType === 3 && n.data.trim()),
) as any[];
const sizes = () => texts.map((e) => parseFloat(css(e, 'font-size')));
const normal = sizes();
pick('#setTextSize', 'small');
const small = sizes();
equal('Small: saved', [R.S.settings.textSize, pressed('#setTextSize')], ['small', 'small']);
const at = (px: number, l: number[]) => l[normal.findIndex((x) => near(x, px))];
truthy('Small: 13 px is 11.96', near(at(13, small), 11.96));
equal(
  'Small: nothing goes below 10 px, smaller text stays',
  [
    ...new Set(
      texts.flatMap((e, i) =>
        small[i] < Math.min(10, normal[i]) - 0.02
          ? [`${e.className || e.tagName}#${e.id} ${normal[i]} -> ${small[i]}`]
          : [],
      ),
    ),
  ],
  [],
);
pick('#setTextSize', 'large');
const large = sizes();
truthy('Large: 13 px is 14.95', near(at(13, large), 14.95));
equal(
  'Large: all text grows',
  [
    ...new Set(
      texts.flatMap((e, i) =>
        large[i] > normal[i] * 1.05 ? [] : [`${e.parentElement.outerHTML.slice(0, 90)} ${normal[i]} -> ${large[i]}`],
      ),
    ),
  ],
  [],
);
{
  const n = q('.settingsNav');
  const wide: string[] = [];
  for (const style of Object.keys(R.STYLES)) {
    R.S.settings.style = style;
    R.applySettings();
    if (n.scrollWidth > n.clientWidth) wide.push(`${style} ${n.scrollWidth}>${n.clientWidth}`);
  }
  delete R.S.settings.style;
  R.applySettings();
  equal('Large: the settings menu does not scroll sideways', wide, []);
}
pick('#setTextSize', '');
equal('Normal removes the setting', 'textSize' in R.S.settings, false);
equal('and gives the old sizes back', sizes(), normal);

// corners
const CORNER = ['.card', '.card .btn', '.card .in', '.seg', '.seg button', '.appBtn', '#settings', '.themeCard'];
const radius = (s: string) => parseFloat(css(q(s), 'border-top-left-radius'));
const wide: string[] = [];
for (const style of Object.keys(R.STYLES)) {
  R.S.settings.style = style;
  pick('#setCorners', 'sharp');
  for (const s of CORNER) if (radius(s) > 2) wide.push(`${style} ${s} ${radius(s)}`);
  equal(style + ': circles stay circles', css(q('.swatch'), 'border-top-left-radius'), '50%');
}
equal('Sharp: no corner above 2 px', wide, []);
for (const style of ['soft', 'paper', 'terminal', 'comic', 'line', 'flat']) {
  R.S.settings.style = style;
  pick('#setCorners', 'round');
  equal(style + ' round: 1.25 times the corners of Soft', radius('.card'), 32.5);
}
delete R.S.settings.style;
pick('#setCorners', '');
equal('corners Normal', [radius('.card'), 'corners' in R.S.settings], [26, false]);

// spacing
const pad = () => parseFloat(css(q('.card.todo'), 'padding-left'));
const usual = pad();
pick('#setSpacing', 'tight');
truthy('Tight: 0.75 times', near(pad(), usual * 0.75));
truthy('the gap between cards too', near(R.gapNow(), 14 * 0.75));
pick('#setSpacing', 'airy');
truthy('Airy: 1.25 times', near(pad(), usual * 1.25));
q('#settings').close();

// large and airy, all cards open: no two cards overlap
for (const k of Object.keys(R.CARD_NAMES)) R.setCardOpen(k, true);
const overlaps = (where: string) => {
  const l = ([...document.querySelectorAll('main [data-card]')] as any[])
    .filter((e) => e.offsetParent)
    .map((e) => [e.dataset.card, e.getBoundingClientRect()] as const);
  return l.flatMap(([a, r], i) =>
    l
      .slice(i + 1)
      .flatMap(([b, s]) =>
        Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1 &&
        Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1
          ? [`${where}: ${a}/${b}`]
          : [],
      ),
  );
};
const over: string[] = [];
for (const style of Object.keys(R.STYLES))
  for (const [textSize, spacing] of [
    ['large', 'airy'],
    ['small', 'tight'],
  ]) {
    Object.assign(R.S.settings, { style, textSize, spacing });
    R.applySettings();
    R.sizeCards();
    await wait(50);
    over.push(...overlaps(`${style} ${textSize}`));
  }
equal('no overlapping cards', over, []);
for (const k of ['style', 'textSize', 'spacing']) delete R.S.settings[k];
R.applySettings();

// a colour for one card, from its settings window
const card = q('main [data-card="gorevler"]'),
  other = q('main [data-card="notlar"]');
const plain = css(other, 'background-color');
R.cardSettings('gorevler');
truthy('none is chosen at first', q('#cardColor [data-c=""]').getAttribute('aria-pressed') === 'true');
const color = R.PALETTE[2];
q(`#cardColor [data-c="${color}"]`).click();
equal('saved for that card', R.S.settings.cardColors, { gorevler: color });
equal(
  'shown as chosen, focus stays',
  [q(`#cardColor [data-c="${color}"]`).getAttribute('aria-pressed'), (document.activeElement as any).dataset.c],
  ['true', color],
);
truthy('the card is tinted', css(card, 'background-color') !== plain && css(card, '--bg').startsWith('#'));
equal('no other card is', [css(other, 'background-color'), other.style.getPropertyValue('--bg')], [plain, '']);
equal('nor the window it was picked in', q('dialog[open]').contains(card), false);
truthy(
  'the window keeps the background of the theme',
  css(q('dialog[open]'), '--bg').trim() !== css(card, '--bg').trim(),
);
const own = q('#cardColor input');
own.value = '#123456';
own.dispatchEvent(new Event('change', { bubbles: true }));
equal('any colour', R.S.settings.cardColors, { gorevler: '#123456' });
q('#cardColor [data-c=""]').click();
equal(
  'None removes it',
  ['cardColors' in R.S.settings, card.style.getPropertyValue('--bg'), css(card, 'color') === css(other, 'color')],
  [false, '', true],
);
q('dialog[open]').close();

// readable in every style and theme
const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
const mix = (...colors: string[]) => {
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
const low = new Set<string>();
const TINTS = [...R.PALETTE, '#ff0000', '#0000ff', '#ffff00', '#000000', '#ffffff'];
const measure = (where: string, need: number[], behind: string[]) => {
  for (const under of behind) {
    const bg = mix(under, css(card, 'background-color'));
    for (const inner of ['', '.btn', '.in'])
      for (const [i, k] of ['--tx', '--mu'].entries()) {
        const on = inner ? mix(bg, css(card.querySelector(inner), 'background-color')) : bg;
        const n = R.contrastOf(
          mix(css(card, k).trim().startsWith('color-mix') ? css(card, 'color') : css(card, k)),
          on,
        );
        if (n < need[i] - 0.05) low.add(`${where} ${inner} ${k} ${n.toFixed(2)}`);
      }
  }
};
for (const [theme, t] of Object.entries(THEMES))
  for (const style of Object.keys(R.STYLES)) {
    R.S.theme = theme;
    R.S.settings.style = style;
    for (const tint of TINTS) {
      R.S.settings.cardColors = { gorevler: tint };
      R.applySettings();
      measure(`${theme} ${style} ${tint}`, [7, 4.5], [t.r[2]]);
    }
  }
equal('tinted cards are readable', [...low].slice(0, 25), []);
// the time of a late task: orange would not be readable on a new surface, so the colour moves into a line
card.insertAdjacentHTML('beforeend', '<div class="row" id="lateRow"><small class="late">x</small></div>');
const late = (theme: string, style: string, tint?: string) => {
  R.S.theme = theme;
  Object.assign(R.S.settings, { style, cardColors: tint ? { gorevler: tint } : {} });
  R.applySettings();
  const x = '#lateRow .late';
  return [css(q(x), 'color') === css(card, 'color'), css(q(x), 'text-decoration-line')];
};
equal('late, a card with a colour', late('', 'soft', '#e58f9a'), [true, 'underline']);
equal('late, dark Glass', late('dark', 'glass'), [true, 'underline']);
equal('late, Soft as before', late('', 'soft'), [false, 'none']);
q('#lateRow').remove();
low.clear();
R.setPicture({ blob: new Blob(['x']), dark: '#202020', light: '#d0d0d0' });
R.S.settings.background = 'picture';
for (const theme of ['', 'dark', 'sand'])
  for (const style of ['soft', 'flat', 'comic'])
    for (const tint of TINTS) {
      R.S.theme = theme;
      Object.assign(R.S.settings, { style, cardColors: { gorevler: tint } });
      R.applySettings();
      measure(`picture ${theme} ${style} ${tint}`, [4.5, 4.5], ['#202020', '#d0d0d0']);
    }
equal('and over a picture', [...low].slice(0, 25), []);
R.setPicture(null);
Object.assign(R.S.settings, { background: 'none', cardColors: { gorevler: color } });
delete R.S.settings.style;
R.S.theme = '';
R.applySettings();

// a tinted card that is moved stays tinted
const before = css(card, 'background-color');
const h = card.querySelector('.cardGrip') ?? card,
  r = card.getBoundingClientRect();
const move = (type: string, x: number, y: number, on: any) =>
  on.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      button: 0,
      buttons: 1,
      pointerId: 1,
      isPrimary: true,
      pointerType: 'mouse',
    }),
  );
move('pointerdown', r.left + r.width / 2, r.top + 6, h);
move('pointermove', r.left + r.width / 2 + 30, r.top + 40, document);
move('pointermove', r.left + r.width / 2 + 40, r.top + 60, document);
truthy('the card was picked up', card.classList.contains('dragged'));
move('pointerup', r.left + r.width / 2 + 40, r.top + 60, document);
await wait(400);
equal('still tinted after a move', css(card, 'background-color'), before);
equal(
  'and nothing of the drag is left',
  ['position', 'left', 'top', 'width', 'height', 'translate'].map((k) => card.style.getPropertyValue(k)).join(''),
  '',
);
