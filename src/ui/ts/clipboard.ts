import type { Replies, Reply } from './types';
import { $, api, esc, toast } from './core';
import { showMenu } from './menu';
import { kartAltMenu } from './clock';
import { gizliMi } from './visibility';
import { setHtml } from './extras';
import { S, save } from './state';
import { drawTasks, rowsOut, markNewRows } from './tasks';
import { drawNotes } from './notes';
import { timeAgo } from './apps';
import { kartAcik } from './cards';
import { setters } from './test';
// Clipboard history: the last 20 texts in memory (cleared when RYOCS closes; pinned ones are kept in pano.json), collected only while the card is open.
// Copies that password managers mark "exclude from history" are skipped on the Rust side. Clicking a row copies the text again.
// panoL: [{m: text, t: copied (ms), s: pinned}]; panoSurum: the server's version of the list we have (only a change is sent)
export let panoL: { m: string; t?: number; s?: boolean }[] = [],
  panoDurdu = false,
  panoSurum = 0,
  panoCizT = 0;
try {
  panoDurdu = localStorage.panoDur === '1';
} catch {}
export async function panoAyar(temizle?: boolean) {
  const acik = !!S && kartAcik('pano');
  // closing the card and "Clear" both drop the unpinned copies; pinned ones stay until you unpin or delete them (an undone close
  // must not lose them, nor a start whose data could not load)
  const r = await api('/api/clipboard', { on: acik && !panoDurdu, ...(!acik || temizle ? { clear: true } : {}) });
  $('#panoDur').textContent = panoDurdu ? L('Resume') : L('Pause');
  $('#panoDur').title = panoDurdu ? L('Collect copied text again') : L('Stop collecting copied text');
  panoCiz(r);
}
// every 2 s: only the version is exchanged until something changes; the "… ago" times are redrawn once a minute
export async function pano() {
  if (S && kartAcik('pano') && !gizliMi()) panoCiz(await api('/api/clipboard', { version: panoSurum }));
}
export function panoCiz(r: Reply<Replies['/api/clipboard']>) {
  if (r.status !== 'ok' || (!Array.isArray(r.data?.list) && r.data?.version !== panoSurum))
    return setHtml('#pano', L('<p class="m">Could not read the clipboard.</p>'));
  if (Array.isArray(r.data.list)) {
    panoL = r.data.list
      .map((x: string | { m: string }) => (typeof x === 'string' ? { m: x } : x))
      .filter((x: { m: string }) => typeof x?.m === 'string');
    panoSurum = r.data.version || 0;
  } else if (Date.now() - panoCizT < 6e4) return;
  panoCizT = Date.now();
  setHtml(
    '#pano',
    panoL
      .map(
        ({ m, t, s }, i) =>
          `<button class="pn${s ? ' sabit' : ''}" data-p="${i}" title="${esc(m.slice(0, 300))}"><span>${s ? '📌 ' : ''}${esc(m.trim().slice(0, 160))}</span>${t ? `<small>${timeAgo(t)}</small>` : ''}</button>`,
      )
      .join('') ||
      `<p class="m">${panoDurdu ? L('Paused: your copies are not being collected.') : L('Text you copy appears here. Cleared when RYOCS closes; what you pin stays.')}</p>`,
  );
  markNewRows(
    'pano',
    [...$('#pano').querySelectorAll<HTMLElement>('[data-p]')].map((b): [HTMLElement, string | undefined] => [
      b,
      panoL[+b.dataset.p!]?.m,
    ]),
  );
}
// server change from the menu: the answer carries the new list
export const panoIs = async (b: unknown) => {
  panoCiz(await api('/api/clipboard', b));
};
export function panoMenu(x: number, y: number, m: string) {
  const o = panoL.find((x) => x.m === m);
  showMenu(x, y, [
    o ? [o.s ? L('Unpin') : L('Pin'), () => panoIs({ pin: { m, on: !o.s } })] : 0,
    o
      ? [L('Delete'), () => rowsOut([$(`#pano [data-p="${panoL.indexOf(o)}"]`)], () => panoIs({ delete: m })), 'teh']
      : 0,
    null,
    L('Send to'),
    [
      L('Add as task'),
      () => {
        S.todos.push({ t: m.split('\n')[0].slice(0, 300), d: false });
        drawTasks();
        save();
        toast(L('Added to tasks'));
      },
    ],
    [
      L('Add to note'),
      () => {
        const n = S.notlar[S.aktifNot];
        n.metin += (n.metin && !n.metin.endsWith('\n') ? '\n' : '') + m;
        n.t = Date.now();
        drawNotes();
        save();
        toast(`"${n.ad}" ${L('note updated')}`);
      },
    ],
    null,
    kartAltMenu('pano'),
  ]);
}
// wiring, run once by main.ts at startup
export function initClipboard() {
  $('#pano').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-p]'),
      m = b && panoL[+b.dataset.p!]?.m;
    if (m)
      navigator.clipboard.writeText(m).then(
        () => toast(L('Copied to clipboard')),
        () => toast(L('Could not copy')),
      );
  };
  $('#panoDur').onclick = () => {
    panoDurdu = !panoDurdu;
    try {
      localStorage.panoDur = panoDurdu ? '1' : '';
    } catch {}
    panoAyar();
  };
  $('#panoSil').onclick = () => panoAyar(true);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  panoL: (v: typeof panoL) => (panoL = v),
  panoSurum: (v: number) => (panoSurum = v),
});
