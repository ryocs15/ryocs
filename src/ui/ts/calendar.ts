import { $, DAYS_SHORT, ICONS, SVG, connectPrompt, esc, dayStr, saveCache, formatTime, toast } from './core';
import { alarmWindow } from './clock';
import { holidayId } from './cardoptions';
import { fetchUpcoming } from './topbar';
import { weekNumber, drawCalendarExtra } from './extras';
import { setting, S, save } from './state';
import { drawCalendarSettings } from './settings';
import { connectService } from './setup';
import { dropLinkFiles, loadEvents } from './calendarlinks';
import { cardOpen } from './cards';
import { eventColor, eventIcon, calendarInfo, eventKind } from './eventstyles';
import { eventDetails, drawEventForm } from './eventdialog';
import { setters } from './test';
import type { CalData, CalEvent, CalInfo, DateN, Reply } from './types';
// Opens the event's month in the calendar and shows its details
export async function openEvent(e: CalEvent) {
  viewDate = eventStart(e);
  viewDate.setHours(0, 0, 0, 0);
  selectedDate = null;
  await loadCalendar();
  const i = events.findIndex((x) => x.id === e.id && x._t === e._t);
  if (i >= 0) eventDetails(i);
}

// Calendar (month / week view)
// First day of the week: S.settings.weekStart 'monday' | 'sunday'; missing: the locale's habit (Sunday for en-US). 1 = Monday, 0 = Sunday.
export const AUTO_WEEK_START = (() => {
  try {
    const l = new Intl.Locale(LOC) as Intl.Locale & {
        getWeekInfo?: () => { firstDay: number };
        weekInfo?: { firstDay: number };
      },
      w = l.getWeekInfo?.() || l.weekInfo;
    return w?.firstDay === 7 ? 0 : 1;
  } catch {
    return 1;
  }
})();
export const weekStart = () => {
  const v = setting('weekStart');
  return v === 'sunday' ? 0 : v === 'monday' ? 1 : AUTO_WEEK_START;
};
export const weekdayNames = () => [...Array(7)].map((_, i) => DAYS_SHORT[(i + weekStart()) % 7]); // column titles, in week order
export const columnOf = (d: Date) => (d.getDay() - weekStart() + 7) % 7; // column of a day in a week row
export let viewDate = new Date();
viewDate.setHours(0, 0, 0, 0);
export let calendarView = 'month',
  events: CalEvent[] = [],
  selectedDate: Date | null = null,
  googleConnected = false;
export const setCalendarView = (v: string) => {
    calendarView = v;
  },
  setSelectedDate = (v: Date | null) => {
    selectedDate = v;
  }; // other modules assign through these (an imported binding is read-only)
export const eventStart = (e: CalEvent) => new Date(e.start.dateTime || e.start.date + 'T00:00') as DateN,
  eventDay = (e: CalEvent) => dayStr(eventStart(e));
export function eventDays(e: CalEvent) {
  const d: Date = eventStart(e);
  d.setHours(0, 0, 0, 0);
  let end = e.end?.date
    ? new Date(e.end.date + 'T00:00')
    : e.end?.dateTime
      ? new Date(+new Date(e.end.dateTime) - 1)
      : null; // -1 ms: ending at 00:00 is not on the next day
  if (end && e.end!.date) end.setDate(end.getDate() - 1); // all day: the end date is exclusive
  const g = [dayStr(d)];
  for (let n = 0; end && n < 62; n++) {
    d.setDate(d.getDate() + 1);
    if (d > end) break;
    g.push(dayStr(d));
  }
  return g;
}
export const eventOnDay = (e: CalEvent, t: string) => eventDays(e).includes(t);
// same month: "4–13 Jan"; different months: "26 Mar – 3 Apr" (so it does not crowd the title on a narrow row)
export const timeRangeText = (e: CalEvent) => {
  const g = eventDays(e),
    [a, b] = [g[0], g.at(-1)].map((d) => new Date(d + 'T00:00')),
    k = (d: Date) => d.toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
    ? a.getDate() + '–' + k(b)
    : k(a) + ' – ' + k(b);
};
// an ongoing period in the list: days left says more than the date range
export const progressText = (e: CalEvent) => {
  const g = eventDays(e),
    b = g.indexOf(dayStr(new Date()));
  return b < 0
    ? timeRangeText(e)
    : b === g.length - 1
      ? L('last day')
      : L('to the end ') + (g.length - 1 - b) + Ln(' days', g.length - 1 - b, ' day');
};
// adding events needs the full connection
export const needGoogle = () =>
  toast(L('Connect Google Calendar first to add events'), L('Connect'), () => connectService('google'));
