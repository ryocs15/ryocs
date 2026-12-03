import { $, api, tost } from './core';
import { kapat, pencere, sor } from './dialog';
import { kaydetSimdi } from './state';
import { dugmeSw } from './settings';
import { veriDegistir } from './setup';
import type { Replies, Reply } from './types';
// OneDrive sync (Settings → Data). If both computers have changes, the user is asked which one stays; the loser stays in the backups.
export let esDurum = '';
export const setEsDurum = (v: string) => {
  esDurum = v;
}; // other modules assign through these (an imported binding is read-only)
export function esitleYaz(r: Reply<Replies['/api/sync']>) {
  const v = r.status === 'ok' && r.data ? r.data : { status: 'error' };
  esDurum = v.status;
  $('#aEs').setAttribute('aria-checked', !!v.on);
  $('#aEsCoz').hidden = v.status !== 'conflict';
  $('#aEsPar').hidden = !v.on;
  const sif = v.password ? L(' · password-encrypted') : L(' · copy not encrypted (Password…)');
  $('#aEsD').textContent =
    (
      {
        off: L('off') + (v.folder ? ' · ' + v.folder : ''),
        ok: L('on · ') + v.folder + '\\RYOCS' + sif,
        updated: L('on · ') + v.folder + '\\RYOCS' + sif,
        password: L('The OneDrive copy has a password: enter it on this computer'),
        remote_newer: L('OneDrive has newer data; it will be loaded when RYOCS restarts'),
        unreadable: L('The OneDrive copy cannot be read right now: sync is waiting'),
        no_folder: L('OneDrive folder not found'),
        conflict: L('different changes on two computers: sync is waiting'),
      } as Record<string, string>
    )[v.status] || L('could not read status: ') + String(r.status).slice(0, 80);
  return v;
}
export function esitleBildir() {
  const d = esDurum;
  esDurum = '';
  if (d === 'updated') tost(L('Loaded the newer data from OneDrive'));
  else if (d === 'unreadable') tost(L('The OneDrive copy cannot be read right now: sync is waiting'));
  else if (d === 'conflict') esitleSor();
  else if (d === 'password') tost(L('The OneDrive copy has a password: Settings → Data and backups → Password…'));
} // once at startup
export async function esitleSor() {
  const d = pencere(
    `${L('<div class="ic"><h1>Sync conflict</h1><p class="m">The data on this computer and on OneDrive changed differently. Which one should stay? The other is not deleted: it stays in Settings → Data and backups → "Restore from backup".</p>')}` +
      `${L('<div class="db"><button class="btn" data-kapat>Later</button><button class="btn" data-es="uzak">The OneDrive one</button><button class="btn ana" data-es="yerel">This computer\'s</button></div></div>')}`,
  );
  d.onclick = async (e) => {
    const s = (e.target as HTMLElement).dataset?.es;
    if (!s) return;
    kapat(d);
    if (s === 'uzak') return veriDegistir('/api/sync', { keep: 'remote' });
    await kaydetSimdi();
    const v = esitleYaz(await api('/api/sync', { keep: 'local' }));
    tost(v.status === 'ok' ? L("Wrote this computer's data to OneDrive") : L('Could not sync'));
  };
}
// wiring, run once by main.ts at startup
export function initSync() {
  $('#aEsCoz').onclick = esitleSor;
  // OneDrive copy password: the same on every computer; this PC keeps it encrypted. Empty = the copy is written without encryption again.
  $('#aEsPar').onclick = async () => {
    const k = await sor(
      L('OneDrive password'),
      [
        {
          ad: L('Password (at least 8 characters; empty: no encryption)'),
          tip: 'password',
        },
      ],
      L('Save'),
      L(
        'The copy on OneDrive is encrypted with this password. Enter the same password on the other computer. If you forget it the OneDrive copy cannot be opened; the data on this computer is not affected.',
      ),
    );
    if (!k) return;
    await kaydetSimdi();
    const r = await api('/api/sync', { password: k[0] });
    if (r.status !== 'ok') return tost(String(r.status).slice(0, 120));
    const v = esitleYaz(r);
    tost(k[0] ? L('OneDrive password saved') : L('The OneDrive copy is no longer encrypted'));
    if (v.status === 'remote_newer' || v.status === 'conflict') esitleSor();
  };
  dugmeSw('#aEs', async (on: boolean) => {
    let v = esitleYaz(await api('/api/sync', { on }));
    if (on && v.status === 'no_folder') {
      const k = await sor(
        L('OneDrive folder'),
        [{ ad: L('Folder path'), ipucu: L('e.g. D:\\OneDrive'), zorunlu: 1 }],
        L('Save'),
        L('The OneDrive folder was not found automatically. Type its full path.'),
      );
      v = esitleYaz(await api('/api/sync', k ? { on: true, folder: k[0] } : { on: false }));
      if (k && v.status === 'error') tost(L('Folder not found'));
    }
    if (v.status === 'conflict') esitleSor();
  });
}
