const { equal, truthy } = RT;
// readable over any picture: every ready theme and a range of own ones
const own = ['#000000', '#ffffff', '#c27b88', '#90fd77', '#0000ff'].flatMap((color) =>
  [false, true].flatMap((dark) =>
    [0, 100].flatMap((tint) => [0, 100].map((brightness) => R.ownColors({ color, dark, tint, brightness }))),
  ),
);
const ready = Object.values<any>(THEMES).map((t) => t.r);
const low: string[] = [];
for (const r of [...ready, ...own])
  for (const [d, l] of [
    ['#000000', '#000000'],
    ['#ffffff', '#ffffff'],
    ['#000000', '#ffffff'],
    ['#3c3c3c', '#c8c8c8'],
    ['#800000', '#80ffff'],
  ]) {
    const s = R.pictureSurface(r, d, l);
    for (const p of [d, l])
      for (const t of [r[3], s.muted]) {
        const c = R.contrastOf(R.mixHex(p, r[0], s.solid / 100), t);
        if (c < 4.5) low.push(`${r[0]} over ${p}: ${c.toFixed(2)}`);
      }
    if (s.solid < 60 || (ready.includes(r) && s.solid > 90)) low.push(`${r[0]}: ${s.solid}%`);
  }
equal('4.5 everywhere, ready themes 60 to 90% solid', low, []);
equal(
  'grey text moves halfway',
  R.pictureSurface(THEMES[''].r, '#000000', '#ffffff').muted,
  R.mixHex(THEMES[''].r[4], THEMES[''].r[3], 0.5),
);
// darkest and lightest value of each channel
equal('range', R.areaRange(new Uint8ClampedArray([10, 200, 30, 255, 250, 5, 60, 255])), ['#0a051e', '#fac83c']);
// reading: scaled down, never up; transparent becomes white
const canvas = (w: number, h: number, draw?: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw?.(c.getContext('2d')!);
  return c;
};
const sizes: number[][] = [],
  real = HTMLCanvasElement.prototype.toBlob;
HTMLCanvasElement.prototype.toBlob = function (cb: any, type: any) {
  sizes.push([this.width, this.height]);
  equal('JPEG', type, 'image/jpeg');
  cb(new Blob(['x'], { type }));
};
R.set({
  decodePicture: async () =>
    canvas(5000, 2500, (x) => {
      x.fillStyle = '#000';
      x.fillRect(0, 0, 2500, 2500);
      x.fillStyle = '#fff';
      x.fillRect(2500, 0, 2500, 2500);
    }),
});
const two = await R.readPicture(new Blob(['x']));
equal('half black, half white', [two.dark, two.light], ['#000000', '#ffffff']);
R.set({ decodePicture: async () => canvas(300, 900) });
const clear = await R.readPicture(new Blob(['x']));
equal('transparent becomes white', [clear.dark, clear.light], ['#ffffff', '#ffffff']);
HTMLCanvasElement.prototype.toBlob = real;
equal('longer side at most 2560, never enlarged', sizes, [
  [2560, 1280],
  [300, 900],
]);
// a null blob and a broken file fail cleanly
HTMLCanvasElement.prototype.toBlob = (cb: any) => cb(null);
let failed = 0;
await R.readPicture(new Blob(['x'])).catch(() => failed++);
HTMLCanvasElement.prototype.toBlob = real;
R.set({
  decodePicture: async () => {
    throw new Error('broken');
  },
});
await R.readPicture(new Blob(['x'])).catch(() => failed++);
equal('both rejected', failed, 2);
// what comes back from the store is checked
truthy('good', R.asPicture(two));
for (const v of [null, {}, { ...two, dark: 'red' }, { ...two, blob: 'x' }])
  equal('not a picture', R.asPicture(v), null);
// a save counts only when the transaction commits
const realDb = Object.getOwnPropertyDescriptor(window, 'indexedDB')!;
let closed = 0;
const fake = (end: 'abort' | 'complete' | 'fail') => {
  Object.defineProperty(window, 'indexedDB', {
    configurable: true,
    value: {
      open() {
        const q: any = {};
        setTimeout(() => {
          if (end === 'fail') return ((q.error = new Error('denied')), q.onerror());
          q.result = {
            close: () => closed++,
            transaction() {
              const tx: any = {
                objectStore: () => ({
                  get() {
                    const g: any = { result: 'value' };
                    setTimeout(() => g.onsuccess?.());
                    return g;
                  },
                }),
              };
              setTimeout(
                () =>
                  end === 'abort'
                    ? ((tx.error = new DOMException('full', 'QuotaExceededError')), tx.onabort())
                    : tx.oncomplete(),
                5,
              );
              return tx;
            },
          };
          q.onsuccess();
        });
        return q;
      },
    },
  });
};
const outcome = (p: Promise<unknown>) =>
  p.then(
    (v) => ['ok', v],
    (e) => ['no', e?.name ?? e?.message],
  );
fake('abort');
equal('aborted save rejects', await outcome(R.pictureStore.get()), ['no', 'QuotaExceededError']);
equal('closed after abort', closed, 1);
fake('complete');
equal('committed read resolves', await outcome(R.pictureStore.get()), ['ok', 'value']);
equal('closed after commit', closed, 2);
fake('fail');
equal('open failure rejects', await outcome(R.pictureStore.get()), ['no', 'Error']);
Object.defineProperty(window, 'indexedDB', realDb);
// a very thin picture keeps at least one pixel on each side
const thin: number[][] = [];
HTMLCanvasElement.prototype.toBlob = function (cb: any, type: any) {
  thin.push([this.width, this.height]);
  cb(new Blob(['x'], { type }));
};
R.set({ decodePicture: async () => canvas(10000, 1) });
await R.readPicture(new Blob(['x']));
HTMLCanvasElement.prototype.toBlob = real;
equal('thin picture', thin, [[2560, 1]]);
