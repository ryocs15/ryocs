import { api, esc } from './core';
import { gizliMi } from './visibility';
import { setHtml, durationText } from './extras';
import { S } from './state';
import { kartAcik } from './cards';
import { setters } from './test';
// System card: every 3 s while the card is open and the window visible. CPU percent is the difference of two readings: empty on the first read.
// CPU of the last minute (20 readings, 3 s apart) for the small line next to the CPU value; cleared after a pause
export let cpuGecmis: number[] = [],
  cpuSonT = 0;
export async function sistem() {
  if (!S || !kartAcik('sistem') || gizliMi()) return;
  const r = await api('/api/system'),
    v = r.status === 'ok' && r.data;
  if (!v) return setHtml('#sistem', L('<p class="m">Could not read system info.</p>'));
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
  const pil = v.battery,
    kalan = pil?.remaining! > 0 ? ' · ' + durationText(pil!.remaining * 1e3) + L(' left') : '';
  setHtml(
    '#sistem',
    (typeof v.cpu === 'number'
      ? cubuk(L('CPU'), v.cpu, pct(Math.round(v.cpu)), egri)
      : cubuk(L('CPU'), 0, L('measuring…'))) +
      (v.memory
        ? cubuk(
            L('Memory'),
            100 * (1 - v.memory.free / v.memory.total),
            `${gb(v.memory.total - v.memory.free)} / ${gb(v.memory.total)} GB`,
          )
        : '') +
      (Array.isArray(v.disks) ? v.disks : v.disk ? [{ name: '', ...v.disk }] : [])
        .map((d: { name?: string; free: number; total: number }) =>
          cubuk(
            'Disk' + (d.name ? ' ' + esc(d.name) : ''),
            100 * (1 - d.free / d.total),
            `${gb(d.free)}${L(' GB free / ')}${gb(d.total)} GB`,
          ),
        )
        .join('') +
      (pil ? cubuk(L('Battery'), pil.percent, pct(pil.percent) + (pil.charging ? L(' · charging') : kalan)) : '') +
      (v.uptime > 0
        ? `<small class="sisAcik">${L('Up for ')}${v.uptime < 864e2 ? durationText(v.uptime * 1e3) : Math.floor(v.uptime / 864e2) + L(' d ') + Math.floor((v.uptime % 864e2) / 3600) + L(' h')}</small>`
        : ''),
  );
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  cpuGecmis: (v: number[]) => (cpuGecmis = v),
  cpuSonT: (v: number) => (cpuSonT = v),
});
