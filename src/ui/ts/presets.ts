import { $, esc, tost } from './core';
import { sor } from './dialog';
import { A, S, kaydet, kaydetSimdi } from './state';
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
  const l = (Array.isArray(A('yerYedek')) ? (A('yerYedek') as LayoutBackup[]) : []).filter(
    (y) => y && typeof y.ad === 'string' && y.v && typeof y.v === 'object',
  );
  $('#aYerSec').innerHTML =
    l.map((y, i) => `<option value="${i}">${esc(y.ad)} · ${new Date(y.t).toLocaleDateString(LOC)}</option>`).join('') ||
    L('<option value="">Kayıtlı yedek yok</option>', '<option value="">No saved layouts</option>');
  $('#aYerYukle').disabled = $('#aYerSilB').disabled = !l.length;
  return l;
}
// wiring, run once by main.ts at startup
export function initPresets() {
  $('#aYerKaydet').onclick = async () => {
    const a = await sor(
      L('Yerleşimi kaydet', 'Save layout'),
      [{ ad: L('Ad', 'Name'), ipucu: L('ör. Çalışma düzeni', 'e.g. Work layout'), zorunlu: 1 }],
      L('Kaydet', 'Save'),
      L(
        'Kartların yeri, boyutu ve hangilerinin açık olduğu saklanır. Aynı adlı yedeğin yerine geçer.',
        'Card places, sizes and which cards are open are saved. Replaces a layout with the same name.',
      ),
    );
    const ad = a?.[0]?.trim().slice(0, 40);
    if (!ad) return;
    S.ayar.yerYedek = [{ ad, t: Date.now(), v: yerAl() }, ...yerListe().filter((y) => y.ad !== ad)].slice(0, 10);
    kaydet();
    yerListe();
    tost(L('Yerleşim kaydedildi: ', 'Layout saved: ') + ad);
  };
  $('#aYerYukle').onclick = async () => {
    const l = yerListe(),
      y = l[+$('#aYerSec').value];
    if (!y) return;
    const once = { ad: L('Önceki yerleşim (otomatik)', 'Previous layout (automatic)'), t: Date.now(), v: yerAl() };
    for (const k of YER_ANAH)
      y.v[k] === undefined ? delete S.ayar[k] : (S.ayar[k] = JSON.parse(JSON.stringify(y.v[k])));
    S.ayar.yerYedek = [once, ...l.filter((x) => x.ad !== once.ad)].slice(0, 10);
    await kaydetSimdi();
    location.reload(); // cards, sizes and open/closed state are rebuilt from scratch
  };
  $('#aYerSilB').onclick = () => {
    const l = yerListe(),
      i = +$('#aYerSec').value;
    if (!l[i]) return;
    S.ayar.yerYedek = l.filter((_, j) => j !== i);
    kaydet();
    yerListe();
    tost(L('Yedek silindi', 'Backup deleted'));
  };
}
