import { $, K, esc, formatTime } from './core';
import { upcoming } from './topbar';
import {
  timeRangeText,
  goMonth,
  eventName,
  openEvent,
  events,
  googleConnected,
  needGoogle,
  eventDays,
  drawGrid,
  selectedDate,
  setSelectedDate,
  eventStart,
} from './calendar';
import { setting, S, searchText, save } from './state';
import { drawTasks, revealTask, taskTab } from './tasks';
import { drawNotes, selectNote } from './notes';
import { showWeek } from './summary';
import { measureFrames, measureLayout } from './diagnostics';
import { letterColor, openApp, addApps } from './apps';
import { openLink } from './links';
import { themeTransition } from './theme';
import { STYLES, setStyle } from './styles';
import { READY_LOOKS, applyLook } from './looks';
import type { StyleId } from './types';
import { openSettings } from './settings';
import { focusRound } from './focus';
import { drawEventForm, addSpecialDay } from './eventdialog';
import { startMarquee } from './marquee';
import { refreshAll } from './load';

// Search: searches everywhere as you type (apps, tasks, habits, notes, events, links, commands).
// ↑/↓ select, Enter open, Esc close. The task and habit lists are still filtered as before.
// Turkish- and accent-insensitive: "odev" finds "Ödev", "saglik" finds "Sağlık" (the mapping keeps the length, so the match position is used on the text as is)
export const fold = (x: unknown) =>
  String(x ?? '')
    .replace(/İ/g, 'i') // outside Turkish its lower case is two characters
    .toLocaleLowerCase(LOC)
    .replace(
      /[çğıöşüâîûąćęłńóśźżáéíñú]/g,
      (c: string) =>
        (
          ({
            ç: 'c',
            ğ: 'g',
            ı: 'i',
            ö: 'o',
            ş: 's',
            ü: 'u',
            â: 'a',
            î: 'i',
            û: 'u',
            ą: 'a',
            ć: 'c',
            ę: 'e',
            ł: 'l',
            ń: 'n',
            ó: 'o',
            ś: 's',
            ź: 'z',
            ż: 'z',
            á: 'a',
            é: 'e',
            í: 'i',
            ñ: 'n',
            ú: 'u',
          }) as Record<string, string>
        )[c],
    );
export let searchHits: SearchHit[] = [],
  searchIndex = 0;
export const SEARCH_ICONS: Record<string, string> = {
  command: 'M13 3 4 14h7l-1 7 9-11h-7z',
  task: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  note: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9z',
  event: 'M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14z',
  link: 'M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z',
  habit: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 15-5-5 1.4-1.4L10 14.2l7.6-7.6L19 8z',
};
export const searchIcon = (t: string) =>
  `<i class="si"><svg viewBox="0 0 24 24"><path d="${SEARCH_ICONS[t]}"/></svg></i>`;
