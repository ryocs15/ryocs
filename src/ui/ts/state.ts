import { $, api, gunStr, tost } from './core';
import { katla } from './search';
import { toStored } from './stored';
import { setters } from './test';
import type { Settings, State } from './types';

// Persistent state (data.json)
export let S: State = null!,
  kt: ReturnType<typeof setTimeout> | undefined; // S is null until yukle() has loaded data.json; code that can run earlier checks `if(!S)`
export const setS = (v: State | null) => {
  S = v as State;
}; // other modules assign through these (an imported binding is read-only)
export let kayitSira: Promise<unknown> = Promise.resolve(); // saves are sent one after another, so the server never writes an older state after a newer one
export const kaydetSimdi = () => {
  clearTimeout(kt);
  if (!S) return Promise.resolve();
  const p = kayitSira
    .then(() => api('/api/state', toStored(S)))
    .then((r) => {
      if (r.durum !== 'ok') tost(L('Kaydedilemedi: ', 'Could not save: ') + String(r.durum).slice(0, 120));
      return r;
    });
  kayitSira = p.catch(() => {});
  return p;
}; // Rust also calls this when the window closes
export const kaydet = () => {
  clearTimeout(kt);
  kt = setTimeout(kaydetSimdi, 300);
};
export const A = <K extends keyof Settings>(k: K): Settings[K] | undefined => S?.ayar?.[k];
export const ara = () => $('#ara').value.trim().toLocaleLowerCase(LOC);
export const eslesir = (s: string) => {
  const q = katla(ara());
  return !q || katla(s).includes(q);
}; // accent-insensitive (see fold below)
// data.json format version. When the format changes: bump it and add a step to normal() (old saves must keep opening).
export const VERI_SURUM = 1;
export function normal(v: any): State {
  // why: data.json is parsed from disk and may be damaged: every field is checked below
  const o = v && typeof v === 'object' && !Array.isArray(v) ? v : {},
    dizi = (x: unknown): any[] => (Array.isArray(x) ? x : []),
    nesne = (x: unknown): any => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  // a damaged entry (hand-edited or cut-off file) must not stop the whole panel from drawing: tasks without text are dropped, notes get text
  const notlar = dizi(o.notlar)
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({
      ...x,
      ad: typeof x.ad === 'string' && x.ad ? x.ad : L('Not', 'Note'),
      metin: typeof x.metin === 'string' ? x.metin : '',
    }));
  const n = {
    ...o,
    todos: dizi(o.todos)
      .filter((t) => typeof t?.t === 'string')
      .map((t) => {
        if (t.alt === undefined) return t;
        const alt = dizi(t.alt)
          .filter((a) => typeof a?.t === 'string')
          .map((a) => ({ t: a.t, d: !!a.d }));
        const { alt: _, ...r } = t;
        return alt.length ? { ...r, alt } : r;
      }),
    links: dizi(o.links).filter((x) => typeof x?.a === 'string' && typeof x.u === 'string'),
    uygulamalar: dizi(o.uygulamalar).filter((x) => typeof x?.ad === 'string' && typeof x.yol === 'string'),
    aliskanlik: dizi(o.aliskanlik).filter((x) => typeof x?.ad === 'string'),
    haberKayit: dizi(o.haberKayit).filter((x) => typeof x?.l === 'string' && typeof x.b === 'string'),
    ayar: nesne(o.ayar),
    odak: nesne(o.odak),
    biten: nesne(o.biten),
    notlar: notlar.length ? notlar : [{ ad: L('Not', 'Note'), metin: typeof o.notes === 'string' ? o.notes : '' }],
  }; // the old single-note format is migrated
  delete n.notes;
  // Format steps, oldest first; each runs once for saves older than its number (a save without "surum" is format 0)
  const s = +o.surum || 0;
  if (s < 1) {
    // the second clock used to default to Warsaw: existing saves keep it, new installs start with it off
    if (n.ayar.saat2 === undefined && Object.keys(n.ayar).length) n.ayar.saat2 = 'Europe/Warsaw';
  }
  n.surum = Math.max(s, VERI_SURUM); // a save from a newer RYOCS keeps its number
  // a new card unknown to an old save is marked "closed" once; if the user opens it, it stays open
  const bl = dizi(n.ayar.kartBilinen),
    yk = ['kur', 'sistem', 'pano', 'mail', 'ekran'].filter((k) => !bl.includes(k));
  if (yk.length) {
    n.ayar.kartKapali = [...new Set([...dizi(n.ayar.kartKapali), ...yk])];
    n.ayar.kartBilinen = [...bl, ...yk];
  }
  n.aktifNot = Math.min(Math.max(0, +o.aktifNot || 0), n.notlar.length - 1);
  const sinir = gunStr(new Date(Date.now() - 90 * 864e5));
  for (const o of [n.odak, n.biten]) for (const k in o) if (k < sinir) delete o[k];
  n.odakLog = dizi(o.odakLog).filter((x) => x && typeof x.g === 'string' && x.g >= sinir && x.dk > 0); // finished work rounds {g, dk, ne}, 90 days
  return n;
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  S: (v: State) => (S = v),
});
