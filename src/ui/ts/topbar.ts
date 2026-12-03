import { $, is12h, api, esc, dayStr, saveCache, formatTime, time24, formatTimeStr } from './core';
import { sortedCountdowns, countdownText } from './clock';
import { SECOND_CLOCKS, holidayId } from './cardoptions';
import { drawCalendarExtra, topPlace } from './extras';
import {
  timeRangeText,
  eventName,
  openEvent,
  eventDay,
  eventOnDay,
  hiddenCalendars,
  eventDays,
  setCalendarTried,
  calendarWarned,
  eventStart,
} from './calendar';
import { WMO } from './weather';
import { setting, S } from './state';
import { eventKind } from './eventstyles';
import { setters } from './test';
import type { CalEvent, Countdown, DateN } from './types';

// Top panel and clock card: events of the next 6 months (independent of the month shown)
export let upcoming: CalEvent[] = [],
  upcomingTime = 0,
  lastUpdated = 0,
  topbarLast = '';
export const setUpcoming = (v: CalEvent[]) => {
    upcoming = v;
  },
  setLastUpdated = (v: number) => {
    lastUpdated = v;
  },
  setTopbarLast = (v: string) => {
    topbarLast = v;
  }; // other modules assign through these (an imported binding is read-only)
export let calendarCountdowns: Countdown[] = []; // the calendar's special days for the countdown list (filled by drawTopbar)
export async function fetchUpcoming(force?: boolean) {
  if (!force && Date.now() - upcomingTime < 6e5) return;
  const b = new Date();
  b.setHours(0, 0, 0, 0);
  const s = new Date(b);
  s.setDate(s.getDate() + 183);
  const r = await api('/api/calendar', { min: b.toISOString(), max: s.toISOString(), holidays: holidayId() });
  setCalendarTried(true);
  if (r.status !== 'ok') {
    if (r.status === 'no_credentials' || r.status === 'not_connected') {
      upcoming = [];
      upcomingTime = 0;
    }
    return;
  }
  upcomingTime = Date.now();
  upcoming = r.data.items || [];
  saveCache();
  drawCalendarExtra();
}
export const timeInZone = (tz: string, d: Date, machine?: boolean | number) =>
  d.toLocaleTimeString(machine ? 'en-GB' : LOC, {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: machine || !is12h() ? 'h23' : 'h12',
  }); // mak: 24 h for comparing
export const leftText = (min: number) =>
  min < 60
    ? min + L(' min from now')
    : min < 180
      ? Math.floor(min / 60) + L(' h ') + (min % 60 ? (min % 60) + L(' min ') : '') + L('from now')
      : null;
