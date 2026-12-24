// The background picture behind the cards: see-through surfaces that stay readable, glass gives way, nothing else changes
const { equal, truthy, q, wait } = RT;
const css = (s: string, n: string) => getComputedStyle(q(s)!).getPropertyValue(n).trim();
// the browser writes rgb(), rgba() or color(srgb … / a)
const alpha = (s: string) => {
  const v = css(s, 'background-color'),
    m = /(?:\/|rgba\(.*,)\s*([\d.]+)\)$/.exec(v);
  return m ? +m[1] : 1;
};
const real = await new Promise<Blob>((r) => {
  const c = document.createElement('canvas');
  c.width = c.height = 8;
  c.toBlob((b) => r(b!), 'image/jpeg');
});
const pic = { blob: real, dark: '#000000', light: '#000000' };
let kept: any = pic;
R.set({
  pictureStore: {
    get: async () => kept,
    put: async (p: any) => void (kept = p),
    remove: async () => void (kept = undefined),
  },
});
R.S.settings.background = 'picture';
R.S.settings.glass = true;
R.applySettings();
equal('no picture here (another PC): Light', [R.K.dataset.background, R.K.dataset.skin], ['light', 'glass']);
await R.loadPicture();
R.applySettings();
equal('shown; the glass look gives way', [R.K.dataset.background, R.K.dataset.skin], ['picture', '']);
equal('the next start has no glass either', localStorage[STORAGE.skin], '');
truthy('behind the cards', css('#backdrop', 'background-image').startsWith('url("blob:'));
const want = () => R.pictureSurface(THEMES[R.targetTheme()].r, pic.dark, pic.light);
const shown = (t: string) => {
  equal(t + ': solid', R.K.style.getPropertyValue('--solid'), want().solid + '%');
  for (const s of ['.card', 'nav', '#titlebar']) {
    truthy(`${t} ${s}: see-through and blurred`, alpha(s) < 1 && css(s, 'backdrop-filter').includes('blur'));
    equal(`${t} ${s}: grey text`, css(s, '--mu'), want().muted);
  }
  equal(t + ': no frame', [css('.frame', 'background-image'), css('.frame', 'box-shadow')], ['none', 'none']);
};
const hexRgb = (h: string) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`;
for (const t of ['', 'ocean', 'contrast']) {
  R.S.theme = t;
  R.applySettings();
  shown(t || 'light');
}
equal('dialogs keep their own grey', css('#settings', '--mu'), THEMES.contrast.r[4]);
equal('and are solid', [alpha('#settings'), alpha('#menu'), alpha('#searchResults')], [1, 1, 1]);
// a theme being edited: the surface follows the preview
R.setPreview({ id: 'own-a', name: '', color: '#3355cc', dark: true, tint: 80, brightness: 20 });
R.applySettings();
equal('the preview is what is shown', R.targetTheme(), R.PREVIEW);
shown('preview');
R.setPreview(null);
R.applySettings();
// under the splash screen the title bar stays as it is without a picture
const ready = R.K.classList.contains('ready');
R.K.classList.remove('ready');
equal(
  'title bar during the splash',
  [css('#titlebar', 'border-radius'), css('#titlebar', 'padding-left')],
  ['0px', '0px'],
);
R.K.classList.add('ready');
equal('title bar afterwards', [css('#titlebar', 'border-radius'), css('#titlebar', 'padding-left')], ['17px', '12px']);
R.K.classList.toggle('ready', ready);
// inside the surfaces nothing but layers of the background colour: any other colour could lower the contrast
const bgOf = (e: Element) => getComputedStyle(e).backgroundColor;
const rgbOf = (v: string) =>
  (v.startsWith('color(') ? v.match(/[\d.]+/g)!.map((x) => +x * 255) : v.match(/[\d.]+/g)!.map(Number))
    .slice(0, 3)
    .map(Math.round);
// things that are drawn in a colour of their own: overdue, subtasks, a finished task, a selected day, rain, a limit reached
R.S.todos = [
  {
    text: 'late',
    due: '2020-01-01T10:00',
    subtasks: [
      { text: 'a', done: true },
      { text: 'b', done: true },
    ],
  },
  { text: 'done', done: true },
];
R.drawTasks();
R.setSelectedDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() === 15 ? 16 : 15));
R.drawGrid();
q('#screenTime')!.insertAdjacentHTML('beforeend', '<div class="scrApp over"><small>over</small></div>');
q('.hourly')!.insertAdjacentHTML('beforeend', '<small class="rain">60%</small>');
for (const s of ['.late', '.subCount.whole', '.grid .sel', '.hourly .rain', '.scrApp.over small'])
  truthy('on the page: ' + s, q(s));
for (const t of ['', 'ocean']) {
  R.S.theme = t;
  R.applySettings();
  const base = rgbOf(bgOf(document.body));
  const odd = [...document.querySelectorAll('.frame :is(button, input, textarea, select, .seg, .dial, .ring)')].filter(
    (e) => {
      const v = bgOf(e);
      if (e.matches('[type=range], .primary, .avatar, .dot, .on, .finished *, .scrWeek *') || /^rgba\(.*, 0\)$/.test(v))
        return false;
      return !/[/,]\s*0?\.\d+\)$/.test(v) || JSON.stringify(rgbOf(v)) !== JSON.stringify(base);
    },
  );
  equal(
    (t || 'light') + ': only see-through layers of the background colour',
    odd.map((e) => `${e.id || e.className} ${bgOf(e)}`),
    [],
  );
  // and only the two text colours that were computed (an event's band lies on the solid background colour)
  const readable = ['--tx', '--mu'].map((n) => JSON.stringify(rgbOf(hexRgb(css('.card', n)))));
  // left out: #mailCount, .bandLabel b and the app letters have an opaque background of their own, the same without a picture
  const faint = [...document.querySelectorAll<HTMLElement>(':is(.card, .frame > nav, #titlebar) *')].filter(
    (e) =>
      [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue!.trim()) &&
      !e.closest('svg, option, .primary, .avatar, .appBtn i, .appRecent i, .bandLabel b, #mailCount') &&
      (!readable.includes(JSON.stringify(rgbOf(getComputedStyle(e).color))) || +getComputedStyle(e).opacity < 1),
  );
  equal(
    (t || 'light') + ': every text has a colour that was computed',
    faint.map((e) => `${e.className || e.tagName} ${e.textContent!.slice(0, 20)} ${getComputedStyle(e).color}`),
    [],
  );
}
q('.card')!.classList.add('dragged');
equal('a dragged card is solid', alpha('.card'), 1);
q('.card')!.classList.remove('dragged');
R.S.settings.background = 'random';
R.S.theme = '';
R.applySettings();
truthy('Random never picks it', R.K.dataset.background !== 'picture' && !R.BACKGROUNDS.includes('picture'));
equal('glass is back', R.K.dataset.skin, 'glass');
equal('nothing of the surface is left', R.K.style.getPropertyValue('--solid'), '');
kept = { blob: 1 };
await R.loadPicture();
equal('a damaged entry counts as none', R.picture, null);
R.set({ pictureStore: { get: () => Promise.reject(new Error('x')) } });
await R.loadPicture();
equal('a broken store counts as none', R.picture, null);
truthy('the saved data has no picture', !/blob|data:image\/jpeg/.test(JSON.stringify(R.toStored(R.S))));
// at start: the choice is in the saved data, the picture comes from the database
R.set({ pictureStore: { get: async () => pic } });
const answer = window.fetch;
(window as any).fetch = (p: any, o: any) =>
  p === '/api/state'
    ? Promise.resolve({ json: async () => ({ status: 'ok', data: { ayar: { arka: 'picture', tur: 1, ad: 'A' } } }) })
    : answer(p, o);
document.body.insertAdjacentHTML('beforeend', '<div id="splash"></div>'); // loadData takes it away
await R.loadData();
await wait(100);
equal('loaded at start', [R.S.settings.background, R.K.dataset.background], ['picture', 'picture']);
await wait(50); // a blocked blob: address would be a window error here
// a database that never answers must not hold up the page
R.setPicture(null);
R.set({ pictureStore: { get: () => new Promise(() => {}) } });
R.K.classList.remove('ready');
if (!q('#splash')) document.body.insertAdjacentHTML('beforeend', '<div id="splash"></div>');
R.loadData(); // not awaited: it must not hang either
await wait(300);
equal(
  'a database that never answers: ready, with the Light pattern',
  [R.K.classList.contains('ready'), R.S.settings.background, R.K.dataset.background],
  [true, 'picture', 'light'],
);
