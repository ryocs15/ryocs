import type { Reply } from './types';
import { $, api, esc, tost } from './core';
import { menu } from './menu';
import { kartAltMenu } from './clock';
import { gizliMi } from './visibility';
import { ekYaz } from './extras';
import { S, kaydet } from './state';
import { ciz, satirCik, yeniSatirlar } from './tasks';
import { notCiz } from './notes';
import { oncesi } from './apps';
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
  const r = await api('/api/pano', { acik: acik && !panoDurdu, ...(!acik || temizle ? { temizle: true } : {}) });
  $('#panoDur').textContent = panoDurdu ? L('Devam et', 'Resume') : L('Duraklat', 'Pause');
  $('#panoDur').title = panoDurdu
    ? L('Kopyalananları yeniden topla', 'Collect copied text again')
    : L('Kopyalananları toplamayı durdur', 'Stop collecting copied text');
  panoCiz(r);
}
// every 2 s: only the version is exchanged until something changes; the "… ago" times are redrawn once a minute
export async function pano() {
  if (S && kartAcik('pano') && !gizliMi()) panoCiz(await api('/api/pano', { surum: panoSurum }));
}
export function panoCiz(r: Reply) {
  if (r.durum !== 'ok' || (!Array.isArray(r.veri?.liste) && r.veri?.surum !== panoSurum))
    return ekYaz('#pano', L('<p class="m">Pano okunamadı.</p>', '<p class="m">Could not read the clipboard.</p>'));
  if (Array.isArray(r.veri.liste)) {
    panoL = r.veri.liste
      .map((x: string | { m: string }) => (typeof x === 'string' ? { m: x } : x))
      .filter((x: { m: string }) => typeof x?.m === 'string');
    panoSurum = r.veri.surum || 0;
  } else if (Date.now() - panoCizT < 6e4) return;
  panoCizT = Date.now();
  ekYaz(
    '#pano',
    panoL
      .map(
        ({ m, t, s }, i) =>
          `<button class="pn${s ? ' sabit' : ''}" data-p="${i}" title="${esc(m.slice(0, 300))}"><span>${s ? '📌 ' : ''}${esc(m.trim().slice(0, 160))}</span>${t ? `<small>${oncesi(t)}</small>` : ''}</button>`,
      )
      .join('') ||
      `<p class="m">${panoDurdu ? L('Duraklatıldı: kopyaladıkların toplanmıyor.', 'Paused: your copies are not being collected.') : L('Kopyaladığın metinler burada görünür. RYOCS kapanınca silinir; sabitlediklerin kalır.', 'Text you copy appears here. Cleared when RYOCS closes; what you pin stays.')}</p>`,
  );
  yeniSatirlar(
    'pano',
    [...$('#pano').querySelectorAll<HTMLElement>('[data-p]')].map((b): [HTMLElement, string | undefined] => [
      b,
      panoL[+b.dataset.p!]?.m,
    ]),
  );
}
// server change from the menu: the answer carries the new list
export const panoIs = async (b: unknown) => {
  panoCiz(await api('/api/pano', b));
};
export function panoMenu(x: number, y: number, m: string) {
  const o = panoL.find((x) => x.m === m);
  menu(x, y, [
    o ? [o.s ? L('Sabitlemeyi kaldır', 'Unpin') : L('Sabitle', 'Pin'), () => panoIs({ sabitle: { m, on: !o.s } })] : 0,
    o
      ? [
          L('Sil', 'Delete'),
          () => satirCik([$(`#pano [data-p="${panoL.indexOf(o)}"]`)], () => panoIs({ sil: m })),
          'teh',
        ]
      : 0,
    null,
    L('Gönder', 'Send to'),
    [
      L('Görev olarak ekle', 'Add as task'),
      () => {
        S.todos.push({ t: m.split('\n')[0].slice(0, 300), d: false });
        ciz();
        kaydet();
        tost(L('Görevlere eklendi', 'Added to tasks'));
      },
    ],
    [
      L('Nota ekle', 'Add to note'),
      () => {
        const n = S.notlar[S.aktifNot];
        n.metin += (n.metin && !n.metin.endsWith('\n') ? '\n' : '') + m;
        n.t = Date.now();
        notCiz();
        kaydet();
        tost(`"${n.ad}" ${L('notuna eklendi', 'note updated')}`);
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
        () => tost(L('Panoya kopyalandı', 'Copied to clipboard')),
        () => tost(L('Kopyalanamadı', 'Could not copy')),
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