// highlights the matching part; if it is inside the text, gives a short excerpt around it
export function markMatch(m: string, q: string, cutAt?: number) {
  // search: the matching part is <mark> (not to be confused with the task's toggleTask(i))
  m = String(m ?? '');
  const i = fold(m).indexOf(q);
  if (i < 0) return esc(cutAt ? m.slice(0, cutAt) : m);
  let a = 0,
    b = m.length;
  if (cutAt && m.length > cutAt) {
    a = Math.max(0, i - Math.floor(cutAt / 3));
    b = Math.min(m.length, a + cutAt);
  }
  return (
    (a ? '…' : '') +
    esc(m.slice(a, i)) +
    '<mark>' +
    esc(m.slice(i, i + q.length)) +
    '</mark>' +
    esc(m.slice(i + q.length, b)) +
    (b < m.length ? '…' : '')
  );
}
export function commands(): [string, string, () => unknown][] {
  const dark = K.dataset.theme === 'dark';
  return [
    [
      L('New task'),
      L('add task todo'),
      () => {
        if (taskTab !== 'task') $('#taskTabs [data-v=task]')!.click();
        $('#newTask').focus();
      },
    ],
    [L('New note'), L('add note'), () => $('#noteTabs [data-n="+"]')!.click()],
    [
      L('Add event'),
      L('calendar event'),
      () =>
        googleConnected
          ? goMonth(0).then(() => {
              setSelectedDate(new Date());
              selectedDate!.setHours(0, 0, 0, 0);
              drawGrid();
              drawEventForm();
              $('#eventName')?.focus();
            })
          : needGoogle(),
    ],
    [L('Add important date'), L('birthday anniversary'), () => (googleConnected ? addSpecialDay() : needGoogle())],
    [L('Add app'), L('game shortcut'), () => addApps()],
    [L('Go to today'), L('calendar today'), () => goMonth(0)],
    [
      dark ? L('Switch to light theme') : L('Switch to dark theme'),
      L('theme night day'),
      () => {
        S.theme = dark ? '' : 'dark';
        const k = $('#search').getBoundingClientRect();
        themeTransition(k.left + k.width / 2, k.top + k.height / 2);
        save();
      },
    ],
    [focusRound.bitis ? L('Pause focus') : L('Start focus'), L('pomodoro focus timer'), () => $('#focusStart').click()],
    [L('Weekly summary'), L('summary week report stats'), () => showWeek()],
    ...((setting('developer')
      ? [
          [L('Measure the frame rate'), L('fps animation stutter developer'), () => measureFrames()],
          [L('Check the layout'), L('card overlap developer'), () => measureLayout()],
        ]
      : []) as [string, string, () => unknown][]),
    ...[...READY_LOOKS, ...(setting('looks') ?? [])].map((l): [string, string, () => unknown] => [
      Lf('Look: {0}', l.name),
      L('look theme appearance'),
      () => applyLook(l),
    ]),
    ...(Object.keys(STYLES) as StyleId[]).map((s): [string, string, () => unknown] => [
      Lf('Style: {0}', STYLES[s]),
      L('look theme appearance'),
      () => setStyle(s),
    ]),
    [L('Settings'), L('settings options'), () => openSettings()],
    [L('Refresh'), L('update reload'), () => refreshAll()],
  ];
}
export interface SearchHit {
  p: number;
  icon: string;
  title: string;
  sub: string;
  fn: (q: string) => unknown;
}
export function findAll(rawQuery: string) {
  const q = fold(rawQuery.trim());
  if (!q) return [];
  const groups: [string, SearchHit[]][] = [],
    score = (t: unknown) => {
      const x = fold(t),
        i = x.indexOf(q);
      return i < 0 ? -1 : i === 0 ? 3 : /[\s\-·(]/.test(x[i - 1]) ? 2 : 1;
    };
  const group = (name: string, l: SearchHit[], max = 5) => {
    l = l
      .filter((o) => o.p >= 0)
      .sort((a, b) => b.p - a.p)
      .slice(0, max);
    if (l.length) groups.push([name, l]);
  };
  group(
    L('Apps'),
    S.apps.map((u, i) => ({
      p: score(u.name),
      icon: u.icon
        ? `<img class="si" src="${esc(u.icon)}" alt="">`
        : `<i class="si" style="background:${letterColor(u.name)};color:#fff">${esc((u.name[0] || '?').toLocaleUpperCase(LOC))}</i>`,
      title: markMatch(u.name, q),
      sub: L('Open'),
      fn: () => openApp(i),
    })),
  );
  group(
    L('Commands'),
    commands().map(([name, keywords, fn]) => ({
      p: Math.max(score(name), score(keywords) - 1),
      icon: searchIcon('command'),
      title: markMatch(name, q),
      sub: '',
      fn,
    })),
    4,
  );
  group(
    L('Tasks'),
    S.todos.map((t, i) => {
      const a = score(t.text) < 0 && t.subtasks?.find((a) => fold(a.text).includes(q)); // found by a subtask: shown under the task
      return {
        p: (a ? 0.5 : score(t.text)) - (t.done ? 0.5 : 0),
        icon: searchIcon('task'),
        title: a ? esc(t.text) : markMatch(t.text, q),
        sub: a
          ? markMatch(a.text, q)
          : (t.done ? L('Completed') : '') +
            (t.due
              ? (t.done ? ' · ' : '') + new Date(t.due).toLocaleDateString(LOC, { day: 'numeric', month: 'short' })
              : ''),
        fn: () => revealTask('task', i),
      };
    }),
  );
  group(
    L('Habits'),
    S.habits.map((h, i) => ({
      p: score(h.name),
      icon: searchIcon('habit'),
      title: markMatch(h.name, q),
      sub: '',
      fn: () => revealTask('habit', i),
    })),
    3,
  );
  group(
    L('Notes'),
    S.noteList.map((n, k) => {
      const nameScore = score(n.name),
        textScore = fold(n.text).includes(q) ? 1 : -1;
      return {
        p: Math.max(nameScore, textScore),
        icon: searchIcon('note'),
        title: markMatch(n.name, q),
        sub: textScore > 0 ? markMatch(n.text.replace(/\s+/g, ' '), q, 70) : '',
        fn: () => findInNote(k, q),
      };
    }),
  );
  const seen = new Set(),
    found = [...upcoming, ...events].filter((e) => e.start && !seen.has(e.id + e._t) && seen.add(e.id + e._t));
  group(
    L('Events'),
    found.map((e) => ({
      p: Math.max(score(e.summary), e.location && score(e.location) >= 0 ? 0.5 : -1),
      icon: searchIcon('event'),
      title: markMatch(eventName(e), q),
      sub:
        eventDays(e).length > 1
          ? timeRangeText(e)
          : eventStart(e).toLocaleDateString(LOC, {
              day: 'numeric',
              month: 'short',
              year: eventStart(e).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
            }) + (e.start.dateTime ? ' ' + formatTime(eventStart(e)) : ''),
      fn: () => openEvent(e),
    })),
  );
  group(
    L('Links'),
    S.links.map((l, i) => ({
      p: Math.max(score(l.name), score(l.url) - 1),
      icon: searchIcon('link'),
      title: markMatch(l.name, q),
      sub: esc(l.url.replace(/^https?:\/\//, '')),
      fn: () => openLink(i),
    })),
    3,
  );
  return groups;
}
type DrawSearchEx = typeof drawSearch & { q?: string };
export function drawSearch() {
  const box = $('#searchResults'),
    q = $('#search').value.trim();
  if (!q || !S || document.activeElement !== $('#search')) {
    box.hidden = true;
    $('#search').setAttribute('aria-expanded', 'false');
    return;
  }
  const g = findAll(q);
  searchHits = g.flatMap((x) => x[1]);
  searchIndex = Math.min(searchIndex, Math.max(0, searchHits.length - 1));
  let n = 0;
  box.classList.toggle('arriving', q !== (drawSearch as DrawSearchEx).q || (box.hidden as boolean));
  (drawSearch as DrawSearchEx).q = q; // results come in one after another on a new search; not while selecting with ↑/↓
  box.innerHTML =
    (g.length
      ? g
          .map(
            ([name, l]) =>
              `<h6>${name}</h6>` +
              l
                .map(
                  (o: SearchHit) =>
                    `<button role="option" id="hit${n}" data-ar="${n}" style="--i:${n}" aria-selected="${n++ === searchIndex}">${o.icon}<b>${o.title}</b><small>${o.sub}</small></button>`,
                )
                .join(''),
          )
          .join('')
      : `<p class="m" style="padding:6px 10px">${L('No results for “')}${esc(q)}${L('”.</p>')}`) +
    L(
      '<div class="hint"><span><kbd>↑</kbd> <kbd>↓</kbd> select</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>',
    );
  const r = $('#search').getBoundingClientRect();
  box.style.top = r.bottom + 8 + 'px';
  box.style.left = Math.max(8, Math.min(r.right - 420, innerWidth - 428)) + 'px';
  box.hidden = false;
  $('#search').setAttribute('aria-expanded', 'true');
  $('#search').setAttribute('aria-activedescendant', 'hit' + searchIndex);
}
export function runHit(i: number) {
  const o = searchHits[i];
  if (!o) return;
  const q = $('#search').value;
  $('#search').value = '';
  noteSearchPos = 0;
  searchIndex = 0;
  $('#searchResults').hidden = true;
  if (S) drawTasks();
  $('#search').blur();
  o.fn(q);
}
// Opens the note and selects the searched place
export function findInNote(k: number, q: string) {
  if (k !== S.activeNote) selectNote(k);
  const ta = $('#note'),
    i = fold(ta.value).indexOf(q);
  ta.focus();
  if (i >= 0) {
    ta.setSelectionRange(i, i + q.length);
    const lineNo = ta.value.slice(0, i).split('\n').length - 1;
    ta.scrollTop = Math.max(0, lineNo * parseFloat(getComputedStyle(ta).lineHeight) - ta.clientHeight / 3);
  }
}
export let noteSearchPos = 0;
export const setNoteSearchPos = (v: number) => {
  noteSearchPos = v;
}; // other modules assign through these (an imported binding is read-only)
// wiring, run once by main.ts at startup
export function initSearch() {
  $('#searchResults').addEventListener('mousedown', (e) => e.preventDefault()); // the search box must not lose focus on click
  $('#searchResults').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ar]');
    if (b) runHit(+b.dataset.ar!);
  };
  $('#search').addEventListener('focus', drawSearch);
  $('#search').addEventListener('blur', () => setTimeout(drawSearch, 0));
  addEventListener('resize', () => {
    if (!$('#searchResults').hidden) drawSearch();
  });
  $('#search').oninput = () => {
    noteSearchPos = 0;
    searchIndex = 0;
    if (S) {
      drawTasks();
      drawSearch();
    }
  };
  $('#search').onkeydown = (e) => {
    if (!$('#searchResults').hidden && searchHits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      searchIndex = (searchIndex + (e.key === 'ArrowDown' ? 1 : -1) + searchHits.length) % searchHits.length;
      drawSearch();
      $('#hit' + searchIndex) && startMarquee({ target: $('#hit' + searchIndex) });
      $('#hit' + searchIndex)?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Escape') {
      if ($('#search').value) {
        e.preventDefault();
        e.stopPropagation();
        $('#search').value = '';
        noteSearchPos = 0;
        if (S) drawTasks();
        drawSearch();
      } else $('#search').blur();
      return;
    }
    if (e.key === 'Enter' && !$('#searchResults').hidden && searchHits.length) {
      e.preventDefault();
      return runHit(searchIndex);
    }
    const q = searchText();
    if (e.key !== 'Enter' || !q || !S) return;
    const matches: [number, number][] = [];
    S.noteList.forEach((n, k) => {
      const m = fold(n.text);
      for (let i = m.indexOf(q); i >= 0; i = m.indexOf(q, i + 1)) matches.push([k, i]);
    });
    if (!matches.length) return;
    const [k, i] =
      matches.find(([k, i]) => k > S.activeNote || (k === S.activeNote && i >= noteSearchPos)) || matches[0];
    if (k !== S.activeNote) {
      S.activeNote = k;
      drawNotes();
      save();
    }
    const ta = $('#note');
    ta.focus();
    ta.setSelectionRange(i, i + q.length);
    noteSearchPos = i + q.length;
    $('#search').focus(); // so typing can continue; the selection stays visible in the note
  };
}
