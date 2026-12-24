import { STYLES } from './styles';
import type { StyleId } from './types';
import { $, ICONS, K, SVG, api, notify, esc, dayStr, toast } from './core';
import { openWindow } from './dialog';
import { setting, S, save } from './state';
import { showWeek, mondayOf } from './summary';
import { COLUMNS, cardName } from './layout';
// diagnosis for "animations stutter": frames per second as is and with the moving background hidden, and what draws them (GPU or software)
export const countFrames = (ms: number) =>
  new Promise<{ fps: number; long: number }>((r) => {
    let n = 0,
      longFrames = 0;
    const t0 = performance.now();
    let last = t0;
    const f = (t: number) => {
      n++;
      longFrames = Math.max(longFrames, t - last);
      last = t;
      t - t0 < ms
        ? requestAnimationFrame(f)
        : r({ fps: Math.round((n * 1e3) / (t - t0)), long: Math.round(longFrames) });
    };
    requestAnimationFrame(f);
  });
export async function measureFrames() {
  toast(L('Measuring the frame rate (6 s), keep the window in front…'));
  const a = await countFrames(3000),
    backgroundEl = $('#backdrop');
  backgroundEl.style.display = 'none';
  const b = await countFrames(3000);
  backgroundEl.style.display = '';
  let gpu = '?';
  try {
    const g = document.createElement('canvas').getContext('webgl'),
      e = g?.getExtension('WEBGL_debug_renderer_info');
    gpu = g ? (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl') : L('no WebGL');
  } catch {}
  let battery = '';
  try {
    const p = await (
      navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> }
    ).getBattery?.();
    if (p) battery = ` · ${L('battery')} ${Math.round(p.level * 100)}%${p.charging ? L(' (charging)') : ''}`;
  } catch {}
  const m = `${a.fps} fps (${L('longest frame')} ${a.long} ms) · ${L('background hidden')}: ${b.fps} fps (${b.long} ms) · ${L('Style@theme')}: ${STYLES[K.dataset.style as StyleId]} · ${L('background')}: ${K.dataset.background || '-'} · ${L('animation')}: ${K.dataset.anim || L('on')} · ${innerWidth}×${innerHeight}@${devicePixelRatio}${battery} · GPU: ${gpu}`;
  api('/api/log', { message: 'frames: ' + m });
  openWindow(
    `<div class="inner"><div class="dh"><h1>${L('Frame rate')}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div><p class="m" style="user-select:text">${esc(m)}</p></div>`,
  );
}
// diagnosis for "cards overlap": each column's cards with their boxes and size rules, and which ones overlap
export function measureLayout() {
  const lines = [],
    rowsAbove = [];
  for (const [k, s] of Object.entries(COLUMNS)) {
    const c = $(s)!,
      l = ([...c.children] as HTMLElement[]).filter(cardName);
    lines.push(
      `${k} (${Math.round(c.clientHeight)}/${c.scrollHeight}${c.style.gridTemplateRows ? ' rows ' + c.style.gridTemplateRows : ''})`,
    );
    for (const e of l) {
      const r = e.getBoundingClientRect(),
        cs = getComputedStyle(e);
      lines.push(
        `  ${cardName(e)} y${Math.round(r.top + c.scrollTop)} h${Math.round(r.height)} content${e.scrollHeight} min${cs.minHeight} max${cs.maxHeight} ${e.className} ${cs.transform !== 'none' ? cs.transform : ''}`,
      );
    }
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        const r = l[i].getBoundingClientRect(),
          q = l[j].getBoundingClientRect(),
          y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
        if (y > 1 && Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1)
          rowsAbove.push(`${cardName(l[i])}/${cardName(l[j])} ${Math.round(y)}px`);
      }
  }
  const m =
    `${L('overlapping')}: ${rowsAbove.join(', ') || L('none')} · ${innerWidth}×${innerHeight}\n` + lines.join('\n');
  api('/api/log', { message: 'layout: ' + m.replace(/\n/g, ' | ') });
  openWindow(
    `<div class="inner"><div class="dh"><h1>${L('Layout')}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div><pre class="m" style="user-select:text;white-space:pre-wrap;font-size:calc(11px * var(--text))">${esc(m)}</pre></div>`,
    true,
  );
}
export function notifyWeek(n = new Date()) {
  if (!S || setting('weekSummary') === false) return;
  let end: Date = mondayOf(n);
  end.setDate(end.getDate() + 6);
  end.setHours(20, 0, 0, 0); // this week's Sunday 20:00
  if (end > n) end.setDate(end.getDate() - 7); // the last one that has passed
  const k = dayStr(end);
  if (S.weekSummaryDay === k) return;
  const first = S.weekSummaryDay === undefined;
  S.weekSummaryDay = k;
  save();
  if (first || (n as unknown as number) - (end as unknown as number) > 28 * 36e5) return; // first run of this version, or too late: no notification about an old week
  const start = mondayOf(end);
  notify(L('Your weekly summary is ready'), L('You can also open it with Ctrl+F → "summary".'));
  toast(L('Your weekly summary is ready'), L('Open'), () => showWeek(start, true));
}
