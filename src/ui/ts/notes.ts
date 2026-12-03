import { $, ICONS, SVG, esc, toast } from './core';
import { showMenu } from './menu';
import { askForm } from './dialog';
import { menuGroup, cardSubmenu } from './clock';
import { setHtml } from './extras';
import { S, searchText, save } from './state';
import { playTransition } from './tasks';
import { setNoteSearchPos } from './search';
import { timeAgo } from './apps';

// Notes: tabs, checklist boxes
export function drawNotes() {
  $('#noteTabs').innerHTML =
    S.noteList
      .map(
        (n, i) =>
          `<button class="tab" data-n="${i}" aria-pressed="${i === S.activeNote}" title="${esc(n.name)}${L(' (double-click: rename)">')}${esc(n.name)}</button>`,
      )
      .join('') +
    `<button class="tab" data-n="+" aria-label="${L('New note')}" title="${L('New note')}">${SVG(ICONS.plus)}</button>`;
  $('#note').value = S.noteList[S.activeNote].text;
  drawNoteCount();
  drawNoteList();
}
// On a wide card a note list on the left (name + first line) instead of tabs
export const noteFirstLine = () =>
  S.activeNote + '|' + S.noteList[S.activeNote].text.trim().split('\n', 1)[0].slice(0, 80); // what the list shows of the open note
