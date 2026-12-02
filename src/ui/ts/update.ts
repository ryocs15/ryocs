import { $, api, tost } from './core';
import { kaydetSimdi } from './state';
import { setters } from './test';
import type { Reply } from './types';
// Update check: once a day (also while running in the tray for days) and from Settings → General.
// "Update" installs it in one click: Rust downloads and checks the installer, runs it silently, RYOCS quits and starts again.
export let gunV: { yeni: boolean; son: string; surum: string } | null = null;
export const gunYaz = (m?: string) => {
  $('#aGunD').textContent =
    m || (gunV ? (gunV.yeni ? L('new version available: ') + gunV.son : L('up to date · ') + gunV.surum) : '');
  $('#aGunB').textContent = gunV?.yeni ? L('Update') : L('Check now');
};
export let gunKuruyor = false;
export async function gunKur() {
  if (gunKuruyor) return;
  gunKuruyor = true;
  gunYaz(L('downloading and checking…'));
  tost(L('Downloading the update…'));
  const k = (await kaydetSimdi()) as Reply | undefined; // the installer closes RYOCS: nothing may be left unsaved
  const r = k?.status === 'ok' ? await api('/api/guncelle', {}) : { status: L('the data could not be saved') };
  if (r.status === 'ok') return tost(L('RYOCS is updating and will open again shortly'));
  gunKuruyor = false;
  gunYaz(L('could not update: ') + String(r.status).slice(0, 100));
  tost(L('Could not update: ') + String(r.status).slice(0, 100));
}
export async function guncelle(elle?: boolean) {
  const r = await api('/api/guncelleme');
  if (r.status !== 'ok') {
    if (elle) gunYaz(L('could not check: ') + String(r.status).slice(0, 80));
    return;
  }
  gunV = r.data as NonNullable<typeof gunV>;
  let once = '';
  try {
    localStorage.gunT = Date.now();
    once = localStorage.gunGoster || '';
  } catch {}
  gunYaz();
  if (gunV.yeni && (elle || once !== gunV.son)) {
    try {
      localStorage.gunGoster = gunV.son;
    } catch {}
    tost(L('A new version is available: RYOCS ') + gunV.son, L('Update'), gunKur);
  } // the toast once per new version
  else if (elle && !gunV.yeni) tost(L('RYOCS is up to date'));
}
export const gunDenetle = () => {
  let t = 0;
  try {
    t = +localStorage.gunT || 0;
  } catch {}
  if (Date.now() - t > 864e5) guncelle();
};
// wiring, run once by main.ts at startup
export function initUpdate() {
  $('#aGunB').onclick = () => (gunV?.yeni ? gunKur() : guncelle(true));
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  gunKuruyor: (v: boolean) => (gunKuruyor = v),
});
