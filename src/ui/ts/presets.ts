import { $, esc, toast } from './core';
import { sor } from './dialog';
import { setting, S, save, saveNow } from './state';
import type { LayoutBackup, Settings } from './types';
// Layout backups (Settings → Appearance): S.ayar.yerYedek=[{ad,t,v}], at most 10. Before applying, the current state is kept as "Previous layout".
export const YER_ANAH: (keyof Settings)[] = [
  'yerlesim',
  'kartBoy',
  'sutunEn',
  'yanOran',
  'kartMin',
  'kartKapali',
  'kartGizle',
];
export const yerAl = () =>
  JSON.parse(
    JSON.stringify(Object.fromEntries(YER_ANAH.filter((k) => S.ayar[k] !== undefined).map((k) => [k, S.ayar[k]]))),
  );
export function yerListe() {
  const l = (Array.isArray(setting('yerYedek')) ? (setting('yerYedek') as LayoutBackup[]) : []).filter(
    (y) => y && typeof y.ad === 'string' && y.v && typeof y.v === 'object',
  );
  $('#aYerSec').innerHTML =
    l.map((y, i) => `<option value="${i}">${esc(y.ad)} · ${new Date(y.t).toLocaleDateString(LOC)}</option>`).join('') ||
    L('<option value="">No saved layouts</option>');
  $('#aYerYukle').disabled = $('#aYerSilB').disabled = !l.length;
  return l;
}
// wiring, run once by main.ts at startup
export function initPresets() {
  $('#aYerKaydet').onclick = async () => {
    const a = await sor(
      L('Save layout'),
      [{ ad: L('Name'), ipucu: L('e.g. Work layout'), zorunlu: 1 }],
      L('Save'),
      L('Card places, sizes and which cards are open are saved. Replaces a layout with the same name.'),
    );
    const ad = a?.[0]?.trim().slice(0, 40);
    if (!ad) return;
    S.ayar.yerYedek = [{ ad, t: Date.now(), v: yerAl() }, ...yerListe().filter((y) => y.ad !== ad)].slice(0, 10);
    save();
    yerListe();
    toast(L('Layout saved: ') + ad);
  };
  $('#aYerYukle').onclick = async () => {
    const l = yerListe(),
      y = l[+$('#aYerSec').value];
    if (!y) return;
    const once = { ad: L('Previous layout (automatic)'), t: Date.now(), v: yerAl() };
    for (const k of YER_ANAH)
      y.v[k] === undefined ? delete S.ayar[k] : (S.ayar[k] = JSON.parse(JSON.stringify(y.v[k])));
    S.ayar.yerYedek = [once, ...l.filter((x) => x.ad !== once.ad)].slice(0, 10);
    await saveNow();
    location.reload(); // cards, sizes and open/closed state are rebuilt from scratch
  };
  $('#aYerSilB').onclick = () => {
    const l = yerListe(),
      i = +$('#aYerSec').value;
    if (!l[i]) return;
    S.ayar.yerYedek = l.filter((_, j) => j !== i);
    save();
    yerListe();
    toast(L('Backup deleted'));
  };
}