export let calendars: CalInfo[] = [],
  missingPermission = false;
export let calendarTried = false; // a calendar fetch has finished: the morning summary waits for it
export const setCalendarTried = (v: boolean) => {
  calendarTried = v;
}; // other modules assign through these (an imported binding is read-only)
// If the user has not chosen: while the regional holiday calendar is present, holiday calendars in other languages should not repeat the same days
// Holiday calendar by language/region (Google's public holiday calendars); other holiday calendars are hidden unless the user picks

export const hiddenCalendars = (): string[] => {
  if (setting('hiddenCalendars')) return setting('hiddenCalendars') as string[];
  const t = holidayId();
  return calendars.some((x) => x.id === t)
    ? calendars.filter((x) => x.id.includes('#holiday') && x.id !== t).map((x) => x.id)
    : [];
};
// Icon + title; age / anniversary year for birthdays and anniversaries added in RYOCS
export function eventName(e: CalEvent) {
  const t = eventKind(e),
    y = +(e.extendedProperties?.private?.yil as string),
    year = eventStart(e).getFullYear();
  const icon = eventIcon(e);
  let s = (icon ? icon + ' ' : '') + (e.summary || L('(untitled)'));
  if (y && y < year)
    s +=
      t === 'dogum'
        ? ` · ${year - y}${Ln(' years old', year - y, ' year old')}`
        : t === 'yildonumu'
          ? ` · ${year - y}${L('. year')}`
          : '';
  return s;
}
export function viewRange(r = viewDate) {
  if (calendarView === 'month') {
    const start = new Date(r.getFullYear(), r.getMonth(), 1);
    return {
      start,
      end: new Date(r.getFullYear(), r.getMonth() + 1, 1),
      title: start.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }),
    };
  }
  const start = new Date(r);
  start.setDate(start.getDate() - columnOf(start));
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  const lastDay = new Date(end);
  lastDay.setDate(lastDay.getDate() - 1);
  const monthName = (d: Date) => d.toLocaleDateString(LOC, { month: 'long' });
  return {
    start,
    end,
    title:
      start.getMonth() === lastDay.getMonth()
        ? `${start.getDate()} – ${lastDay.getDate()} ${monthName(lastDay)} ${lastDay.getFullYear()}`
        : `${start.getDate()} ${monthName(start)} – ${lastDay.getDate()} ${monthName(lastDay)} ${lastDay.getFullYear()}`,
  };
}
export const shiftDate = (r: Date, n: number) => {
  if (calendarView === 'month') {
    r.setDate(1);
    r.setMonth(r.getMonth() + n);
  } else r.setDate(r.getDate() + 7 * n);
  return r;
};
export function drawGrid() {
  const { start } = viewRange(),
    today = dayStr(new Date()),
    selected = selectedDate && dayStr(selectedDate),
    g = $('#grid');
  for (const b of $('#calView').children as HTMLCollectionOf<HTMLElement>)
    b.setAttribute('aria-pressed', b.dataset.v === calendarView);
  g.classList.toggle('weekView', calendarView === 'week');
  if (calendarView === 'week') {
    g.innerHTML = weekdayNames()
      .map((dayName, k) => {
        const d = new Date(start);
        d.setDate(d.getDate() + k);
        const t = dayStr(d);
        return (
          `<div class="weekDay"><button data-t="${t}" class="${t === today ? 'today ' : ''}${t === selected ? 'sel' : ''}" aria-label="${d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}"><i>${dayName}</i><b>${d.getDate()}</b></button>` +
          events
            .map((e, i) =>
              !eventOnDay(e, t)
                ? ''
                : `<button class="eventChip" data-e="${i}" style="--c:${esc(eventColor(e))}" title="${esc(eventName(e))}">${e.start.dateTime ? formatTime(eventStart(e)) + ' ' : ''}${esc(eventName(e))}</button>`,
            )
            .join('') +
          '</div>'
        );
      })
      .join('');
    return;
  }
  const y = start.getFullYear(),
    m = start.getMonth(),
    blank = columnOf(start),
    dayCount = new Date(y, m + 1, 0).getDate(),
    byDay: Record<string, [CalEvent, number][]> = {};
  events.forEach((e, i) => {
    for (const g of eventDays(e)) (byDay[g] ??= []).push([e, i]);
  });
  let h =
    weekdayNames()
      .map((g) => `<i>${g}</i>`)
      .join('') + '<span></span>'.repeat(blank);
  for (let k = 1; k <= dayCount; k++) {
    const t = dayStr(new Date(y, m, k)),
      dayEvents = byDay[t] || [],
      col = (blank + k - 1) % 7;
    const singleDay = dayEvents.filter(([e]) => eventDays(e).length === 1),
      band = dayEvents.find(([e]) => eventDays(e).length > 1)?.[0];
    const dots = singleDay.length
      ? '<span class="dayDots">' +
        [...new Set(singleDay.map(([e]) => eventColor(e)))]
          .slice(0, 3)
          .map((c) => `<span style="--c:${c}"></span>`)
          .join('') +
        '</span>'
      : '';
    let cls = (t === today ? 'today ' : '') + (t === selected ? 'sel ' : '') + (dayEvents.length ? 'hasEvent ' : ''),
      style = '',
      label = '';
    if (band) {
      const g = eventDays(band),
        bandStart = g[0] === t,
        bandEnd = g.at(-1) === t;
      cls +=
        'band ' +
        (bandStart ? 'bandStart ' : '') +
        (bandEnd ? 'bandEnd ' : '') +
        (col === 0 ? 'rowStart ' : '') +
        (col === 6 ? 'ss' : '');
      style = ` style="--bc:${eventColor(band)}"`;
      if (!singleDay.length && (bandStart || bandEnd) && g.length > 1) {
        cls += ' bandLabel';
        label = bandStart ? L('<b data-k="start">starts</b>') : L('<b data-k="end">ends</b>');
      } // ends of the period
    }
    // on a wide card: week number at the start of a row, the first event's name in the cell (shown via CSS)
    const weekCell =
        col === 0 || k === 1
          ? ` data-hf="${weekNumber(new Date(y, m, k + ((col === 0 && !weekStart()) as unknown as number)))}"`
          : '',
      dayName =
        singleDay[0] && !label
          ? `<em>${esc(eventName(singleDay[0][0]))}${singleDay.length > 1 ? ' +' + (singleDay.length - 1) : ''}</em>`
          : '';
    h += `<button data-t="${t}"${weekCell} class="${cls.trim()}"${style}${dayEvents.length ? ` title="${esc(dayEvents.map(([e]) => eventName(e) + (eventDays(e).length > 1 ? ' (' + timeRangeText(e) + ')' : '')).join('\n'))}"` : ''} aria-label="${k} ${$('#monthName').textContent}${dayEvents.length ? ', ' + dayEvents.length + Ln(' events', dayEvents.length, ' event') : ''}">${k}${dayName}${dots}${label}</button>`;
  }
  g.innerHTML = h;
}
// Calendar cache: a known period is drawn at once while navigating and refreshed in the background if older than 1 minute.
// Recent periods are kept on disk too: at startup and on a slow network the calendar shows without waiting (t:0 = refresh now)
export const calendarCache = new Map<string, { t: number; r: Reply<CalData> }>(),
  rangeKey = (b: Date, s: Date) => b.getTime() + '|' + s.getTime();