export const drawNoteList: (() => string) & { first?: string } = () => (
  (drawNoteList.first = noteFirstLine()),
  ($('#noteList').innerHTML =
    S.noteList
      .map(
        (n, i) =>
          `<button data-n="${i}" aria-pressed="${i === S.activeNote}" title="${esc(n.name)}"><b>${esc(n.name)}</b><small>${esc(n.text.trim().split('\n')[0].slice(0, 80)) || L('Empty note')}</small></button>`,
      )
      .join('') + `${L('<button data-n="+" title="New note"><b>+ New note</b></button>')}`)
);
// Notes extra: words, characters, last edit
export function noteInfo() {
  const n = S.noteList[S.activeNote],
    m = n.text.trim();
  setHtml(
    '#noteExtra',
    m
      ? `<p>${m.split(/\s+/).length}${Ln(' words · ', m.split(/\s+/).length, ' word · ')}${n.text.length}${Ln(' characters', n.text.length, ' character')}${n.t ? ' · ' + timeAgo(n.t) + L(' edited') : ''}</p>`
      : '',
  );
}
export function drawNoteCount() {
  const q = searchText(),
    m = S.noteList[S.activeNote].text;
  let t = '';
  if (q) {
    const n = S.noteList.reduce((a, x) => a + x.text.toLocaleLowerCase(LOC).split(q).length - 1, 0);
    t = n + Ln(' matches', n, ' match') + (n ? L(' · Enter to go') : '');
  } else {
    const k = (m.match(/^\s*- \[[ xX]\]/gm) || []).length;
    if (k) t = (m.match(/^\s*- \[[xX]\]/gm) || []).length + '/' + k + ' ✓';
  }
  $('#noteCount').textContent = t;
  noteInfo();
}
export const selectNote = (i: number) => {
  const d = i !== S.activeNote;
  S.activeNote = i;
  setNoteSearchPos(0);
  drawNotes();
  save();
  if (d) playTransition('#note');
};
export async function renameNote(i: number) {
  const n = S.noteList[i],
    v = await askForm(L('Note name'), [{ label: L('Name'), v: n.name, required: 1 }]);
  if (v?.[0]) {
    n.name = v[0].slice(0, 40);
    drawNotes();
    save();
  }
}
// checked list items ("- [x] …") of a note, with what is nested under them (deeper indented lines)
export function removeChecked(m: string) {
  const l = m.split('\n'),
    o = [];
  let depth = -1;
  for (const s of l) {
    const g = s.match(/^\s*/)![0].length;
    if (depth >= 0 && g > depth && s.trim()) continue;
    depth = -1;
    if (/^\s*- \[[xX]\]/.test(s)) {
      depth = g;
      continue;
    }
    o.push(s);
  }
  return o.join('\n');
}
export const moveNote = (i: number, j: number) => {
  const l = S.noteList,
    a = l[S.activeNote];
  l.splice(j, 0, l.splice(i, 1)[0]);
  S.activeNote = l.indexOf(a);
  drawNotes();
  save();
};
export const noteMenu = (x: number, y: number, i: number) => {
  const n = S.noteList[i],
    hasChecked = /^\s*- \[[xX]\]/m.test(n.text);
  showMenu(x, y, [
    [L('Rename…'), () => renameNote(i)],
    [
      L('Copy to clipboard'),
      () =>
        navigator.clipboard.writeText(n.text).then(
          () => toast(L('Note copied')),
          () => toast(L('Could not copy')),
        ),
    ],
    hasChecked
      ? [
          L('Clear checked items'),
          () => {
            const old = n.text;
            n.text = removeChecked(old);
            n.t = Date.now();
            drawNotes();
            save();
            toast(L('Checked items cleared'), L('Undo'), () => {
              n.text = old;
              drawNotes();
              save();
            });
          },
        ]
      : 0,
    ...menuGroup(
      L('Order'),
      i > 0 && [L('Move left'), () => moveNote(i, i - 1)],
      i < S.noteList.length - 1 && [L('Move right'), () => moveNote(i, i + 1)],
    ),
    S.noteList.length > 1 ? null : 0,
    S.noteList.length > 1
      ? [
          L('Delete'),
          () => {
            const n = S.noteList.splice(i, 1)[0];
            S.activeNote = i < S.activeNote ? S.activeNote - 1 : Math.min(S.activeNote, S.noteList.length - 1);
            drawNotes();
            save(); // a note on the left gone: the open one moves one place left
            toast(`"${n.name}" ${L('deleted')}`, L('Undo'), () => {
              S.noteList.splice(i, 0, n);
              S.activeNote = i;
              drawNotes();
              save();
            });
          },
          'danger',
        ]
      : 0,
    null,
    cardSubmenu('notlar'),
  ]);
};
// wiring, run once by main.ts at startup
export function initNotes() {
  $('#noteTabs').onclick = (e) => {
    const n = (e.target as HTMLElement).dataset.n;
    if (n === undefined || !S) return;
    if (n !== '+') return selectNote(+n);
    S.noteList.push({ name: L('Note ') + (S.noteList.length + 1), text: '' });
    selectNote(S.noteList.length - 1);
    $('#note').focus();
  };
  $('#noteTabs').ondblclick = (e) => {
    const n = (e.target as HTMLElement).dataset.n;
    if (n !== undefined && n !== '+') renameNote(+n);
  };
  $('#noteList').onclick = (e) => $('#noteTabs').onclick!(e);
  $('#noteList').ondblclick = (e) => $('#noteTabs').ondblclick!(e);
  // typing: the note list (name + first line) is redrawn only when the first line changes, not on every key
  $('#note').oninput = (e) => {
    if (S) {
      const n = S.noteList[S.activeNote];
      n.text = (e.target as HTMLTextAreaElement).value;
      n.t = Date.now();
      save();
      drawNoteCount();
      if (noteFirstLine() !== drawNoteList.first) drawNoteList();
    }
  };
  // execCommand('insertText') is used so Ctrl+Z can undo it
  $('#note').onkeydown = (e) => {
    if (e.key !== 'Enter' || e.altKey || e.shiftKey) return;
    const ta = e.target as HTMLTextAreaElement,
      v = ta.value,
      a = ta.selectionStart,
      b = v.lastIndexOf('\n', a - 1) + 1;
    let s = v.indexOf('\n', a);
    if (s < 0) s = v.length;
    const line = v.slice(b, s);
    if (e.ctrlKey) {
      e.preventDefault();
      const m = line.match(/^(\s*)- \[([ xX])\] /);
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
    const m = line.match(/^(\s*)(- \[[ xX]\] |- |\* )/);
    if (!m || a !== ta.selectionEnd) return;
    e.preventDefault();
    if (line === m[0]) {
      ta.setSelectionRange(b, s);
      document.execCommand('delete');
    } // empty item: end the list
    else document.execCommand('insertText', false, '\n' + m[1] + m[2].replace(/[xX]/, ' '));
  };
}
