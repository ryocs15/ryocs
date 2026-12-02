import { $, IKON, K, SVG, api, bildir, esc, gunStr, tost } from './core';
import { pencere } from './dialog';
import { A, S, kaydet } from './state';
import { haftaOzet, pztGun } from './summary';
import { KOLON, kartAd } from './layout';
// diagnosis for "animations stutter": frames per second as is and with the moving background hidden, and what draws them (GPU or software)
export const kareSay = (ms: number) =>
  new Promise<{ fps: number; uz: number }>((r) => {
    let n = 0,
      uz = 0;
    const t0 = performance.now();
    let son = t0;
    const f = (t: number) => {
      n++;
      uz = Math.max(uz, t - son);
      son = t;
      t - t0 < ms ? requestAnimationFrame(f) : r({ fps: Math.round((n * 1e3) / (t - t0)), uz: Math.round(uz) });
    };
    requestAnimationFrame(f);
  });
export async function kareOlc() {
  tost(
    L('Kare hızı ölçülüyor (6 sn), pencereyi önde tutun…', 'Measuring the frame rate (6 s), keep the window in front…'),
  );
  const a = await kareSay(3000),
    ar = $('#arka');
  ar.style.display = 'none';
  const b = await kareSay(3000);
  ar.style.display = '';
  let gpu = '?';
  try {
    const g = document.createElement('canvas').getContext('webgl'),
      e = g?.getExtension('WEBGL_debug_renderer_info');
    gpu = g ? (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl') : L('WebGL yok', 'no WebGL');
  } catch {}
  let pil = '';
  try {
    const p = await (
      navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> }
    ).getBattery?.();
    if (p)
      pil = ` · ${L('pil', 'battery')} ${Math.round(p.level * 100)}%${p.charging ? L(' (şarjda)', ' (charging)') : ''}`;
  } catch {}
  const m = `${a.fps} fps (${L('en uzun kare', 'longest frame')} ${a.uz} ms) · ${L('arka plan gizli', 'background hidden')}: ${b.fps} fps (${b.uz} ms) · ${L('cam', 'glass')}: ${A('cam') ? L('açık', 'on') : L('kapalı', 'off')} · ${L('arka plan', 'background')}: ${K.dataset.arka || '-'} · ${L('animasyon', 'animation')}: ${K.dataset.anim || L('açık', 'on')} · ${innerWidth}×${innerHeight}@${devicePixelRatio}${pil} · GPU: ${gpu}`;
  api('/api/log', { mesaj: 'kare: ' + m });
  pencere(
    `<div class="ic"><div class="dh"><h1>${L('Kare hızı', 'Frame rate')}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}</button></div><p class="m" style="user-select:text">${esc(m)}</p></div>`,
  );
}
// diagnosis for "cards overlap": each column's cards with their boxes and size rules, and which ones overlap
export function yerOlc() {
  const sat = [],
    ust = [];
  for (const [k, s] of Object.entries(KOLON)) {
    const c = $(s)!,
      l = ([...c.children] as HTMLElement[]).filter(kartAd);
    sat.push(
      `${k} (${Math.round(c.clientHeight)}/${c.scrollHeight}${c.style.gridTemplateRows ? ' rows ' + c.style.gridTemplateRows : ''})`,
    );
    for (const e of l) {
      const r = e.getBoundingClientRect(),
        cs = getComputedStyle(e);
      sat.push(
        `  ${kartAd(e)} y${Math.round(r.top + c.scrollTop)} h${Math.round(r.height)} içerik${e.scrollHeight} min${cs.minHeight} max${cs.maxHeight} ${e.className} ${cs.transform !== 'none' ? cs.transform : ''}`,
      );
    }
    for (let i = 0; i < l.length; i++)
      for (let j = i + 1; j < l.length; j++) {
        const r = l[i].getBoundingClientRect(),
          q = l[j].getBoundingClientRect(),
          y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
        if (y > 1 && Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1)
          ust.push(`${kartAd(l[i])}/${kartAd(l[j])} ${Math.round(y)}px`);
      }
  }
  const m =
    `${L('çakışan', 'overlapping')}: ${ust.join(', ') || L('yok', 'none')} · ${innerWidth}×${innerHeight}\n` +
    sat.join('\n');
  api('/api/log', { mesaj: 'yer: ' + m.replace(/\n/g, ' | ') });
  pencere(
    `<div class="ic"><div class="dh"><h1>${L('Yerleşim', 'Layout')}</h1><button class="rb" data-kapat aria-label="${L('Kapat', 'Close')}" title="${L('Kapat (Esc)', 'Close (Esc)')}">${SVG(IKON.kapat)}</button></div><pre class="m" style="user-select:text;white-space:pre-wrap;font-size:11px">${esc(m)}</pre></div>`,
    true,
  );
}
export function haftaBildir(n = new Date()) {
  if (!S || A('haftaOzet') === false) return;
  let son: Date = pztGun(n);
  son.setDate(son.getDate() + 6);
  son.setHours(20, 0, 0, 0); // this week's Sunday 20:00
  if (son > n) son.setDate(son.getDate() - 7); // the last one that has passed
  const k = gunStr(son);
  if (S.haftaOzet === k) return;
  const ilk = S.haftaOzet === undefined;
  S.haftaOzet = k;
  kaydet();
  if (ilk || (n as unknown as number) - (son as unknown as number) > 28 * 36e5) return; // first run of this version, or too late: no notification about an old week
  const bas = pztGun(son);
  bildir(
    L('Haftalık özetin hazır', 'Your weekly summary is ready'),
    L('Ctrl+F → "özet" ile de açabilirsin.', 'You can also open it with Ctrl+F → "summary".'),
  );
  tost(L('Haftalık özetin hazır', 'Your weekly summary is ready'), L('Aç', 'Open'), () => haftaOzet(bas, true));
}
