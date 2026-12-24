import type { DateN } from './types';
import { ICONS, SVG, api, notify, esc, dayStr, formatTime } from './core';
import { openWindow } from './dialog';
import { upcomingTime } from './topbar';
import { durationText, placeToday } from './extras';
import { eventName, eventDay, eventOnDay, calendarTried } from './calendar';
import { WMO, weatherTried, weatherData } from './weather';
import { setting, S, save } from './state';
import { upcomingVisible } from './reminders';
import { cardOpen } from './cards';
import { eventKind } from './eventstyles';
import { trLower } from './news';
import { appDisplayName, screenDuration } from './screentime';
// Weekly summary, Monday to Sunday: focus, tasks, habits, screen time, each compared with the same days of the week before.
// Lines only for cards in use. Sunday 20:00: one notification (if RYOCS was closed then, at the next start until Monday night).
export const mondayOf = (d: Date | number | string) => {
  const x = new Date(d) as DateN;
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};
export const dayList = (start: Date | number | string, n: number) =>
  [...Array(n)].map((_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return dayStr(d);
  });
export interface WeekData {
  focus?: { n: number; n0: number; dk: number; top?: [string, number] };
  tasks?: { n: number; n0: number };
  habits?: { name: string; n: number }[];
  screen?: { t: number; t0: number; average: number; first: string[] };
}
export async function loadWeek(start: Date | number | string, n: number) {
  const thisWeek = dayList(start, n),
    prevStart = new Date(start);
  prevStart.setDate(prevStart.getDate() - 7);
  const lastWeek = dayList(prevStart, n);
  const sumOf = (o: Record<string, number> | undefined, g: string[]) =>
      g.reduce((t, k) => t + (+(o?.[k] as number) || 0), 0),
    r: WeekData = {};
  if (cardOpen('odak')) {
    const log = S.focusLog || [],
      min = (g: string[]) => log.filter((x) => g.includes(x.day)).reduce((t, x) => t + x.minutes, 0),
      byTopic: Record<string, number> = {};
    for (const x of log) if (thisWeek.includes(x.day) && x.task) byTopic[x.task] = (byTopic[x.task] || 0) + x.minutes;
    r.focus = {
      n: sumOf(S.focusDays, thisWeek),
      n0: sumOf(S.focusDays, lastWeek),
      dk: min(thisWeek),
      top: Object.entries(byTopic).sort((a, b) => b[1] - a[1])[0],
    };
  }
  if (cardOpen('gorevler')) {
    r.tasks = { n: sumOf(S.doneDays, thisWeek), n0: sumOf(S.doneDays, lastWeek) };
    if (S.habits.length)
      r.habits = S.habits.map((h) => ({ name: h.name, n: thisWeek.filter((g) => h.days?.[g]).length }));
  }
  if (cardOpen('ekran')) {
    const v = await api('/api/screentime', {}),
      hidden = setting('hiddenPrograms') || [];
    if (v.status === 'ok' && v.data?.days) {
      const sumApps = (g: string[]) => {
        const p: Record<string, number> = {};
        for (const d of g)
          for (const [k, s] of Object.entries((v.data.days[d] || {}) as Record<string, number>)) {
            const a = appDisplayName(k);
            if (!hidden.includes(a)) p[a] = (p[a] || 0) + s;
          }
        return p;
      };
      const p = sumApps(thisWeek),
        t = Object.values(p).reduce((a, b) => a + b, 0),
        t0 = Object.values(sumApps(lastWeek)).reduce((a, b) => a + b, 0);
      if (t || t0)
        r.screen = {
          t,
          t0,
          average: t / n,
          first: Object.entries(p)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map((x) => x[0]),
        };
    }
  }
  return r;
}
// full: a finished week (from the notification); otherwise this week so far, against the same days of last week
export async function showWeek(start?: Date, full = false) {
  // on Monday the new week has one day: the finished week before it is the useful one
  if (!start) {
    start = mondayOf(new Date());
    if (new Date().getDay() === 1) {
      start.setDate(start.getDate() - 7);
      full = true;
    }
  }
  const n = full || mondayOf(new Date()) - (start as DateN) !== 0 ? 7 : ((new Date().getDay() + 6) % 7) + 1,
    r = await loadWeek(start!, n);
  const end = new Date(start!);
  end.setDate(end.getDate() + 6);
  const diff = (a: number, b: number, f: (x: number) => string | number = (x: number) => x) =>
    a === b ? L('same as last week') : (a > b ? '↑ ' : '↓ ') + f(Math.abs(a - b));
  const row = (name: string, mainText: string | number, subText: string | undefined, f: string) =>
    `<div class="setRow weekRow"><span><b>${name}</b> ${mainText}${subText ? `<small>${subText}</small>` : ''}</span><small class="weekDiff">${f}</small></div>`;
  let h = '';
  if (r.focus)
    h += row(
      L('Focus'),
      `${r.focus.n}${Ln(' rounds', r.focus.n, ' round')}${r.focus.dk ? ' · ' + durationText(r.focus.dk * 6e4) : ''}`,
      r.focus.top ? L('Most: ') + esc(r.focus.top[0]) + ' (' + durationText(r.focus.top[1] * 6e4) + ')' : '',
      diff(r.focus.n, r.focus.n0, (x) => x + Ln(' rounds', x, ' round')),
    );
  if (r.tasks) h += row(L('Tasks'), `${r.tasks.n}${L(' completed')}`, '', diff(r.tasks.n, r.tasks.n0));
  if (r.habits)
    h += row(
      L('Habits'),
      '',
      r.habits.map((a) => esc(a.name) + ' ' + a.n + '/' + n + (a.n === n ? ' 🔥' : '')).join(' · '),
      '',
    );
  if (r.screen)
    h += row(
      L('Screen time'),
      `${screenDuration(r.screen.t)} · ${L('daily avg. ')}${screenDuration(r.screen.average)}`,
      r.screen.first.map(esc).join(' · '),
      diff(Math.round(r.screen.t / 60), Math.round(r.screen.t0 / 60), (x) => durationText(x * 6e4)),
    );
  const date = (d: Date) => d.toLocaleDateString(LOC, { day: 'numeric', month: 'long' });
  openWindow(
    `<div class="inner"><div class="dh"><h1>${L('Weekly summary')}</h1><button class="rb" data-close aria-label="${L('Close')}" title="${L('Close (Esc)')}">${SVG(ICONS.close)}</button></div>` +
      `<p class="m">${date(start)} – ${date(end)}${n < 7 ? L(' · so far, against the same days of last week') : ''}</p>` +
      (h || `<p class="m">${L('Nothing to show: the focus, tasks or screen time card is not open.')}</p>`) +
      '</div>',
  );
}
// Morning summary: once on the first open of the day (after 05:00)
export function showSummary() {
  const n = new Date(),
    g = dayStr(n);
  if (
    !S ||
    setting('morningSummary') === false ||
    S.summaryDay === g ||
    n.getHours() < 5 ||
    !weatherTried ||
    !calendarTried
  )
    return;
  const dueTasks = S.todos.filter((t) => !t.done && t.due && t.due.slice(0, 10) <= g),
    lateCount = dueTasks.filter((t) => new Date(t.due!) < n).length,
    p: string[] = [],
    c: string[] = [];
  p.push(
    dueTasks.length
      ? `${dueTasks.length}${Ln(' tasks', dueTasks.length, ' task')}${lateCount ? ` (${lateCount}${Ln(' overdue)', lateCount)}` : ''}`
      : L('No tasks for today'),
  );
  if (upcomingTime) {
    // the calendar answered in this session
    const l = upcomingVisible(),
      tomorrow = new Date(n);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const todayEvents = l.filter((e) => eventOnDay(e, g)),
      tomorrowEvents = l.filter((e) => eventKind(e) && eventDay(e) === dayStr(tomorrow)); // tomorrow: only those that start
    const special = todayEvents.filter(eventKind),
      ordinary = todayEvents.filter((e) => !eventKind(e));
    const first = ordinary
      .filter((e) => e.start.dateTime && new Date(e.start.dateTime) > n)
      .sort((a, b) => (new Date(a.start.dateTime!) as DateN) - (new Date(b.start.dateTime!) as DateN))[0];
    if (first) c.push(`${L('first event')} ${formatTime(new Date(first.start.dateTime!))} ${eventName(first)}`);
    if (special.length) p.unshift(L('Today: ') + special.map(eventName).join(', '));
    p.push(
      ordinary.length
        ? `${ordinary.length}${Ln(' events', ordinary.length, ' event')}${first ? L(', next ') + formatTime(new Date(first.start.dateTime!)) : ''}`
        : L('no events'),
    );
    if (tomorrowEvents.length) p.push(L('Tomorrow: ') + tomorrowEvents.map(eventName).join(', '));
  }
  // after a night asleep the forecast can still be yesterday's: its row for today, and no temperature of now
  const row = weatherData ? weatherData.daily.time.indexOf(placeToday(weatherData)) : -1;
  if (row >= 0) {
    const d = weatherData!.daily,
      y = d.precipitation_probability_max?.[row] ?? 0;
    p.push(
      `${Math.round(d.temperature_2m_max[row])}° / ${Math.round(d.temperature_2m_min[row])}°${y >= 40 ? L(', rain ') + pct(y) : ''}`,
    );
  }
  // one sentence: first event, weather, waiting tasks; missing parts are skipped
  if (row === 0 && weatherData?.current)
    c.push(
      `${L('weather')} ${trLower(WMO[weatherData.current.weather_code] || '')} ${Math.round(weatherData.current.temperature_2m)}°`.replace(
        '  ',
        ' ',
      ),
    );
  const openTasks = S.todos.filter((t) => !t.done).length;
  if (openTasks) c.push(openTasks + Ln(' tasks waiting', openTasks, ' task waiting'));
  const sentence = c.join(', ');
  notify(
    n.getHours() < 12 ? greetName(L('Good morning'), setting('name')) : L("Today's summary"),
    p.join(' · '),
    sentence && sentence[0].toLocaleUpperCase(LOC) + sentence.slice(1) + '.',
  );
  S.summaryDay = g;
  save();
}
