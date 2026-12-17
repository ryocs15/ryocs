import {
  $,
  ICONS,
  K,
  is12h,
  SVG,
  ampm,
  api,
  esc,
  dayStr,
  pad2,
  formatTime,
  time24,
  formatTimeStr,
  toast,
} from './core';
import { showMenu } from './menu';
import { openWindow, askForm } from './dialog';
import { isHidden } from './visibility';
import { CARD_NAMES, CLOCK_MODELS } from './cardoptions';
import { calendarCountdowns, setTopbarLast, drawTopbar } from './topbar';
import { drawClockExtra, drawCalendarExtra } from './extras';
import { loadCalendar } from './calendar';
import { weatherData } from './weather';
import { setting, S, save } from './state';
import { drawTasks } from './tasks';
import { noteInfo } from './notes';
import { themeTransition, targetTheme } from './theme';
import { setCardOpen, cardSettings } from './cards';
import {
  stopwatch,
  timer,
  startStopwatch,
  stopStopwatch,
  drawFocus,
  drawFocusStats,
  startTimer,
  drawFreeTimer,
  setTimer,
  saveTimer,
} from './focus';
import { drawProgress } from './spotify';
import { drawNews } from './news';
import { changeCardSize } from './layout';
import { setters } from './test';
import type { Alarm, Countdown, MenuEntry, MenuItem } from './types';

// Clock
export let firstTick = true,
  lastDay: string | undefined,
  lastMinute = -1;
export const setLastMinute = (v: number) => {
  lastMinute = v;
}; // other modules assign through these (an imported binding is read-only)
export function tick() {
  const d = new Date(),
    secOfDay = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  if (dayStr(d) !== lastDay) {
    lastDay = dayStr(d);
    if (S) {
      drawTasks();
      drawFocusStats();
    }
    loadCalendar();
  } // midnight: refresh everything tied to "today"
  drawFocus();
  drawFreeTimer();
  checkAlarms(d); // these also finish rounds, timers and alarms (in the tray too)
  if (isHidden()) return;
  // angles always increase during the day: the hand does not wind back at 59→0 (first draw and midnight without animation)
  $('.dial')!.classList.toggle('live', !firstTick && secOfDay > 0);
  firstTick = false;
  $('#hh').style.transform = `rotate(${secOfDay / 120}deg)`;
  $('#mh').style.transform = `rotate(${secOfDay / 10}deg)`;
  $('#sh').style.transform = `rotate(${secOfDay * 6}deg)`;
  // text is written only when it changes: rewriting the same text every second still costs a style and layout pass
  setText('#dayName', d.toLocaleDateString(LOC, { weekday: 'long' }));
  setText('#dateText', d.toLocaleDateString(LOC, { day: '2-digit', month: '2-digit' })); // 21.11 / 21/11 / 11/21: the locale's order
  setText('#clockTime', formatTime(d));
  if ($('.dial')!.dataset.m === 'digital')
    $('#digital').innerHTML =
      (is12h() ? (d.getHours() % 12 || 12) + ':' + pad2(d.getMinutes()) : time24(d)) +
      '<small>' +
      pad2(d.getSeconds()) +
      (is12h() ? ' ' + ampm(d.getHours()) : '') +
      '</small>';
  setText('#greeting', greetName(greeting(d, weatherData?.daily), setting('name')));
  drawProgress();
  drawTopbar();
  // a new minute, not second 0: the 1 s timer drifts and is slowed down behind other windows, so second 0 is often skipped
  const newMinute = Math.floor((d as unknown as number) / 6e4) !== lastMinute;
  lastMinute = Math.floor((d as unknown as number) / 6e4);
  if (newMinute || !$('#clockExtra')._h) {
    drawClockExtra();
    drawCalendarExtra();
    drawAlarmInfo();
    if (S) {
      noteInfo();
      drawNews();
    }
  } // once a minute: card extras, news times
  if (newMinute && S?.theme === 'sun' && targetTheme() !== K.dataset.palette) themeTransition(); // theme switch at sunrise/sunset (applied on showing too, through tick)
}
export const setText = (selector: string, t: string) => {
  const e = $(selector);
  if (e && e.textContent !== t) e.textContent = t;
};
// Alarms: S.alarms = [{time:'HH:MM', name, daily, on}]. Checked once per minute from tick, also in the tray;
// a one-time alarm turns itself off after it rings. Comes through do-not-disturb (the user set it, like the free timer).
export const validAlarm = (x: Partial<Alarm> | null | undefined) =>
  x && typeof x.name === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time as string);
