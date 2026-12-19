const { equal, truthy, q, wait } = RT;
let kept: any,
  full = false,
  asked = 0;
R.set({
  pictureStore: {
    get: async () => kept,
    put: async (p: any) => {
      if (full) throw new Error('full');
      kept = p;
    },
    remove: async () => void (kept = undefined),
  },
  decodePicture: async (f: Blob) => {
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
// the last choice wins
R.S.settings.background = 'snow';
R.applySettings();
R.drawSettings();
const late = R.usePicture(png);
choose('bubbles');
await late;
equal('another background chosen meanwhile: it stays', [R.S.settings.background, sel.value], ['bubbles', 'bubbles']);
const a = R.usePicture(png),
  b = R.usePicture(png);
await Promise.all([a, b]);
equal('two files: one result', [R.S.settings.background, R.K.dataset.background], ['picture', 'picture']);
R.set({
  pictureStore: {
    get: async () => kept,
    put: async () => {},
    remove: async () => {
      throw new Error('locked');
    },
  },
});
q('#setPictureRemove')!.click();
await wait(50);
equal(
  'removing failed: nothing changes, and says so',
  [R.S.settings.background, !!R.picture, q('#toast')!.textContent],
  ['picture', true, 'Could not save: locked'],
);