export function drawTopbar() {
  const n = new Date() as DateN,
    today = dayStr(n),
    tomorrow = dayStr(new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1)),
    hidden = hiddenCalendars();
  const events = upcoming
    .filter((e) => e.start && !hidden.includes(e._t))
    .sort((a, b) => eventStart(a) - eventStart(b));
  // next: a timed event starting within 24 hours; otherwise tomorrow's special day
  const s = events.find((e) => e.start.dateTime && eventStart(e) > n && eventStart(e) - n < 864e5);
  let nextChip = null,
    chipEvent = null;
  if (s) {
    const min = Math.ceil((eventStart(s) - n) / 6e4);
    nextChip =
      eventName(s) +
      ' · ' +
      (leftText(min) ||
        (eventDay(s) === today ? formatTime(eventStart(s)) : L('tomorrow ') + formatTime(eventStart(s))));
    chipEvent = s;
  } else {
    const y = events.find((e) => eventKind(e) && eventDay(e) === tomorrow);
    if (y) {
      nextChip = L('Tomorrow: ') + eventName(y);
      chipEvent = y;
    }
  }
  // summary of the day: today's timed events and special days, tasks due today, current weather
  const place = topPlace(),
    todayEvents = events.filter((e) => eventOnDay(e, today) && (e.start.dateTime || eventKind(e))),
    dueTasks = S ? S.todos.filter((t) => !t.done && t.due && t.due.slice(0, 10) <= today).length : 0;
  const summaryParts = [
    todayEvents.length
      ? todayEvents.length + (todayEvents.length > 1 ? Ln(' events', todayEvents.length, ' event') : L(' event'))
      : '',
    dueTasks ? dueTasks + (dueTasks > 1 ? Ln(' tasks', dueTasks, ' task') : L(' task')) : '',
    place.w
      ? (place.name && place.name + ' ') +
        Math.round(place.w.current.temperature_2m) +
        '° ' +
        (WMO[place.w.current.weather_code] || '').toLocaleLowerCase(LOC)
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
  // countdown: the nearest ⭐ important date (otherwise another special day); for an ongoing period, which day it is
  const g =
    events.find((e) => eventKind(e) === 'onemli' && eventDays(e).at(-1)! >= today) ||
    events.find((e) => eventKind(e) && eventDay(e) > today);
  let special = '',
    specialTitle = g ? eventName(g) + ' · ' + timeRangeText(g) : '';
  calendarCountdowns = events
    .filter((e) => eventKind(e) && eventDays(e).at(-1)! >= today)
    .slice(0, 6)
    .map((e) => ({ name: eventName(e), date: eventDays(e)[0] }));
  if (g) {
    const days = eventDays(g),
      i = days.indexOf(today),
      diff = Math.round(((new Date(days[0] + 'T00:00') as DateN) - (new Date(today + 'T00:00') as DateN)) / 864e5);
    special =
      (i >= 0
        ? days.length > 1
          ? `<b>${i + 1}${L(' · day ')}${days.length}</b>`
          : L('<b>Today</b>')
        : diff === 1
          ? L('<b>Tomorrow</b>')
          : `<b>${diff}${Ln(' days</b>', diff, ' day</b>')}`) +
      ' · ' +
      esc(eventName(g));
  }
  // a local countdown is shown if it is nearer than the calendar one (an ongoing calendar period comes first)
  const nextCountdown = sortedCountdowns().find((x) => x.date >= today);
  if (nextCountdown && (!g || nextCountdown.date < (eventDays(g)[0] > today ? eventDays(g)[0] : today))) {
    special = `<b>${countdownText(nextCountdown.date, today)}</b> · ${esc(nextCountdown.name)}`;
    specialTitle =
      nextCountdown.name +
      ' · ' +
      new Date(nextCountdown.date + 'T00:00').toLocaleDateString(LOC, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
  }
  // second clock in our own zone is hidden; in Turkish it shows Turkey instead (for those living abroad)
  let tz = setting('secondClock') ?? '',
    name = SECOND_CLOCKS[tz];
  if (tz && timeInZone(tz, n, 1) === time24(n)) {
    tz = LANG === 'tr' && tz !== 'Europe/Istanbul' ? 'Europe/Istanbul' : '';
    name = L('Turkey');
  }
  const d = place.w?.daily,
    placeText = place.name ? ' · ' + esc(place.name) : '',
    sunText = d?.sunrise?.[0]
      ? `<span title="${L('Sunrise')}${placeText}"><svg viewBox="0 0 24 24"><path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3.5v6M9 6.5l3-3 3 3"/></svg>${formatTimeStr(d.sunrise[0].slice(11, 16))}</span><span title="${L('Sunset')}${placeText}"><svg viewBox="0 0 24 24"><path d="M3 19h18M6.5 19a5.5 5.5 0 0 1 11 0M12 3.5v6M9 6.5l3 3 3-3"/></svg>${formatTimeStr(d.sunset![0].slice(11, 16))}</span>`
      : '';
  const offline =
    !navigator.onLine || calendarWarned || !!document.querySelector('#weather .offlineNote,#dayEvents .offlineNote');
  if (lastUpdated) {
    const min = Math.floor((Date.now() - lastUpdated) / 6e4);
    $('#refresh').title =
      (offline ? L('Offline: showing the last known data. ') : '') +
      L('Last updated: ') +
      (min < 1 ? L('just now') : Lf('{0} min ago', min)) +
      L(' · Refresh (F5)');
  }
  const signature = JSON.stringify([
    nextChip,
    summaryParts,
    special,
    tz && name + ' ' + timeInZone(tz, n),
    sunText,
    offline,
  ]);
  if (signature === topbarLast) return;
  topbarLast = signature;
  const c = $('#nextEvent');
  c.hidden = !nextChip;
  c.textContent = nextChip || '';
  c.title = nextChip ? nextChip + L(' · click for details') : '';
  c.onclick = () => chipEvent && openEvent(chipEvent);
  $('#daySummary').textContent = summaryParts;
  $('#countdown').innerHTML = special;
  $('#countdown').tabIndex = special ? 0 : -1;
  $('#countdown').title = specialTitle && specialTitle + L(' · click for all countdowns');
  $('#clockTime2').hidden = !tz;
  $('#clockTime2').textContent = tz ? name + ' ' + timeInZone(tz, n) : '';
  $('#sunTimes').innerHTML = sunText;
  $('#refresh').classList.toggle('offline', offline);
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  upcoming: (v: CalEvent[]) => (upcoming = v),
  topbarLast: (v: string) => (topbarLast = v),
});
