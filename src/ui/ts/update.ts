import { $, api, tost } from './core';
import { kaydetSimdi } from './state';
import { setters } from './test';
import type { Reply } from './types';
// Update check: once a day (also while running in the tray for days) and from Settings → General.
// "Update" installs it in one click: Rust downloads and checks the installer, runs it silently, RYOCS quits and starts again.
export let gunV: { newer: boolean; latest: string; version: string } | null = null;
export const gunYaz = (m?: string) => {
  $('#aGunD').textContent =
    m || (gunV ? (gunV.newer ? L('new version available: ') + gunV.latest : L('up to date · ') + gunV.version) : '');
  $('#aGunB').textContent = gunV?.newer ? L('Update') : L('Check now');
};
export let gunKuruyor = false;
export async function gunKur() {
  if (gunKuruyor) return;
  gunKuruyor = true;
  gunYaz(L('downloading and checking…'));
  tost(L('Downloading the update…'));
  const k = (await kaydetSimdi()) as Reply | undefined; // the installer closes RYOCS: nothing may be left unsaved
  const r = k?.status === 'ok' ? await api('/api/update/install', {}) : { status: L('the data could not be saved') };
  if (r.status === 'ok') return tost(L('RYOCS is updating and will open again shortly'));
  gunKuruyor = false;
  gunYaz(L('could not update: ') + String(r.status).slice(0, 100));
  tost(L('Could not update: ') + String(r.status).slice(0, 100));
}
export async function guncelle(elle?: boolean) {
  const r = await api('/api/update');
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
  if (gunV.newer && (elle || once !== gunV.latest)) {
    try {
      localStorage.gunGoster = gunV.latest;
    } catch {}
    tost(L('A new version is available: RYOCS ') + gunV.latest, L('Update'), gunKur);
  } // the toast once per new version
  else if (elle && !gunV.newer) tost(L('RYOCS is up to date'));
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
  $('#aGunB').onclick = () => (gunV?.newer ? gunKur() : guncelle(true));
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  gunKuruyor: (v: boolean) => (gunKuruyor = v),
});
