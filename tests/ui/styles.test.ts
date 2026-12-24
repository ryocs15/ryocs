// lang: en
// time: 60000
// The five new styles: readable in every theme, states differ by more than colour, picked in Settings
const { equal, truthy, q, wait } = RT;
document.querySelectorAll('dialog[open]').forEach((d) => d.close());
R.S.settings.animations = false;
R.S.settings.glass = false;
R.S.settings.background = 'none';
R.S.theme = '';
R.applySettings();
for (const k of Object.keys(R.CARD_NAMES)) R.setCardOpen(k, true);
R.openSettings();
R.settingsTab('gorunum');
equal('no style picked: Soft shows', R.K.dataset.style, 'soft');
equal(
  'seven tiles, Soft is marked',
  [...document.querySelectorAll('#setStyle [data-style-pick]')].map((b) => [
    b.dataset.stylePick,
    b.getAttribute('aria-pressed'),
  ]),
  LOOK_VALUES.style.map((s) => [s, String(s === 'soft')]),
);
truthy('nothing was saved', !('style' in R.S.settings));
q('#setStyle [data-style-pick="flat"]').click();
equal('a click saves the style', [R.S.settings.style, R.K.dataset.style], ['flat', 'flat']);
equal(
  'and marks its tile',
  [...document.querySelectorAll('#setStyle [aria-pressed="true"]')].map((b) => b.dataset.stylePick),
  ['flat'],
);