export const alarms = () => (Array.isArray(S?.alarms) ? S.alarms : []).filter(validAlarm);
// Every minute since the last check is looked at: after the PC slept through 07:30, the alarm rings on waking, marked as missed.
// A gap over 3 hours (a night off) rings nothing late. The clock moving back (time change) rings nothing twice.
// Kept over a page reload (a sync does one by itself), or an alarm in the minute of the reload would not ring.
export const storedAlarmMinute = () => {
  try {
    return +sessionStorage[STORAGE.alarmsChecked] || 0;
  } catch {
    return 0;
  }
};
export let alarmsCheckedTo = storedAlarmMinute();
// The clocks going back repeat an hour of local times (02:00–03:00 in Poland or Spain): only its first pass rings.
export const repeatedMinute = (t: number, hm = (d: Date) => time24(d)) => hm(new Date(t)) === hm(new Date(t - 36e5));
export function checkAlarms(d: Date) {
  if (!S) return;
  const minuteNow = Math.floor(+d / 6e4) * 6e4;
  if (minuteNow <= alarmsCheckedTo) return;
  const before = alarmsCheckedTo;
  alarmsCheckedTo = minuteNow;
  try {
    sessionStorage[STORAGE.alarmsChecked] = minuteNow;
  } catch {}
  if (!before) return; // the minute RYOCS starts in does not ring (an alarm for "now" would ring at every start)
  let changed = false;
  for (let t = minuteNow - before > 3 * 36e5 ? minuteNow : before + 6e4; t <= minuteNow; t += 6e4) {
    const hm = time24(new Date(t)),
      isLate = t < minuteNow;
    if (repeatedMinute(t)) continue;
    for (const a of alarms())
      if (a.on !== false && a.time === hm) {
        const name = a.name || L('Alarm');
        api('/api/notify', {
          title: L('Alarm') + ' · ' + formatTimeStr(hm),
          text: name + (isLate ? L(' (missed: the PC was asleep)') : ''),
        });
        toast('⏰ ' + name);
        if (!a.daily) {
          a.on = false;
          changed = true;
        }
      }
  }
  if (changed) {
    save();
    drawAlarmInfo();
  }
}
// next active alarm under the time, e.g. "⏰ 07:30"
export function drawAlarmInfo() {
  const n = time24(new Date()),
    l = alarms()
      .filter((a) => a.on !== false)
      .map((a) => a.time)
      .sort(),
    s = l.find((x) => x > n) || l[0],
    e = $('#clockAlarm');
  e.hidden = !s;
  e.textContent = s ? '⏰ ' + formatTimeStr(s) : '';
  e.title = L('Next alarm · click: alarms');
  e.ariaLabel = s ? L('Next alarm ') + formatTimeStr(s) : L('Alarms');
}
export function alarmWindow() {
  const l = alarms().sort((a, b) => (a.time < b.time ? -1 : 1));
  const row = (a: Alarm) => {
    const i = S.alarms!.indexOf(a);
    return `<div class="setRow"><span>${formatTimeStr(a.time)} · ${esc(a.name || L('Alarm'))}<small>${a.daily ? L('every day') : L('once')}</small></span><div class="grp"><button class="sw" role="switch" data-aa="${i}" aria-checked="${a.on !== false}" aria-label="${formatTimeStr(a.time)} ${esc(a.name || L('Alarm'))}"></button><button class="btn k" data-edit-alarm="${i}">${L('Edit')}</button><button class="btn k dangerBtn" data-as="${i}">${L('Delete')}</button></div></div>`;
  };
  const d = openWindow(
    `<div class="inner"><div class="dh"><h1>${L('Alarms')}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div>` +
      (l.map(row).join('') ||
        `<p class="m">${L('No alarms yet. They ring while RYOCS is running (in the tray too).')}</p>`) +
      `<div class="db"><button class="btn primary" data-ae>${SVG(ICONS.plus)}${L('Add alarm')}</button></div></div>`,
  );
  d.onclick = async (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-aa],[data-edit-alarm],[data-as],[data-ae]');
    if (!b) return;
    if (b.dataset.aa !== undefined) {
      const a = S.alarms![+b.dataset.aa];
      a.on = a.on === false;
      save();
      drawAlarmInfo();
      return alarmWindow();
    }
    if (b.dataset.as !== undefined) {
      const [x] = S.alarms!.splice(+b.dataset.as, 1);
      save();
      drawAlarmInfo();
      alarmWindow();
      return toast(L('Alarm deleted'), L('Undo'), () => {
        S.alarms!.push(x);
        save();
        drawAlarmInfo();
      });
    }
    const x = b.dataset.editAlarm !== undefined ? S.alarms![+b.dataset.editAlarm] : null;
    const v = await askForm(x ? L('Edit alarm') : L('Add alarm'), [
      { label: L('Time'), type: 'time', v: x?.time || '', required: 1 },
      { label: L('Name'), v: x?.name || '', hint: L('e.g. Wake up') },
      {
        label: L('Repeat'),
        options: { '': L('Once'), daily: L('Every day') },
        v: x?.daily ? 'daily' : '',
      },
    ]);
    if (v && validAlarm({ name: '', time: v[0] })) {
      const y: Alarm = { time: v[0], name: String(v[1] || '').slice(0, 60), daily: v[2] === 'daily', on: true };
      if (!Array.isArray(S.alarms)) S.alarms = [];
      x ? Object.assign(x, y) : S.alarms!.push(y);
      save();
      drawAlarmInfo();
    }
    alarmWindow();
  };
}
// Clock styles: dial marks are drawn by setting; chosen by right-clicking the clock card
export const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export const WIN7_DIALS = new Set(['chrome', 'night', 'wood', 'flower', 'station', 'glass', 'silver']);
// Win7-style dial bodies; gradient ids are prefixed per model so redraws never clash
export function win7Dial(m: string) {
  const polar = (min: number, r: number) => [
      50 + r * Math.sin((min * Math.PI) / 30),
      50 - r * Math.cos((min * Math.PI) / 30),
    ],
    g = (n: number) => `clockG-${m}-${n}`;
  const ln = (min: number, r1: number, r2: number, w: number, c: string) => {
    const [a, b] = polar(min, r1),
      [x, y] = polar(min, r2);
    return `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  const T = (i: number, t: string | number, r: number, c: string, fs: number, ff: string) => {
    const [x, y] = polar(i * 5, r);
    return `<text x="${x}" y="${y}" fill="${c}" font-size="${fs}" font-family="${ff}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  };
  const twelve = [...Array(12).keys()],
    sixty = [...Array(60).keys()];
  return {
    chrome:
      `<defs><linearGradient id="${g(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset=".5" stop-color="#9a9a9a"/><stop offset="1" stop-color="#e2e2e2"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="42" fill="#fff" stroke="#777" stroke-width=".6"/>` +
      sixty.map((i) => ln(i, i % 5 ? 39 : 36, 40.5, i % 5 ? 0.4 : 1.4, '#333')).join('') +
      twelve.map((i) => T(i, i || 12, 30, '#222', 7, 'Segoe UI')).join(''),
    night:
      `<circle cx="50" cy="50" r="48" fill="#2b2b2b"/><circle cx="50" cy="50" r="44" fill="#0d0d0d"/>` +
      twelve.map((i) => T(i, i || 12, 35, '#eee', 8, 'Segoe UI')).join('') +
      sixty
        .filter((i) => i % 5)
        .map((i) => ln(i, 41, 42.5, 0.5, '#777'))
        .join(''),
    wood:
      `<defs><radialGradient id="${g(1)}"><stop offset=".7" stop-color="#7a4a26"/><stop offset="1" stop-color="#4a2a12"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="38" fill="#f3e6c8" stroke="#c9a15a" stroke-width="1.5"/>` +
      twelve.map((i) => T(i, ROMAN[i], 30, '#5a3a1a', 6, 'Georgia')).join(''),
    flower:
      `<circle cx="50" cy="50" r="48" fill="#fff6ea" stroke="#e7c9a0" stroke-width="1.5"/>` +
      [...Array(14).keys()]
        .map(
          (i) =>
            `<ellipse cx="50" cy="31" rx="5" ry="13" fill="#fff" stroke="#f1d8b5" stroke-width=".6" transform="rotate(${(i * 360) / 14} 50 50)"/>`,
        )
        .join('') +
      `<circle cx="50" cy="50" r="7" fill="#f6c343"/>` +
      twelve.map((i) => T(i, i || 12, 41.5, '#9a6a3a', 6.5, 'Segoe UI')).join(''),
    station:
      `<circle cx="50" cy="50" r="48" fill="#1c1c1c"/><circle cx="50" cy="50" r="44" fill="#fafafa"/>` +
      sixty.map((i) => ln(i, i % 5 ? 40 : 36, 42, i % 5 ? 0.6 : 2.2, '#000')).join('') +
      twelve.map((i) => T(i, i || 12, 28, '#000', 9, 'Arial Black')).join(''),
    glass:
      `<circle cx="50" cy="50" r="47" fill="#b9dcf7" stroke="#fff" stroke-width="2"/><circle cx="50" cy="50" r="44" fill="none" stroke="#6fa9d8" stroke-width=".8"/>` +
      twelve.map((i) => ln(i * 5, 36, 41, i % 3 ? 1 : 2.2, '#1f4e75')).join('') +
      `<path d="M8 50 A42 42 0 0 1 92 50 Q50 34 8 50Z" fill="#fff" opacity=".45"/>`,
    silver:
      `<defs><linearGradient id="${g(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".45" stop-color="#b9bec2"/><stop offset=".55" stop-color="#9aa0a5"/><stop offset="1" stop-color="#e9ecee"/></linearGradient><radialGradient id="${g(2)}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e8ecef"/><stop offset="1" stop-color="#cfd5da"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#${g(1)})"/><circle cx="50" cy="50" r="43" fill="url(#${g(2)})" stroke="#8f979d" stroke-width=".5"/>` +
      sixty
        .filter((i) => i % 5)
        .map((i) => {
          const [x, y] = polar(i, 40);
          return `<circle cx="${x}" cy="${y}" r=".55" fill="#7c8a93"/>`;
        })
        .join('') +
      twelve.map((i) => ln(i * 5, 33, 40, 1.6, '#3f5664')).join('') +
      `<path d="M12 44 A39 39 0 0 1 88 30 L 20 68 Z" fill="#fff" opacity=".35"/>`,
  }[m] as string;
}
export function drawDial() {
  const m = CLOCK_MODELS[setting('clockStyle') as string] ? (setting('clockStyle') as string) : 'plain',
    point = (min: number, r: number) =>
      [50 + r * Math.sin((min * Math.PI) / 30), 50 - r * Math.cos((min * Math.PI) / 30)].map((v) => v.toFixed(2)); // dk: 0-59
  const text = (i: number, t: string | number, r = 37) => {
    const [x, y] = point(i * 5, r);
    return `<text x="${x}" y="${y}">${t}</text>`;
  };
  const tickLine = (i: number, r1: number, r2: number, k: number) => {
    const [a, b] = point(i, r1),
      [c, d] = point(i, r2);
    return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-width="${k}"/>`;
  };
  const twelve = [...Array(12).keys()],
    four = [0, 3, 6, 9];
  let h = '';
  if (m === 'plain') h = '<path d="M50 9v5M50 86v5M9 50h5M86 50h5" stroke-width="1"/>';
  else if (m === 'ticks')
    for (let i = 0; i < 60; i++) h += i % 5 ? tickLine(i, 42, 44.5, 0.5) : tickLine(i, 38, 44.5, 1.6);
  else if (m === 'dots')
    h = twelve
      .map((i) => {
        const [x, y] = point(i * 5, 41);
        return `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 2}"/>`;
      })
      .join('');
  else if (m === 'numbers') h = twelve.map((i) => text(i, i || 12)).join('');
  else if (m === 'classic') {
    for (let i = 0; i < 60; i++) h += tickLine(i, i % 5 ? 43 : 41, 45, i % 5 ? 0.4 : 1.2);
    h += twelve.map((i) => text(i, i || 12, 34)).join('');
  } else if (m === 'fourNumbers')
    h = twelve.map((i) => (four.includes(i) ? text(i, i || 12) : tickLine(i * 5, 40, 43, 1))).join('');
  else if (m === 'roman') h = twelve.map((i) => text(i, ROMAN[i])).join('');
  else if (m === 'romanFour')
    h = twelve
      .map((i) =>
        four.includes(i)
          ? text(i, ROMAN[i])
          : `<circle cx="${point(i * 5, 39)[0]}" cy="${point(i * 5, 39)[1]}" r=".9"/>`,
      )
      .join('');
  const w7 = WIN7_DIALS.has(m),
    y = $('#dialFace');
  y.innerHTML = w7 ? win7Dial(m) : h;
  y.setAttribute('class', w7 ? '' : 'ticks' + (m.startsWith('roman') ? ' roman' : ''));
  const d = $('.dial')!;
  d.dataset.m = m;
  d.classList.toggle('w7', w7);
  d.classList.toggle('noSeconds', setting('secondHand') === false);
}
// Shared "Card" section: settings, resize, close (empty-space menu inline, item menus as a submenu)
export const cardMenuItems = (k: string): MenuEntry[] => [
  [CARD_NAMES[k] + L(' settings…'), () => cardSettings(k)],
  [L('Enlarge card'), () => changeCardSize(k, 1.25)],
  [L('Shrink card'), () => changeCardSize(k, 0.8)],
  setting('cardWeights')?.[k] || setting('cardMinHeights')?.[k] ? [L('Reset size'), () => changeCardSize(k, 0)] : 0,
  [L('Close card'), () => setCardOpen(k, false)],
];
export const cardSubmenu = (k: string): MenuItem => [L('Card'), cardMenuItems(k)];
// A titled group of items: 2+ get a header, a lone item only a separator, none nothing (falsy entries are dropped)
export const menuGroup = (b: string, ...o: (MenuEntry | false | undefined | null)[]): MenuEntry[] => {
  o = o.filter(Boolean);
  return o.length > 1 ? [null, b, ...(o as MenuEntry[])] : o.length ? [null, ...(o as MenuEntry[])] : [];
};
export function clockMenu(x: number, y: number) {
  const m = CLOCK_MODELS[setting('clockStyle') as string] ? (setting('clockStyle') as string) : 'plain',
    pick = (k: 'clockStyle' | 'secondHand', v: string | boolean) => () => {
      (S.settings as Record<typeof k, unknown>)[k] = v;
      drawDial();
      tick();
      save();
    },
    modelItem = ([k, name]: [string, string]): MenuItem => [name, pick('clockStyle', k), k === m ? 'sel' : ''],
    models = Object.entries(CLOCK_MODELS);
  showMenu(x, y, [
    L('View'),
    [
      L('Style'),
      [
        L('Plain styles'),
        ...models.filter((e) => !WIN7_DIALS.has(e[0])).map(modelItem),
        L('Win7 dials'),
        ...models.filter((e) => WIN7_DIALS.has(e[0])).map(modelItem),
      ],
    ],
    [
      setting('secondHand') === false ? L('Show second hand') : L('Hide second hand'),
      pick('secondHand', setting('secondHand') === false),
    ],
    L('Tools'),
    [L('Alarms…'), alarmWindow],
    [L('Countdowns…'), countdownWindow],
    timer
      ? [
          L('Cancel timer'),
          () => {
            setTimer(null);
            saveTimer();
            drawFreeTimer();
          },
        ]
      : [L('Start a timer…'), startTimer],
    stopwatch ? [L('Stop the stopwatch'), stopStopwatch] : [L('Start the stopwatch'), startStopwatch],
    L('Card'),
    ...cardMenuItems('saat'),
  ]);
}
// Countdown list: local dates in data.json (S.countdowns); special days from the calendar appear next to them read-only.
export const validCountdown = (x: Partial<Countdown> | null | undefined) =>
  x && typeof x.name === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.date as string);
