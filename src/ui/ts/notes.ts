import { $, IKON, SVG, esc, tost } from './core';
import { menu } from './menu';
import { sor } from './dialog';
import { grup, kartAltMenu } from './clock';
import { ekYaz } from './extras';
import { S, ara, kaydet } from './state';
import { gecisOynat } from './tasks';
import { setAraPos } from './search';
import { oncesi } from './apps';

// Notlar: sekmeler, yapılacak kutuları
export function notCiz() {
  $('#nsek').innerHTML =
    S.notlar
      .map(
        (n, i) =>
          `<button class="sek" data-n="${i}" aria-pressed="${i === S.aktifNot}" title="${esc(n.ad)}${L(' (çift tık: yeniden adlandır)">', ' (double-click: rename)">')}${esc(n.ad)}</button>`,
      )
      .join('') +
    `<button class="sek" data-n="+" aria-label="${L('Yeni not', 'New note')}" title="${L('Yeni not', 'New note')}">${SVG(IKON.arti)}</button>`;
  $('#not').value = S.notlar[S.aktifNot].metin;
  notSay();
  notListe();
}
// On a wide card a note list on the left (name + first line) instead of tabs
export const notIlk = () => S.aktifNot + '|' + S.notlar[S.aktifNot].metin.trim().split('\n', 1)[0].slice(0, 80); // what the list shows of the open note
export const notListe: (() => string) & { ilk?: string } = () => (
  (notListe.ilk = notIlk()),
  ($('#nliste').innerHTML =
    S.notlar
      .map(
        (n, i) =>
          `<button data-n="${i}" aria-pressed="${i === S.aktifNot}" title="${esc(n.ad)}"><b>${esc(n.ad)}</b><small>${esc(n.metin.trim().split('\n')[0].slice(0, 80)) || L('Boş not', 'Empty note')}</small></button>`,
      )
      .join('') +
    `${L('<button data-n="+" title="Yeni not"><b>+ Yeni not</b></button>', '<button data-n="+" title="New note"><b>+ New note</b></button>')}`)
);
// Notes extra: words, characters, last edit
export function notBilgi() {
  const n = S.notlar[S.aktifNot],
    m = n.metin.trim();
  ekYaz(
    '#notEk',
    m
      ? `<p>${m.split(/\s+/).length}${Ln(' kelime · ', ' words · ', m.split(/\s+/).length, ' word · ')}${n.metin.length}${Ln(' karakter', ' characters', n.metin.length, ' character')}${n.t ? ' · ' + oncesi(n.t) + L(' düzenlendi', ' edited') : ''}</p>`
      : '',
  );
}
export function notSay() {
  const q = ara(),
    m = S.notlar[S.aktifNot].metin;
  let t = '';
  if (q) {
    const n = S.notlar.reduce((a, x) => a + x.metin.toLocaleLowerCase(LOC).split(q).length - 1, 0);
    t = n + Ln(' eşleşme', ' matches', n, ' match') + (n ? L(' · Enter ile git', ' · Enter to go') : '');
  } else {
    const k = (m.match(/^\s*- \[[ xX]\]/gm) || []).length;
    if (k) t = (m.match(/^\s*- \[[xX]\]/gm) || []).length + '/' + k + ' ✓';
  }
  $('#nsay').textContent = t;
  notBilgi();
}
export const notSec = (i: number) => {
  const d = i !== S.aktifNot;
  S.aktifNot = i;
  setAraPos(0);
  notCiz();
  kaydet();
  if (d) gecisOynat('#not');
};
export async function notAdi(i: number) {
  const n = S.notlar[i],
    v = await sor(L('Notun adı', 'Note name'), [{ ad: L('Ad', 'Name'), v: n.ad, zorunlu: 1 }]);
  if (v?.[0]) {
    n.ad = v[0].slice(0, 40);
    notCiz();
    kaydet();
  }
}
// checked list items ("- [x] …") of a note, with what is nested under them (deeper indented lines)
export function isaretliSil(m: string) {
  const l = m.split('\n'),
    o = [];
  let derin = -1;
  for (const s of l) {
    const g = s.match(/^\s*/)![0].length;
    if (derin >= 0 && g > derin && s.trim()) continue;
    derin = -1;
    if (/^\s*- \[[xX]\]/.test(s)) {
      derin = g;
      continue;
    }
    o.push(s);
  }
  return o.join('\n');
}
export const notTasi = (i: number, j: number) => {
  const l = S.notlar,
    a = l[S.aktifNot];
  l.splice(j, 0, l.splice(i, 1)[0]);
  S.aktifNot = l.indexOf(a);
  notCiz();
  kaydet();
};
export const notMenu = (x: number, y: number, i: number) => {
  const n = S.notlar[i],
    isaretli = /^\s*- \[[xX]\]/m.test(n.metin);
  menu(x, y, [
    [L('Yeniden adlandır…', 'Rename…'), () => notAdi(i)],
    [
      L('Panoya kopyala', 'Copy to clipboard'),
      () =>
        navigator.clipboard.writeText(n.metin).then(
          () => tost(L('Not kopyalandı', 'Note copied')),
          () => tost(L('Kopyalanamadı', 'Could not copy')),
        ),
    ],
    isaretli
      ? [
          L('İşaretlenenleri temizle', 'Clear checked items'),
          () => {
            const eski = n.metin;
            n.metin = isaretliSil(eski);
            n.t = Date.now();
            notCiz();
            kaydet();
            tost(L('İşaretlenenler temizlendi', 'Checked items cleared'), L('Geri al', 'Undo'), () => {
              n.metin = eski;
              notCiz();
              kaydet();
            });
          },
        ]
      : 0,
    ...grup(
      L('Sıra', 'Order'),
      i > 0 && [L('Sola taşı', 'Move left'), () => notTasi(i, i - 1)],
      i < S.notlar.length - 1 && [L('Sağa taşı', 'Move right'), () => notTasi(i, i + 1)],
    ),
    S.notlar.length > 1 ? null : 0,
    S.notlar.length > 1
      ? [
          L('Sil', 'Delete'),
          () => {
            const n = S.notlar.splice(i, 1)[0];
            S.aktifNot = i < S.aktifNot ? S.aktifNot - 1 : Math.min(S.aktifNot, S.notlar.length - 1);
            notCiz();
            kaydet(); // a note on the left gone: the open one moves one place left
            tost(`"${n.ad}" ${L('silindi', 'deleted')}`, L('Geri al', 'Undo'), () => {
              S.notlar.splice(i, 0, n);
              S.aktifNot = i;
              notCiz();
              kaydet();
            });
          },
          'teh',
        ]
      : 0,
    null,
    kartAltMenu('notlar'),
  ]);
};
// wiring, run once by main.ts at startup
export function initNotes() {
  $('#nsek').onclick = (e) => {
    const n = (e.target as HTMLElement).dataset.n;
    if (n === undefined || !S) return;
    if (n !== '+') return notSec(+n);
    S.notlar.push({ ad: L('Not ', 'Note ') + (S.notlar.length + 1), metin: '' });
    notSec(S.notlar.length - 1);
    $('#not').focus();
  };
  $('#nsek').ondblclick = (e) => {
    const n = (e.target as HTMLElement).dataset.n;
    if (n !== undefined && n !== '+') notAdi(+n);
  };
  $('#nliste').onclick = (e) => $('#nsek').onclick!(e);
  $('#nliste').ondblclick = (e) => $('#nsek').ondblclick!(e);
  // typing: the note list (name + first line) is redrawn only when the first line changes, not on every key
  $('#not').oninput = (e) => {
    if (S) {
      const n = S.notlar[S.aktifNot];
      n.metin = (e.target as HTMLTextAreaElement).value;
      n.t = Date.now();
      kaydet();
      notSay();
      if (notIlk() !== notListe.ilk) notListe();
    }
  };
  // execCommand('insertText') is used so Ctrl+Z can undo it
  $('#not').onkeydown = (e) => {
    if (e.key !== 'Enter' || e.altKey || e.shiftKey) return;
    const ta = e.target as HTMLTextAreaElement,
      v = ta.value,
      a = ta.selectionStart,
      b = v.lastIndexOf('\n', a - 1) + 1;
    let s = v.indexOf('\n', a);
    if (s < 0) s = v.length;
    const satir = v.slice(b, s);
    if (e.ctrlKey) {
      e.preventDefault();
      const m = satir.match(/^(\s*)- \[([ xX])\] /);
      if (m) {
        const k = b + m[1].length + 3;
        ta.setSelectionRange(k, k + 1);
        document.execCommand('insertText', false, m[2] === ' ' ? 'x' : ' ');
        ta.setSelectionRange(a, a);
      } else {
        ta.setSelectionRange(b, b);
        document.execCommand('insertText', false, '- [ ] ');
        ta.setSelectionRange(a + 6, a + 6);
      }
      return;
    }
    const m = satir.match(/^(\s*)(- \[[ xX]\] |- |\* )/);
    if (!m || a !== ta.selectionEnd) return;
    e.preventDefault();
    if (satir === m[0]) {
      ta.setSelectionRange(b, s);
      document.execCommand('delete');
    } // empty item: end the list
    else document.execCommand('insertText', false, '\n' + m[1] + m[2].replace(/[xX]/, ' '));
  };
}
