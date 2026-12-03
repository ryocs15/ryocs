import type { Replies, Reply } from './types';
import { $, api, esc, toast } from './core';
import { showMenu } from './menu';
import { cardSubmenu } from './clock';
import { isHidden } from './visibility';
import { setHtml } from './extras';
import { S, save } from './state';
import { drawTasks, rowsOut, markNewRows } from './tasks';
import { drawNotes } from './notes';
import { timeAgo } from './apps';
import { cardOpen } from './cards';
import { setters } from './test';
// Clipboard history: the last 20 texts in memory (cleared when RYOCS closes; pinned ones are kept in pano.json), collected only while the card is open.
// Copies that password managers mark "exclude from history" are skipped on the Rust side. Clicking a row copies the text again.
// clipList: [{m: text, t: copied (ms), s: pinned}]; clipVersion: the server's version of the list we have (only a change is sent)
export let clipList: { m: string; t?: number; s?: boolean }[] = [],
  clipPaused = false,
  clipVersion = 0,
  clipDrawnAt = 0;
try {
  clipPaused = localStorage[STORAGE.clipboardPaused] === '1';
} catch {}
export async function applyClipboard(clear?: boolean) {
  const open = !!S && cardOpen('pano');
  // closing the card and "Clear" both drop the unpinned copies; pinned ones stay until you unpin or delete them (an undone close
  // must not lose them, nor a start whose data could not load)
  const r = await api('/api/clipboard', { on: open && !clipPaused, ...(!open || clear ? { clear: true } : {}) });
  $('#clipPause').textContent = clipPaused ? L('Resume') : L('Pause');
  $('#clipPause').title = clipPaused ? L('Collect copied text again') : L('Stop collecting copied text');
  drawClipboard(r);
}
// every 2 s: only the version is exchanged until something changes; the "… ago" times are redrawn once a minute
export async function pollClipboard() {
  if (S && cardOpen('pano') && !isHidden()) drawClipboard(await api('/api/clipboard', { version: clipVersion }));
}
export function drawClipboard(r: Reply<Replies['/api/clipboard']>) {
  if (r.status !== 'ok' || (!Array.isArray(r.data?.list) && r.data?.version !== clipVersion))
    return setHtml('#clips', L('<p class="m">Could not read the clipboard.</p>'));
  if (Array.isArray(r.data.list)) {
    clipList = r.data.list
      .map((x: string | { m: string }) => (typeof x === 'string' ? { m: x } : x))
      .filter((x: { m: string }) => typeof x?.m === 'string');
    clipVersion = r.data.version || 0;
  } else if (Date.now() - clipDrawnAt < 6e4) return;
  clipDrawnAt = Date.now();
  setHtml(
    '#clips',
    clipList
      .map(
        ({ m, t, s }, i) =>
          `<button class="clipRow${s ? ' pinned' : ''}" data-p="${i}" title="${esc(m.slice(0, 300))}"><span>${s ? '📌 ' : ''}${esc(m.trim().slice(0, 160))}</span>${t ? `<small>${timeAgo(t)}</small>` : ''}</button>`,
      )
      .join('') ||
      `<p class="m">${clipPaused ? L('Paused: your copies are not being collected.') : L('Text you copy appears here. Cleared when RYOCS closes; what you pin stays.')}</p>`,
  );
  markNewRows(
    'pano',
    [...$('#clips').querySelectorAll<HTMLElement>('[data-p]')].map((b): [HTMLElement, string | undefined] => [
      b,
      clipList[+b.dataset.p!]?.m,
    ]),
  );
}
// server change from the menu: the answer carries the new list
export const clipboardAction = async (b: unknown) => {
  drawClipboard(await api('/api/clipboard', b));
};
export function clipboardMenu(x: number, y: number, m: string) {
  const o = clipList.find((x) => x.m === m);
  showMenu(x, y, [
    o ? [o.s ? L('Unpin') : L('Pin'), () => clipboardAction({ pin: { m, on: !o.s } })] : 0,
    o
      ? [
          L('Delete'),
          () => rowsOut([$(`#clips [data-p="${clipList.indexOf(o)}"]`)], () => clipboardAction({ delete: m })),
          'danger',
        ]
      : 0,
    null,
    L('Send to'),
    [
      L('Add as task'),
      () => {
        S.todos.push({ text: m.split('\n')[0].slice(0, 300), done: false });
        drawTasks();
        save();
        toast(L('Added to tasks'));
      },
    ],
    [
      L('Add to note'),
      () => {
        const n = S.noteList[S.activeNote];
        n.text += (n.text && !n.text.endsWith('\n') ? '\n' : '') + m;
        n.t = Date.now();
        drawNotes();
        save();
        toast(`"${n.name}" ${L('note updated')}`);
      },
    ],
    null,
    cardSubmenu('pano'),
  ]);
}
// wiring, run once by main.ts at startup
export function initClipboard() {
  $('#clips').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-p]'),
      m = b && clipList[+b.dataset.p!]?.m;
    if (m)
      navigator.clipboard.writeText(m).then(
        () => toast(L('Copied to clipboard')),
        () => toast(L('Could not copy')),
      );
  };
  $('#clipPause').onclick = () => {
    clipPaused = !clipPaused;
    try {
      localStorage[STORAGE.clipboardPaused] = clipPaused ? '1' : '';
    } catch {}
    applyClipboard();
  };
  $('#clipClear').onclick = () => applyClipboard(true);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  clipList: (v: typeof clipList) => (clipList = v),
  clipVersion: (v: number) => (clipVersion = v),
});
