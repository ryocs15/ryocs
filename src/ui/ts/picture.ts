// The background picture: read, scaled, measured and kept in the web view's database on this PC
import { K } from './core';
import { isColor } from './state';
import { setters } from './test';

export interface Picture {
  blob: Blob;
  dark: string;
  light: string;
}

const MAX_SIDE = 2560;
const hex = (v: number[]) => '#' + v.map((x) => x.toString(16).padStart(2, '0')).join('');

// lowest and highest value of each channel: a mix is then never better than computed, whatever the hues
export function areaRange(rgba: Uint8ClampedArray): [string, string] {
  const lo = [255, 255, 255],
    hi = [0, 0, 0];
  for (let i = 0; i < rgba.length; i += 4)
    for (let c = 0; c < 3; c++) {
      lo[c] = Math.min(lo[c], rgba[i + c]);
      hi[c] = Math.max(hi[c], rgba[i + c]);
    }
  return [hex(lo), hex(hi)];
}

const open = () =>
  new Promise<IDBDatabase>((ok, no) => {
    const q = indexedDB.open('ryocs', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('picture');
    q.onsuccess = () => ok(q.result);
    q.onerror = () => no(q.error);
  });
const run = <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) =>
  open().then((db) =>
    new Promise<T>((ok, no) => {
      const t = db.transaction('picture', mode),
        q = f(t.objectStore('picture'));
      // the request succeeds before the data is kept: only the transaction's end counts
      t.oncomplete = () => ok(q.result);
      t.onabort = t.onerror = () => no(t.error || q.error);
    }).finally(() => db.close()),
  );

export let pictureStore = {
  get: (): Promise<unknown> => run('readonly', (s) => s.get('background')),
  put: (p: Picture): Promise<void> => run('readwrite', (s) => s.put(p, 'background')).then(() => {}),
  remove: (): Promise<void> => run('readwrite', (s) => s.delete('background')).then(() => {}),
};

// headless virtual time never finishes createImageBitmap, so tests replace this
export function decodePicture(f: Blob): Promise<CanvasImageSource & { width: number; height: number }> {
  return createImageBitmap(f);
}

const context = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  if (!x) throw new Error('no canvas');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, w, h);
  return { c, x };
};

export async function readPicture(f: Blob): Promise<Picture> {
  const img = await decodePicture(f);
  try {
    const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height)),
      { c, x } = context(Math.max(1, Math.round(img.width * k)), Math.max(1, Math.round(img.height * k)));
    x.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
    if (!blob) throw new Error('no picture');
    const s = context(32, 18);
    s.x.imageSmoothingQuality = 'high';
    s.x.drawImage(c, 0, 0, 32, 18);
    const [dark, light] = areaRange(s.x.getImageData(0, 0, 32, 18).data);
    return { blob, dark, light };
  } finally {
    (img as { close?: () => void }).close?.();
  }
}

export const asPicture = (v: unknown): Picture | null => {
  const p = v as Picture | null;
  return p && p.blob instanceof Blob && isColor(p.dark) && isColor(p.light)
    ? { blob: p.blob, dark: p.dark, light: p.light }
    : null;
};

// the one shown behind the cards; null: none kept on this PC, or not loaded yet
export let picture: Picture | null = null;
let address = '';
export function setPicture(p: Picture | null) {
  const old = address;
  picture = p;
  address = p ? URL.createObjectURL(p.blob) : '';
  if (p) K.style.setProperty('--picture', `url("${address}")`);
  else K.style.removeProperty('--picture');
  if (old) URL.revokeObjectURL(old);
}
// a damaged entry or a broken database counts as no picture
export const loadPicture = () =>
  pictureStore.get().then(
    (v) => setPicture(asPicture(v)),
    () => setPicture(null),
  );

// Test build only (the shipped build drops this label): R.set rebinds what tests replace
TEST: Object.assign(setters, {
  pictureStore: (v: typeof pictureStore) => (pictureStore = v),
  // @ts-expect-error -- test-only rebinding of a function declaration
  decodePicture: (v: typeof decodePicture) => (decodePicture = v),
});
