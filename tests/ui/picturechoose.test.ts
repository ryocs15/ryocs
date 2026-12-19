// time: 40000
const { equal, truthy, q, wait } = RT;
let kept: any,
  full = false,
  asked = 0,
  failRemove = false;
const gate: Record<string, boolean> = {},
  open: Record<string, () => void> = {};
const hold = (k: string) => (gate[k] ? new Promise<void>((r) => (open[k] = r)) : undefined);
const ua = { isActive: true };
Object.defineProperty(navigator, 'userActivation', { value: ua, configurable: true });
R.set({
  pictureStore: {
    get: async () => kept,
    put: async (p: any) => {
      await hold('put');
      if (full) throw new Error('full');
      kept = p;
    },
    remove: async () => {
      await hold('remove');
      if (failRemove) throw new Error('locked');
      kept = undefined;
    },
  },
  decodePicture: async (f: Blob) => {
    await hold('decode');
    if (f.type !== 'image/png') throw new Error('no picture');
    const c = document.createElement('canvas');
    c.width = c.height = 8;
    c.getContext('2d');
    return c;
  },
});
(q('#setPictureFile') as any).click = () => asked++;
const sel = q('#setBackground') as HTMLSelectElement,
  png = new Blob(['x'], { type: 'image/png' });
const choose = (v: string) => {
  sel.value = v;
  sel.dispatchEvent(new Event('change', { bubbles: true }));
};
R.S.settings.background = 'snow';
R.applySettings();
R.openSettings();
R.settingsTab('gorunum');
truthy('row hidden', (q('#setPictureRow') as any).hidden);
choose('picture');
await wait(20); // the store is looked at first
equal(
  'none kept: asks for a file, changes nothing yet',
  [asked, R.S.settings.background, sel.value],
  [1, 'snow', 'snow'],
);
await R.usePicture(new Blob(['x'], { type: 'text/plain' }));
equal(
  'not a picture',
  [R.S.settings.background, kept, q('#toast')!.textContent],
  ['snow', undefined, 'Could not open this image'],
);
full = true;
await R.usePicture(png);
equal('could not be kept: nothing changes', [R.S.settings.background, R.picture], ['snow', null]);
truthy('and says so', q('#toast')!.textContent!.startsWith('Could not save'));
full = false;
await R.usePicture(png);
equal(
  'chosen',
  [R.S.settings.background, R.K.dataset.background, sel.value, (q('#setPictureRow') as any).hidden],
  ['picture', 'picture', 'picture', false],
);
choose('');
truthy('another background keeps the picture', kept && (q('#setPictureRow') as any).hidden);
choose('picture');
equal('chosen again without asking', [asked, R.K.dataset.background], [1, 'picture']);
q('#setPictureRemove')!.click();
await wait(50);
equal('removed: Light', [kept, R.K.dataset.background, sel.value, R.picture], [undefined, 'light', '', null]);
// another PC: the choice came with the data, the picture did not
R.S.settings.background = 'picture';
R.applySettings();
R.drawSettings();
truthy(
  'offers to choose one',
  !(q('#setPictureRow') as any).hidden &&
    (q('#setPictureRemove') as any).hidden &&
    q('#setPicturePick')!.textContent === 'Choose picture',
);
// the last choice wins, at every moment
const text = new Blob(['x'], { type: 'text/plain' }),
  state = () => [kept ? 'kept' : 'none', R.picture ? 'shown' : 'null', R.S.settings.background ?? '', sel.value];