export const sortedCountdowns = () =>
  (Array.isArray(S?.countdowns) ? S.countdowns : [])
    .filter(validCountdown)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
export const countdownText = (t: string, today: string) => {
  const f = Math.round(
    ((new Date(t + 'T00:00') as unknown as number) - (new Date(today + 'T00:00') as unknown as number)) / 864e5,
  );
  return f === 0
    ? L('Today')
    : f === 1
      ? L('Tomorrow')
      : f > 0
        ? f + Ln(' days', f, ' day')
        : f === -1
          ? L('Yesterday')
          : -f + Ln(' days ago', -f, ' day ago');
};
export function countdownWindow() {
  const today = dayStr(new Date()),
    l = sortedCountdowns(),
    longDay = (t: string) =>
      new Date(t + 'T00:00').toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
  const row = (x: Countdown, i: number) =>
    `<div class="setRow"${x.date < today ? ' style="opacity:.55"' : ''}><span>${esc(x.name)}<small>${longDay(x.date)}${i < 0 ? L(' · from calendar') : ''}</small></span><div class="grp"><b>${countdownText(x.date, today)}</b>` +
    (i < 0
      ? ''
      : `<button class="btn k" data-sd="${i}${L('">Edit</button><button class="btn k dangerBtn" data-ss="')}${i}${L('">Delete</button>')}`) +
    '</div></div>';
  // upcoming ones nearest first, past ones dimmed at the bottom; a past date stays until deleted
  const sorted: [Countdown, number][] = [
    ...l.map((x): [Countdown, number] => [x as Countdown, S.countdowns!.indexOf(x as Countdown)]),
    ...calendarCountdowns.map((x): [Countdown, number] => [x, -1]),
  ].sort(
    (a, b) =>
      ((a[0].date < today) as unknown as number) - ((b[0].date < today) as unknown as number) ||
      (a[0].date < today ? (a[0].date < b[0].date ? 1 : -1) : a[0].date < b[0].date ? -1 : 1),
  );
  const d = openWindow(
    `${L('<div class="inner"><div class="dh"><h1>Countdowns</h1><button class="rb" data-close aria-label="Close" title="Close (Esc)">')}${SVG(ICONS.close)}</button></div>` +
      (sorted.map(([x, i]) => row(x, i)).join('') ||
        L('<p class="m">No countdowns yet. Add an exam, a holiday or a deadline.</p>')) +
      `<div class="db"><button class="btn primary" data-se>${SVG(ICONS.plus)}${L('Add date</button></div></div>')}`,
  );
  d.onclick = async (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-sd],[data-ss],[data-se]');
    if (!b) return;
    if (b.dataset.ss !== undefined) {
      const [x] = S.countdowns!.splice(+b.dataset.ss, 1);
      save();
      setTopbarLast('');
      drawTopbar();
      countdownWindow();
      return toast(L('Countdown deleted'), L('Undo'), () => {
        S.countdowns!.push(x);
        save();
        setTopbarLast('');
        drawTopbar();
      });
    }
    const x = b.dataset.sd !== undefined ? S.countdowns![+b.dataset.sd] : null;
    const v = await askForm(x ? L('Edit countdown') : L('Add countdown'), [
      { label: L('Name'), v: x?.name || '', required: 1 },
      { label: L('Date'), type: 'date', v: x?.date || '', required: 1 },
    ]);
    if (v && v[0] && validCountdown({ name: v[0], date: v[1] })) {
      const y: Countdown = { name: v[0].slice(0, 60), date: v[1] };
      if (!Array.isArray(S.countdowns)) S.countdowns = [];
      x ? Object.assign(x, y) : S.countdowns!.push(y);
      save();
      setTopbarLast('');
      drawTopbar();
    }
    countdownWindow();
  };
} // Card extras (.extra): when a card's size changes (move, window), blocks appear in order as far as they fit.
// wiring, run once by main.ts at startup
export function initClock() {
  lastDay = dayStr(new Date()); // at startup: dayStr is in another module
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  alarmsCheckedTo: (v: number) => (alarmsCheckedTo = v),
  lastMinute: (v: number) => (lastMinute = v),
});
