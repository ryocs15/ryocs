// The background picture: read, scaled, measured and kept in the web view's database on this PC
import { $, K, toast } from './core';
import { isColor, S, save, setting } from './state';
import { applySettings, targetTheme } from './theme';
import { styleNow } from './styles';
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

// Settings: choosing, changing and removing. The last choice wins: an older one still working gives up without changing anything
let latest = 0,
  tail: Promise<unknown> = Promise.resolve();
const inLine = (f: () => Promise<void>) => {
  const p = tail.then(f);
  tail = p.catch(() => {}); // a step that throws must not stop the next one; the log still hears of it through p
  return p;
};
const failed = (e: unknown) => toast(L('Could not save: ') + String((e as Error)?.message ?? e).slice(0, 120));
function useBackground(v: string | undefined) {
  if (!S) return; // the data is being replaced (an import)
  if (v) S.settings.background = v;
  else delete S.settings.background; // Light is the missing value
  applySettings();
  save();
  drawPictureRow();
}
export function drawPictureRow() {
  const b = setting('background');
  $('#setBackground').value = b || '';
  $('#setPictureRow').hidden = b !== 'picture';
  $('#setPictureRemove').hidden = !picture;
  $('#setPicturePick').textContent = picture ? L('Change picture') : L('Choose picture');
}
// n: the choice this picture belongs to. One overtaken meanwhile still becomes the picture that is kept and shown, but not the background
function showPicture(p: Picture, n: number) {
  setPicture(p);
  if (n !== latest) {
    if (S) applySettings(); // the contrast values depend on the picture
    return drawPictureRow();
  }
  useBackground('picture');
  if (styleNow(!!THEMES[targetTheme()].k) === 'glass') toast(L('The glass look shows without a picture'));
}
export function usePicture(f: Blob) {
  const n = ++latest;
  return inLine(async () => {
    if (n !== latest) return;
    let p: Picture;
    try {
      p = await readPicture(f);
    } catch {
      return n === latest ? toast(L('Could not open this image')) : undefined;
    }
    if (n !== latest) return;
    try {
      await pictureStore.put(p);
    } catch (e) {
      return n === latest ? failed(e) : undefined;
    }
    showPicture(p, n);
  });
}
const openChooser = () => $('#setPictureFile').click();
async function choosePicture() {
  const n = ++latest;
  // one kept on this PC is used as it is; the store is read before asking, quickly enough for the click to still count
  let p = picture;
  if (!p) p = asPicture(await pictureStore.get().catch(() => null));
  if (n !== latest) return;
  if (p) return showPicture(p, n);
  // a click that is too old would not open the chooser: offer it instead, so something always happens
  if (navigator.userActivation && !navigator.userActivation.isActive)
    return toast(L('My picture'), L('Choose picture'), openChooser);
  openChooser();
}
export function initPicture() {
  $('#setBackground').onchange = () => {
    const v = $('#setBackground').value;
    if (v !== 'picture') {
      latest++;
      return useBackground(v);
    }
    $('#setPictureRow').classList.remove('searchHidden'); // chosen while searching in Settings
    drawPictureRow(); // the old choice stays until a picture is in place, so cancelling needs no code
    choosePicture();
  };
  $('#setPicturePick').onclick = openChooser;
  $('#setPictureFile').onchange = (e) => {
    const f = (e.target as HTMLInputElement).files![0];
    (e.target as HTMLInputElement).value = '';
    if (f) usePicture(f);
  };
  $('#setPictureRemove').onclick = () => {
    latest++;
    return inLine(async () => {
      try {
        await pictureStore.remove();
      } catch (e) {
        return failed(e);
      }
      setPicture(null);
      if (!S) return;
      if (setting('background') === 'picture') useBackground(undefined);
      else drawPictureRow();
    });
  };
}

// Test build only (the shipped build drops this label): R.set rebinds what tests replace
TEST: Object.assign(setters, {
  pictureStore: (v: typeof pictureStore) => (pictureStore = v),
  // @ts-expect-error -- test-only rebinding of a function declaration
  decodePicture: (v: typeof decodePicture) => (decodePicture = v),
});