const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
// the colours as drawn, one over the other, as #rrggbb
const known = new Map<string, string>();
const drawn = (colors: string[]) => {
  const key = colors.join();
  if (known.has(key)) return known.get(key)!;
  for (const x of colors) {
    c.fillStyle = x;
    c.fillRect(0, 0, 1, 1);
  }
  const v =
    '#' +
    [...c.getImageData(0, 0, 1, 1).data]
      .slice(0, 3)
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('');
  known.set(key, v);
  return v;
};
const behind = (e: Element | null) => {
  const l: string[] = [];
  for (; e; e = e.parentElement) {
    const b = getComputedStyle(e).backgroundColor;
    if (b !== 'rgba(0, 0, 0, 0)') l.unshift(b);
    if (/^rgb\(|^#|^color\(srgb [^/]*\)$/.test(b)) break;
  }
  return l;
};
const css = (s: string, k: string) => getComputedStyle(q(s)!).getPropertyValue(k);
R.showMenu(20, 90, [
  ['One', () => 0],
  ['Two', () => 0, 'danger'],
]);
// texts that carry a colour or are faded, in a card and in a window
for (const p of ['.card', '#settings .settingsBody'])
  q(p)!.insertAdjacentHTML(
    'beforeend',
    '<div class="row"><small class="late">x</small></div><div class="taskSummary"><b class="chip">x</b></div><div class="scrApp over"><small>x</small></div><div class="scrTotal over"><b>x</b></div><div class="feedItem read"><b>x</b></div><small class="feedSource">x</small><div class="subtask done">x</div><p class="errorText">x</p><button class="btn dangerBtn">x</button>',
  );
await wait(50);
const places = [
  '.card',
  'nav',
  '#settings',
  '#menu',
  '#menu button',
  '.btn:not(.primary)',
  '.rb',
  '.in',
  '.seg',
  '.seg [aria-pressed="true"]',
  '.themeCard',
];
for (const p of places) truthy('the page has ' + p, !!q(p));
const texts = [...document.querySelectorAll('body *')].filter(
  (e) =>
    [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) &&
    !e.closest('#RESULT, #toast, #splash, script, svg, option, button:disabled') &&
    !e.matches('button > i'), // the letter in an app's icon is part of the drawing
);
truthy('many texts are checked', texts.length > 300);

// a task with all its subtasks done, and the day picked in the calendar
q('#todos').insertAdjacentHTML('beforeend', '<div class="row"><small class="subCount whole">3/3</small></div>');
q('#grid').insertAdjacentHTML('beforeend', '<button class="sel">7</button>');
texts.push(q('#todos .subCount.whole')!, q('#grid > .sel:last-child')!);

const faded = (e: Element | null) => {
  let o = 1;
  for (; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
  return o;
};
const low = new Set<string>();
for (const style of ['flat', 'line', 'paper', 'terminal', 'comic'])
  for (const theme of Object.keys(THEMES)) {
    R.S.settings.style = style;
    R.S.theme = theme;
    R.applySettings();
    const [tx, mu] = [3, 4].map((i) => drawn([THEMES[theme].r[i]])),
      at = `${style} ${theme || 'light'} `;
    for (const p of places) {
      const bg = drawn(behind(q(p)));
      if (R.contrastOf(tx, bg) < 7 || R.contrastOf(mu, bg) < 4.5) low.add(at + p);
    }
    // the look tiles are drawn again with every change, so the ones on the page now are measured
    for (const e of [...texts.filter((e) => e.isConnected), ...document.querySelectorAll('#setLooks span')]) {
      const own = getComputedStyle(e).color,
        bg = behind(e),
        full = drawn([...bg, own]),
        o = faded(e),
        color = o === 1 ? full : R.mixHex(drawn(bg), full, o),
        need = full === tx ? 7 : 4.5;
      if (R.contrastOf(color, drawn(bg)) < need) low.add(`${at}text ${e.id || e.className || e.tagName}`);
    }
    // the ring a focused control gets
    const probe = q('#settingsSearch');
    probe.style.color = 'color-mix(in srgb, var(--accent), var(--tx) 50%)';
    if (R.contrastOf(drawn([getComputedStyle(probe).color]), drawn(behind(q('#settings')))) < 3)
      low.add(at + 'focus ring');
    probe.style.color = '';
    if (R.contrastOf(drawn([css('.primary', 'color')]), drawn([css('.primary', 'background-color')])) < 4.5)
      low.add(at + 'main button');
  }
equal('readable in every style and theme', [...low].slice(0, 30), []);

R.S.theme = '';
for (const [style, font] of [
  ['flat', 'Poppins'],
  ['line', 'Poppins'],
  ['paper', 'Georgia'],
  ['terminal', 'Consolas'],
  ['comic', 'Poppins'],
]) {
  R.S.settings.style = style;
  R.applySettings();
  truthy(style + ': font', css('body', 'font-family').replace(/"/g, '').startsWith(font));
  truthy(
    style + ': font of large numbers',
    style === 'paper' || style === 'terminal'
      ? css('#focusTime', 'font-family').replace(/"/g, '').startsWith(font)
      : true,
  );
  truthy(
    style + ': app tiles follow the corners',
    parseFloat(css('.appBtn', 'border-top-left-radius')) <=
      { flat: 15, line: 4, paper: 0, terminal: 0, comic: 10 }[style]!,
  );
  equal(style + ': no frame', css('.frame', 'box-shadow'), 'none');
  const on = getComputedStyle(q('.seg:not(.sliding) [aria-pressed="true"]') ?? q('.seg [aria-pressed="true"]')),
    off = getComputedStyle(q('.seg [aria-pressed="false"]'));
  truthy(
    style + ': the chosen tab differs by weight or edge',
    on.fontWeight !== off.fontWeight || on.boxShadow !== off.boxShadow,
  );
  truthy(
    style + ': a card has an edge or its own surface',
    ['box-shadow', 'border-top-width', 'background-color'].some(
      (k) =>
        css('.card', k) !==
        { 'box-shadow': 'none', 'border-top-width': '0px', 'background-color': css('body', 'background-color') }[k],
    ),
  );
}
R.S.settings.style = 'terminal';
R.applySettings();
truthy(
  'Terminal: > before card titles, silent for screen readers',
  getComputedStyle(q('.card h2'), '::before').content.replace(/\s/g, '') === '">"/""',
);

// over a picture the surface is the computed one, the style keeps its lines and corners
R.S.settings.style = 'comic';
R.S.settings.background = 'picture';
R.setPicture({ blob: new Blob(['x']), dark: '#202020', light: '#909090' });
R.applySettings();
truthy('over a picture: see-through cards', /\/ 0\.\d+\)|rgba\([^)]*, 0\.\d+\)/.test(css('.card', 'background-color')));
truthy("over a picture: Comic's solid shadow stays", css('.card', 'box-shadow').includes('4px 4px 0px 2.5px'));
R.setPicture(null);
R.S.settings.background = 'none';
R.S.settings.style = 'soft';
R.applySettings();
equal(
  'Soft again: nothing is left',
  ['--card', '--control', '--hover'].map((k) => R.K.style.getPropertyValue(k)),
  ['', '', ''],
);
