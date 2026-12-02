import { api, esc } from './core';
import { gizliMi } from './visibility';
import { ekYaz, sureYaz } from './extras';
import { S } from './state';
import { kartAcik } from './cards';
import { setters } from './test';
// System card: every 3 s while the card is open and the window visible. CPU percent is the difference of two readings: empty on the first read.
// CPU of the last minute (20 readings, 3 s apart) for the small line next to the CPU value; cleared after a pause
export let cpuGecmis: number[] = [],
  cpuSonT = 0;
export async function sistem() {
  if (!S || !kartAcik('sistem') || gizliMi()) return;
  const r = await api('/api/sistem'),
    v = r.durum === 'ok' && r.veri;
  if (!v)
    return ekYaz(
      '#sistem',
      L('<p class="m">Sistem bilgisi alınamadı.</p>', '<p class="m">Could not read system info.</p>'),
    );
  if (Date.now() - cpuSonT > 1e4) cpuGecmis = [];
  cpuSonT = Date.now();
  if (typeof v.cpu === 'number') cpuGecmis = [...cpuGecmis, v.cpu].slice(-20);
  const gb = (b: number) => (b / 2 ** 30).toLocaleString(LOC, { maximumFractionDigits: b < 1e10 ? 1 : 0 });
  // a bar at 90 % or more (a full disk, memory) is drawn in the warning colour
  const cubuk = (ad: string, yz: number, yazi: string, ek = '') =>
    `<div class="sisS"><span>${ad}${ek}</span><small>${yazi}</small></div><div class="cizgi${yz >= 90 ? ' dolu' : ''}"><i style="width:${Math.min(100, Math.max(0, yz))}%"></i></div>`;
  const egri =
    cpuGecmis.length > 1
      ? `<svg class="sisEgri" viewBox="0 0 57 14" preserveAspectRatio="none" aria-hidden="true"><polyline points="${cpuGecmis.map((c, i) => `${(i + 20 - cpuGecmis.length) * 3},${(13 - c * 0.12).toFixed(1)}`).join(' ')}"/></svg>`
      : '';
  const pil = v.pil,
    kalan = pil?.kalan > 0 ? ' · ' + sureYaz(pil.kalan * 1e3) + L(' kaldı', ' left') : '';
  ekYaz(
    '#sistem',
    (typeof v.cpu === 'number'
      ? cubuk(L('İşlemci', 'CPU'), v.cpu, yz(Math.round(v.cpu)), egri)
      : cubuk(L('İşlemci', 'CPU'), 0, L('ölçülüyor…', 'measuring…'))) +
      (v.bellek
        ? cubuk(
            L('Bellek', 'Memory'),
            100 * (1 - v.bellek.bos / v.bellek.toplam),
            `${gb(v.bellek.toplam - v.bellek.bos)} / ${gb(v.bellek.toplam)} GB`,
          )
        : '') +
      (Array.isArray(v.diskler) ? v.diskler : v.disk ? [{ ad: '', ...v.disk }] : [])
        .map((d: { ad?: string; bos: number; toplam: number }) =>
          cubuk(
            'Disk' + (d.ad ? ' ' + esc(d.ad) : ''),
            100 * (1 - d.bos / d.toplam),
            `${gb(d.bos)}${L(' GB boş / ', ' GB free / ')}${gb(d.toplam)} GB`,
          ),
        )
        .join('') +
      (pil
        ? cubuk(L('Pil', 'Battery'), pil.yuzde, yz(pil.yuzde) + (pil.sarj ? L(' · şarjda', ' · charging') : kalan))
        : '') +
      (v.acik > 0
        ? `<small class="sisAcik">${L('Açık kalma süresi: ', 'Up for ')}${v.acik < 864e2 ? sureYaz(v.acik * 1e3) : Math.floor(v.acik / 864e2) + L(' gün ', ' d ') + Math.floor((v.acik % 864e2) / 3600) + L(' sa', ' h')}</small>`
        : ''),
  );
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  cpuGecmis: (v: number[]) => (cpuGecmis = v),
  cpuSonT: (v: number) => (cpuSonT = v),
});