const reset = async () => {
  for (const k in gate) gate[k] = false;
  failRemove = false;
  await wait(20);
  kept = undefined;
  R.setPicture(null);
  R.S.settings.background = 'snow';
  R.applySettings();
  R.drawSettings();
};
const at = async (k: string, f: () => void) => {
  gate[k] = true;
  delete open[k];
  const p = R.usePicture(png);
  while (!open[k]) await wait(5); // reading the picture takes a moment
  f();
  gate[k] = false;
  open[k]();
  await p;
  await wait(20);
};
await reset();
await at('decode', () => choose('bubbles'));
equal('read, then another background', state(), ['none', 'null', 'bubbles', 'bubbles']);
await reset();
await at('put', () => choose('bubbles'));
equal('kept, then another background: shown and kept alike', state(), ['kept', 'shown', 'bubbles', 'bubbles']);
truthy('and the picture is the one kept', kept.blob === R.picture.blob);
await reset();
let other: Promise<void>;
await at('put', () => (other = R.usePicture(png)));
await other!;
equal('kept, then another file', state(), ['kept', 'shown', 'picture', 'picture']);
truthy('and the picture is the last one kept', kept.blob === R.picture.blob);
await reset();
gate.decode = true;
delete open.decode;
const first = R.usePicture(png);
while (!open.decode) await wait(5);
const second = R.usePicture(text);
gate.decode = false;
open.decode();
await Promise.all([first, second]);
equal('read, then an unreadable file', state(), ['none', 'null', 'snow', 'snow']);
equal('and says so', q('#toast')!.textContent, 'Could not open this image');
await reset();
await at('put', () => q('#setPictureRemove')!.click());
equal('kept, then Remove', state(), ['none', 'null', 'snow', 'snow']);
await reset();
failRemove = true;
await at('put', () => q('#setPictureRemove')!.click());
equal('kept, then Remove that fails: kept and shown alike', state(), ['kept', 'shown', 'snow', 'snow']);
truthy('and says so', q('#toast')!.textContent!.startsWith('Could not save: locked'));
// a step that throws must not stop the next choice
await reset();
const s0 = R.S;
R.set({ S: null });
await R.usePicture(png);
R.set({ S: s0 });
await R.usePicture(png);
equal('after the data was replaced meanwhile', [R.S.settings.background, !!R.picture], ['picture', true]);
await reset();
R.set({ S: { ...s0, settings: undefined } }); // no settings: the step throws after the picture is kept
const thrown = await R.usePicture(png).then(
  () => 'hidden',
  (e: unknown) => (e as Error).name,
);
R.set({ S: s0 });
equal('an unexpected error is not hidden from the log', thrown, 'TypeError');
R.setPicture(null);
await R.usePicture(png).catch(() => {});
equal('and the next choice works', state(), ['kept', 'shown', 'picture', 'picture']);
// an import that fails after a picture was chosen meanwhile: the page shows that picture
await reset();
R.S.settings.background = 'picture';
R.applySettings();
R.drawSettings();
const answer = window.fetch;
(window as any).fetch = async (p: any, o: any) => {
  if (p !== '/api/import') return answer(p, o);
  await R.usePicture(png);
  return { json: async () => ({ status: 'no' }) };
};
await R.replaceData('/api/import', {});
(window as any).fetch = answer;
equal(
  'failed import: picture, contrast values and row are drawn again',
  [R.K.dataset.background, R.K.style.getPropertyValue('--solid'), q('#setPicturePick')!.textContent],
  ['picture', R.pictureSurface(THEMES[''].r, R.picture.dark, R.picture.light).solid + '%', 'Change picture'],
);
// the row shows although a search had hidden it, but only when My picture was just chosen
const row = q('#setPictureRow')!;
row.classList.add('searchHidden');
R.drawSettings();
truthy('a redraw leaves the row to the search', row.classList.contains('searchHidden'));
choose('');
choose('picture');
truthy('row not hidden by the search', !row.classList.contains('searchHidden'));
// a click that is too old cannot open a chooser
await reset();
await R.usePicture(png);
await reset();
kept = undefined;
ua.isActive = false;
const before = asked;
choose('picture');
await wait(20);
equal('old click: offers instead of opening', [asked, q('#toast')!.textContent], [before, 'My pictureChoose picture']);
q('#toast button')!.click();
equal('and the button opens it', asked, before + 1);
ua.isActive = true;
