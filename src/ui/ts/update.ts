import { $, api, toast } from './core';
import { saveNow } from './state';
import { setters } from './test';
import type { Reply } from './types';
// Update check: once a day (also while running in the tray for days) and from Settings → General.
// "Update" installs it in one click: Rust downloads and checks the installer, runs it silently, RYOCS quits and starts again.
export let updateInfo: { newer: boolean; latest: string; version: string } | null = null;
export const showUpdate = (m?: string) => {
  $('#setUpdateStatus').textContent =
    m ||
    (updateInfo
      ? updateInfo.newer
        ? L('new version available: ') + updateInfo.latest
        : L('up to date · ') + updateInfo.version
      : '');
  $('#setUpdateBtn').textContent = updateInfo?.newer ? L('Update') : L('Check now');
};
export let updating = false;
export async function installUpdate() {
  if (updating) return;
  updating = true;
  showUpdate(L('downloading and checking…'));
  toast(L('Downloading the update…'));
  const k = (await saveNow()) as Reply | undefined; // the installer closes RYOCS: nothing may be left unsaved
  const r = k?.status === 'ok' ? await api('/api/update/install', {}) : { status: L('the data could not be saved') };
  if (r.status === 'ok') return toast(L('RYOCS is updating and will open again shortly'));
  updating = false;
  showUpdate(L('could not update: ') + String(r.status).slice(0, 100));
  toast(L('Could not update: ') + String(r.status).slice(0, 100));
}
export async function checkUpdate(manual?: boolean) {
  const r = await api('/api/update');
  if (r.status !== 'ok') {
    if (manual) showUpdate(L('could not check: ') + String(r.status).slice(0, 80));
    return;
  }
  updateInfo = r.data as NonNullable<typeof updateInfo>;
  let shownBefore = '';
  try {
    localStorage[STORAGE.updateChecked] = Date.now();
    shownBefore = localStorage[STORAGE.updateShown] || '';
  } catch {}
  showUpdate();
  if (updateInfo.newer && (manual || shownBefore !== updateInfo.latest)) {
    try {
      localStorage[STORAGE.updateShown] = updateInfo.latest;
    } catch {}
    toast(L('A new version is available: RYOCS ') + updateInfo.latest, L('Update'), installUpdate);
  } // the toast once per new version
  else if (manual && !updateInfo.newer) toast(L('RYOCS is up to date'));
}
export const checkUpdateDaily = () => {
  let t = 0;
  try {
    t = +localStorage[STORAGE.updateChecked] || 0;
  } catch {}
  if (Date.now() - t > 864e5) checkUpdate();
};
// wiring, run once by main.ts at startup
export function initUpdate() {
  $('#setUpdateBtn').onclick = () => (updateInfo?.newer ? installUpdate() : checkUpdate(true));
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  updating: (v: boolean) => (updating = v),
});
