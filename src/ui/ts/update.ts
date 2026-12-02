import { $, api, tost } from './core';
import { kaydetSimdi } from './state';
import { setters } from './test';
import type { Reply } from './types';
// Update check: once a day (also while running in the tray for days) and from Settings → General.
// "Update" installs it in one click: Rust downloads and checks the installer, runs it silently, RYOCS quits and starts again.
export let gunV: { yeni: boolean; son: string; surum: string } | null = null;
export const gunYaz = (m?: string) => {
  $('#aGunD').textContent =
    m ||
    (gunV
      ? gunV.yeni
        ? L('yeni sürüm var: ', 'new version available: ') + gunV.son
        : L('güncel · ', 'up to date · ') + gunV.surum
      : '');
  $('#aGunB').textContent = gunV?.yeni ? L('Güncelle', 'Update') : L('Şimdi denetle', 'Check now');
};
export let gunKuruyor = false;
export async function gunKur() {
  if (gunKuruyor) return;
  gunKuruyor = true;
  gunYaz(L('indiriliyor ve doğrulanıyor…', 'downloading and checking…'));
  tost(L('Güncelleme indiriliyor…', 'Downloading the update…'));
  const k = (await kaydetSimdi()) as Reply | undefined; // the installer closes RYOCS: nothing may be left unsaved
  const r =
    k?.durum === 'ok'
      ? await api('/api/guncelle', {})
      : { durum: L('veriler kaydedilemedi', 'the data could not be saved') };
  if (r.durum === 'ok')
    return tost(L('RYOCS güncelleniyor, birazdan yeniden açılacak', 'RYOCS is updating and will open again shortly'));
  gunKuruyor = false;
  gunYaz(L('güncellenemedi: ', 'could not update: ') + String(r.durum).slice(0, 100));
  tost(L('Güncellenemedi: ', 'Could not update: ') + String(r.durum).slice(0, 100));
}
export async function guncelle(elle?: boolean) {
  const r = await api('/api/guncelleme');
  if (r.durum !== 'ok') {
    if (elle) gunYaz(L('denetlenemedi: ', 'could not check: ') + String(r.durum).slice(0, 80));
    return;
  }
  gunV = r.veri as NonNullable<typeof gunV>;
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
    tost(L('Yeni sürüm var: RYOCS ', 'A new version is available: RYOCS ') + gunV.son, L('Güncelle', 'Update'), gunKur);
  } // the toast once per new version
  else if (elle && !gunV.yeni) tost(L('RYOCS güncel', 'RYOCS is up to date'));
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