export const saveCalendarCache = () => saveCache();
export async function fetchCalendar(start: Date, end: Date, force?: boolean) {
  const k = rangeKey(start, end),
    c = calendarCache.get(k);
  if (c && !force && Date.now() - c.t < 6e4) return c.r;
  const r = await loadEvents(start, end, force, c?.r.data?.items);
  if (r.status === 'ok') {
    calendarCache.delete(k);
    calendarCache.set(k, { t: Date.now(), r });
    saveCalendarCache();
  } else if (c) return { ...c.r, stale: true }; // network error: keep showing the last known data
  return r;
}
export let calendarWarned = false;
export const reloadCalendar = () => {
  dropLinkFiles();
  calendarCache.clear();
  saveCalendarCache();
  fetchUpcoming(true);
  return loadCalendar(true);
}; // after add/delete/connect
export async function loadCalendar(force?: boolean) {
  const { start, end, title } = viewRange(),
    request = calendarView + start.getTime(),
    c = calendarCache.get(rangeKey(start, end));
  $('#monthName').textContent = title;
  if ($('#grid').dataset.month !== request) {
    events = [];
    $('#grid').dataset.month = request;
    if (c) drawCalendar(c.r, start, end);
    else {
      drawGrid();
      $('#dayEvents').classList.add('busy');
    }
  }
  const r = await fetchCalendar(start, end, force);
  if (calendarView + viewRange().start.getTime() !== request) return; // the view changed in the meantime
  $('#dayEvents').classList.remove('busy');
  if (r.stale) {
    if (!calendarWarned) toast(L('Internet is slow or offline: showing the last known calendar'));
    calendarWarned = true;
    return;
  }
  calendarWarned = false;
  if (r !== c?.r || force) drawCalendar(r, start, end);
  // neighbouring periods: open without waiting when going forward/back
  for (const n of [-1, 1]) {
    const a = viewRange(shiftDate(new Date(viewDate), n));
    if (!calendarCache.has(rangeKey(a.start, a.end))) fetchCalendar(a.start, a.end);
  }
}
export function drawCalendar(r: Reply<CalData>, start: Date, end: Date) {
  const el = $('#dayEvents'),
    now = new Date(),
    isCurrent = start <= now && now < end;
  if (isCurrent) calendarTried = true;
  if (document.activeElement && el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT')
    return; // refresh while the form is being typed
  googleConnected = r.status === 'ok' && r.data.connected !== false; // undefined: kept from an older version, which had only Google's
  if (connectPrompt(el, r, L('Google Calendar'), 'google')) {
    el.insertAdjacentHTML('afterbegin', L('<h2>Events</h2>'));
    return;
  }
  calendars = r.data.calendars || [];
  missingPermission = !!r.data.missing_permission;
  const hidden = hiddenCalendars();
  events = (r.data.items || [])
    .filter((e: CalEvent) => e.start && !hidden.includes(e._t))
    .sort((a: CalEvent, b: CalEvent) => (eventStart(a) as unknown as number) - (eventStart(b) as unknown as number));
  drawGrid();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const list = events
    .map((e, i): [CalEvent, number] => [e, i])
    .filter(([e]) => new Date(eventDays(e).at(-1) + 'T00:00') >= todayStart || start > todayStart || end <= todayStart); // periods that started but have not ended too
  el.innerHTML =
    (googleConnected
      ? L('<h2>Events <button class="btn k" id="specialAdd" title="Add a birthday, anniversary or important day">') +
        SVG(ICONS.plus) +
        L('Important date</button></h2>')
      : L('<h2>Events</h2>')) +
    (r.data.google_status === 'not_connected'
      ? `<div class="notice"><span>${L('The Google connection is missing or has expired.')}</span><button class="btn k" data-connect="google">${L('Reconnect')}</button></div>`
      : '') +
    (r.data.link_errors?.length
      ? `<div class="notice"><span>${esc(r.data.link_errors.join(', '))}${L(': could not be loaded')}</span></div>`
      : '') +
    (missingPermission
      ? L(
          '<div class="notice"><span>Update the Google permission to see birthdays, holidays and your other calendars.</span><button class="btn k" data-connect="google">Update</button></div>',
        )
      : '') +
    '<div id="events"></div>' +
    (list
      .map(
        ([e, i]) =>
          `<div class="row" data-e="${i}" tabindex="0" role="button" aria-label="${esc(eventName(e))}${L(' details"><span class="dot" style="--c:')}${esc(eventColor(e))}"></span><span title="${esc(eventName(e))}${calendarInfo(e).name ? ' · ' + esc(calendarInfo(e).name) : ''}">${esc(eventName(e))}</span><small${eventDays(e).length > 1 ? ` title="${timeRangeText(e)}"` : ''}>${eventDays(e).length > 1 ? progressText(e) : eventStart(e).toLocaleDateString(LOC, { day: 'numeric', month: 'short' }) + (e.start.dateTime ? ' ' + formatTime(eventStart(e)) : '')}</small></div>`,
      )
      .join('') ||
      '<p class="m">' +
        (calendarView === 'month' ? L('No upcoming events this month.') : L('No upcoming events this week.')) +
        '</p>');
  // nothing of the user's own yet: the quick way and the full one
  if (r.data.google_status === 'no_credentials' && !calendars.some((c) => c.link))
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="calConnect"><p class="m">${L('Your own calendar: view only in about a minute, or everything in about 10.')}</p><button class="btn k primary" data-addlink>${L('Show my calendar')}</button><button class="btn k" data-setup="google">${L('Connect fully')}</button></div>`,
    );
  drawEventForm();
  $('#events')!.insertAdjacentHTML('afterend', '<div id="calendarExtra"></div>');
  drawCalendarExtra(); // the 7 days sit right below the form: they do not disappear when the form opens; if space is short the list scrolls
  if ($('#settings').open) drawCalendarSettings();
}
// n: -1 previous, 1 next, 0 today; the grid slides in from the direction travelled
export function goMonth(n: number, target?: Date | string | number) {
  // target: go to that day's month / week (keyboard)
  const old = viewRange().start.getTime();
  if (target) {
    viewDate = new Date(target);
    viewDate.setHours(0, 0, 0, 0);
  } else if (!n) {
    viewDate = new Date();
    viewDate.setHours(0, 0, 0, 0);
  } else shiftDate(viewDate, n);
  selectedDate = null;
  const g = $('#grid'),
    direction = Math.sign(viewRange().start.getTime() - old);
  if (direction) {
    g.style.setProperty('--dx', direction * 16 + 'px');
    g.classList.remove('slideIn');
    void g.offsetWidth;
    g.classList.add('slideIn');
  }
  return loadCalendar();
}
// wiring, run once by main.ts at startup
export function initCalendar() {
  // arrow keys move between days (left/right a day, up/down a week); past the edge the month or week turns
  $('#grid').addEventListener('keydown', async (e) => {
    const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key],
      t = ((e.target as Element).closest?.('[data-t]') as HTMLElement | null | undefined)?.dataset.t;
    if (!n || !t) return;
    e.preventDefault();
    const d = new Date(t + 'T00:00');
    d.setDate(d.getDate() + n);
    const h = dayStr(d);
    if (!$(`#grid [data-t="${h}"]`)) await goMonth(0, d);
    $(`#grid [data-t="${h}"]`)?.focus();
  });
  $('#grid').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-t],[data-e]');
    if (!b) return;
    if (b.dataset.e !== undefined) return eventDetails(+b.dataset.e);
    if (!googleConnected) return needGoogle();
    selectedDate = new Date(b.dataset.t + 'T00:00');
    drawGrid();
    drawEventForm();
    $('#eventName')!.focus();
  };
  $('#prev').onclick = () => goMonth(-1);
  $('#next').onclick = () => goMonth(1);
  $('#todayBtn').onclick = () => goMonth(0);
  // clock card: the date opens today in the calendar, the alarm line opens the alarms
  $('#dateText').onclick = $('#dayName').onclick = () => {
    if (!cardOpen('takvim')) return;
    goMonth(0);
    $('[data-card=takvim]')!.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  $('#clockAlarm').onclick = () => S && alarmWindow();
  $('#clockAlarm').onkeydown = (e) => {
    if (e.key === 'Enter' && S) alarmWindow();
  };
  $('#calView').onclick = (e) => {
    const v = (e.target as HTMLElement).dataset.v;
    if (!v || v === calendarView) return;
    calendarView = v;
    if (S) {
      S.settings.calendarView = v;
      save();
    }
    const n = new Date();
    if (v === 'week' && n.getFullYear() === viewDate.getFullYear() && n.getMonth() === viewDate.getMonth())
      viewDate = new Date(n.setHours(0, 0, 0, 0)); // this month: show this week
    selectedDate = null;
    loadCalendar();
  };
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  events: (v: CalEvent[]) => (events = v),
  calendarView: (v: string) => (calendarView = v),
  viewDate: (v: Date) => (viewDate = v),
});
