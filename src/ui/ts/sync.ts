import { $, api, toast } from './core';
import { closeDialog, openWindow, askForm } from './dialog';
import { S, saveNow } from './state';
import { locked } from './profile';
import { wireSwitch } from './settings';
import { replaceData } from './setup';
import type { Replies, Reply } from './types';
// OneDrive sync (Settings → Data). If both computers have changes, the user is asked which one stays; the loser stays in the backups.
export let syncStatus = '';
export const setSyncStatus = (v: string) => {
  syncStatus = v;
}; // other modules assign through these (an imported binding is read-only)
export function showSync(r: Reply<Replies['/api/sync']>) {
  const v = r.status === 'ok' && r.data ? r.data : { status: 'error' };
  syncStatus = v.status;
  $('#setSync').setAttribute('aria-checked', !!v.on);
  $('#setSyncSolve').hidden = v.status !== 'conflict';
  $('#setSyncPassword').hidden = !v.on;
  const passwordText = v.password ? L(' · password-encrypted') : L(' · copy not encrypted (Password…)');
  $('#setSyncStatus').textContent =
    (
      {
        off: L('off') + (v.folder ? ' · ' + v.folder : ''),
        ok: L('on · ') + v.folder + '\\RYOCS' + passwordText,
        updated: L('on · ') + v.folder + '\\RYOCS' + passwordText,
        password: L('The OneDrive copy has a password: enter it on this computer'),
        plain: L(
          'The OneDrive copy is not encrypted, but this computer has a password: remove it here too, or set it again on the other computer',
        ),
        remote_newer: L('OneDrive has newer data; it will be loaded when RYOCS restarts'),
        unreadable: L('The OneDrive copy cannot be read right now: sync is waiting'),
        no_folder: L('OneDrive folder not found'),
        conflict: L('different changes on two computers: sync is waiting'),
      } as Record<string, string>
    )[v.status] || L('could not read status: ') + String(r.status).slice(0, 80);
  return v;
}
export function notifySync() {
  const d = syncStatus;
  syncStatus = '';
  if (d === 'updated') toast(L('Loaded the newer data from OneDrive'));
  else if (d === 'unreadable') toast(L('The OneDrive copy cannot be read right now: sync is waiting'));
  else if (d === 'conflict') askSyncConflict();
  else if (d === 'password') toast(L('The OneDrive copy has a password: Settings → Data and backups → Password…'));
  else if (d === 'plain')
    toast(
      L(
        'The OneDrive copy is not encrypted, but this computer has a password: Settings → Data and backups → Password…',
      ),
    );
} // once at startup
// While RYOCS runs (often for days in the tray), the other computer saves to OneDrive too. Checked when the window is shown and
// every 5 minutes in the tray: newer data there is loaded (the page reloads; unsaved changes are saved first and then count as a
// conflict, never lost). Left alone, the next save here would be a conflict and sync would wait silently until a restart.
let checking = false;
export async function checkSync(ask: boolean) {
  if (!S || checking) return;
  checking = true;
  try {
    const v = showSync(await api('/api/sync', {}));
    if (v.status === 'remote_newer') await replaceData('/api/sync', { startup: true });
    else if (v.status === 'conflict' && ask && !locked) askSyncConflict();
  } finally {
    checking = false;
  }
}
export async function askSyncConflict() {
  const d = openWindow(
    `${L('<div class="inner"><h1>Sync conflict</h1><p class="m">The data on this computer and on OneDrive changed differently. Which one should stay? The other is not deleted: it stays in Settings → Data and backups → "Restore from backup".</p>')}` +
      `${L('<div class="db"><button class="btn" data-close>Later</button><button class="btn" data-es="remote">The OneDrive one</button><button class="btn primary" data-es="local">This computer\'s</button></div></div>')}`,
  );
  d.onclick = async (e) => {
    const s = (e.target as HTMLElement).dataset?.es;
    if (!s) return;
    closeDialog(d);
    if (s === 'remote') return replaceData('/api/sync', { keep: 'remote' });
    await saveNow();
    const v = showSync(await api('/api/sync', { keep: 'local' }));
    toast(v.status === 'ok' ? L("Wrote this computer's data to OneDrive") : L('Could not sync'));
  };
}
// wiring, run once by main.ts at startup
export function initSync() {
  $('#setSyncSolve').onclick = askSyncConflict;
  // OneDrive copy password: the same on every computer; this PC keeps it encrypted. Empty = the copy is written without encryption again.
  $('#setSyncPassword').onclick = async () => {
    const k = await askForm(
      L('OneDrive password'),
      [
        {
          label: L('Password (at least 8 characters; empty: no encryption)'),
          type: 'password',
        },
      ],
      L('Save'),
      L(
        'The copy on OneDrive is encrypted with this password. Enter the same password on the other computer. If you forget it the OneDrive copy cannot be opened; the data on this computer is not affected.',
      ),
    );
    if (!k) return;
    await saveNow();
    const r = await api('/api/sync', { password: k[0] });
    if (r.status !== 'ok') return toast(String(r.status).slice(0, 120));
    const v = showSync(r);
    toast(k[0] ? L('OneDrive password saved') : L('The OneDrive copy is no longer encrypted'));
    if (v.status === 'remote_newer' || v.status === 'conflict') askSyncConflict();
  };
  wireSwitch('#setSync', async (on: boolean) => {
    let v = showSync(await api('/api/sync', { on }));
    if (on && v.status === 'no_folder') {
      const k = await askForm(
        L('OneDrive folder'),
        [{ label: L('Folder path'), hint: L('e.g. D:\\OneDrive'), required: 1 }],
        L('Save'),
        L('The OneDrive folder was not found automatically. Type its full path.'),
      );
      v = showSync(await api('/api/sync', k ? { on: true, folder: k[0] } : { on: false }));
      if (k && v.status === 'error') toast(L('Folder not found'));
    }
    if (v.status === 'conflict') askSyncConflict();
  });
}
