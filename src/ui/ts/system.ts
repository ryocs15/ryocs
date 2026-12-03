import { api, esc } from './core';
import { isHidden } from './visibility';
import { setHtml, durationText } from './extras';
import { S } from './state';
import { cardOpen } from './cards';
import { setters } from './test';
// System card: every 3 s while the card is open and the window visible. CPU percent is the difference of two readings: empty on the first read.
// CPU of the last minute (20 readings, 3 s apart) for the small line next to the CPU value; cleared after a pause
export let cpuHistory: number[] = [],
  cpuLastTime = 0;
export async function drawSystem() {
  if (!S || !cardOpen('sistem') || isHidden()) return;
  const r = await api('/api/system'),
    v = r.status === 'ok' && r.data;
  if (!v) return setHtml('#system', L('<p class="m">Could not read system info.</p>'));
  if (Date.now() - cpuLastTime > 1e4) cpuHistory = [];
  cpuLastTime = Date.now();
  if (typeof v.cpu === 'number') cpuHistory = [...cpuHistory, v.cpu].slice(-20);
  const gb = (b: number) => (b / 2 ** 30).toLocaleString(LOC, { maximumFractionDigits: b < 1e10 ? 1 : 0 });
  // a bar at 90 % or more (a full disk, memory) is drawn in the warning colour
  const bar = (name: string, percent: number, text: string, extra = '') =>
    `<div class="sysRow"><span>${name}${extra}</span><small>${text}</small></div><div class="meter${percent >= 90 ? ' full' : ''}"><i style="width:${Math.min(100, Math.max(0, percent))}%"></i></div>`;
  const curve =
    cpuHistory.length > 1
      ? `<svg class="sysCurve" viewBox="0 0 57 14" preserveAspectRatio="none" aria-hidden="true"><polyline points="${cpuHistory.map((c, i) => `${(i + 20 - cpuHistory.length) * 3},${(13 - c * 0.12).toFixed(1)}`).join(' ')}"/></svg>`
      : '';
  const battery = v.battery,
    remaining = battery?.remaining! > 0 ? ' · ' + durationText(battery!.remaining * 1e3) + L(' left') : '';
  setHtml(
    '#system',
    (typeof v.cpu === 'number'
      ? bar(L('CPU'), v.cpu, pct(Math.round(v.cpu)), curve)
      : bar(L('CPU'), 0, L('measuring…'))) +
      (v.memory
        ? bar(
            L('Memory'),
            100 * (1 - v.memory.free / v.memory.total),
            `${gb(v.memory.total - v.memory.free)} / ${gb(v.memory.total)} GB`,
          )
        : '') +
      (Array.isArray(v.disks) ? v.disks : v.disk ? [{ name: '', ...v.disk }] : [])
        .map((d: { name?: string; free: number; total: number }) =>
          bar(
            'Disk' + (d.name ? ' ' + esc(d.name) : ''),
            100 * (1 - d.free / d.total),
            `${gb(d.free)}${L(' GB free / ')}${gb(d.total)} GB`,
          ),
        )
        .join('') +
      (battery
        ? bar(L('Battery'), battery.percent, pct(battery.percent) + (battery.charging ? L(' · charging') : remaining))
        : '') +
      (v.uptime > 0
        ? `<small class="sysOpen">${L('Up for ')}${v.uptime < 864e2 ? durationText(v.uptime * 1e3) : Math.floor(v.uptime / 864e2) + L(' d ') + Math.floor((v.uptime % 864e2) / 3600) + L(' h')}</small>`
        : ''),
  );
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  cpuHistory: (v: number[]) => (cpuHistory = v),
  cpuLastTime: (v: number) => (cpuLastTime = v),
});
