import type { DateN } from './types';
import { notify, dayStr, formatTime, repeatName } from './core';
import { upcoming } from './topbar';
import { hiddenCalendars } from './calendar';
import { WMO, aqiName, weatherKind, weatherData } from './weather';
import { speedUnit } from './places';
import { setting, S, save } from './state';
import { drawTasks } from './tasks';
import { showSummary } from './summary';
import { notifyWeek } from './diagnostics';

// Reminders: one Windows notification for due tasks and (if enabled) events starting within 10 minutes
// events already announced, kept over a page reload (a sync does one by itself)
export const storedNotices = (): Set<string> => {
  try {
    return new Set(JSON.parse(sessionStorage[STORAGE.announced] || '[]'));
  } catch {
    return new Set();
  }
};
export const notified = storedNotices();
export const eventMinutes = () =>
  [5, 10, 15, 30].includes(+setting('eventNoticeMinutes')!) ? +setting('eventNoticeMinutes')! : 10; // reminder lead time (card setting)
// events of the next 6 months (upcoming) without hidden calendars: reminders and the summary use these, whatever month the calendar shows
export const upcomingVisible = () => {
  const g = hiddenCalendars();
  return upcoming.filter((e) => e.start && !g.includes(e._t));
};
export function remind() {
  if (!S) return;
  const now = new Date();
  let changed = false;
  for (const t of S.todos)
    if (t.due && !t.done && !t.reminded && new Date(t.due) <= now) {
      notify(t.repeat ? L('Reminder · ') + repeatName(t.repeat) : L('Reminder'), t.text);
      t.reminded = true;
      changed = true;
    }
  if (changed) {
    drawTasks();
    save();
  }
  if (setting('eventNotices') !== false)
    for (const e of upcomingVisible()) {
      const b = new Date(e.start.dateTime!) as DateN,
        k = b - (now as DateN);
      if (k > 0 && k <= eventMinutes() * 6e4 && !notified.has(e.id + e.start.dateTime)) {
        notified.add(e.id + e.start.dateTime);
        try {
          sessionStorage[STORAGE.announced] = JSON.stringify([...notified]);
        } catch {}
        notify(L('Upcoming event'), `${e.summary || L('(untitled)')} · ${formatTime(b)}`);
      }
    }
  showSummary();
  warnWeather();
  eveningWeather();
  notifyWeek();
}
// Weather alert: once a day in the morning (05–12) for today's rain (≥60%), frost, thunderstorm, snow,
// strong gusts (≥60 km/h), extreme heat (≥35°) or poor air (European AQI over 60)
export function warnWeather() {
  const n = new Date(),
    g = dayStr(n),
    d = weatherData?.daily;
  if (
    !S ||
    setting('weatherAlert') === false ||
    S.weatherAlertDay === g ||
    n.getHours() < 5 ||
    n.getHours() >= 12 ||
    d?.time?.[0] !== g
  )
    return; // wait if the data is not for today (old cache)
  const f = weatherData!.unit === 'f',
    y = d.precipitation_probability_max?.[0] as number,
    mn = d.temperature_2m_min?.[0],
    mx = d.temperature_2m_max?.[0],
    gust = d.wind_gusts_10m_max?.[0] as number,
    kind = weatherKind(d.weather_code?.[0]),
    aq = weatherData!.air_quality?.european_aqi as number,
    u: string[] = [];
  if (kind === 'storm') u.push(L('thunderstorms'));
  else if (kind === 'snow') u.push(L('snow'));
  if (y >= 60) u.push(L('rain chance ') + pct(y));
  if (typeof mn === 'number' && mn <= (f ? 32 : 0)) u.push(`${L('frost expected (low ')}${Math.round(mn)}°)`);
  if (gust >= (f ? 37 : 60)) u.push(L('strong gusts (') + Math.round(gust) + speedUnit(weatherData!) + ')');
  if (mx >= (f ? 95 : 35)) u.push(`${L('extreme heat (high ')}${Math.round(mx)}°)`);
  if (aq > 60) u.push(L('air quality ') + aqiName(aq).toLocaleLowerCase(LOC));
  S.weatherAlertDay = g;
  save();
  if (u.length) notify(L('Weather alert'), L('Today ') + u.join(', ') + '.');
}
// Evening note: once a day after 18:00, tomorrow's weather in the main city
export function eveningWeather() {
  const n = new Date(),
    g = dayStr(n),
    d = weatherData?.daily;
  if (
    !S ||
    setting('eveningWeather') === false ||
    S.eveningWeatherDay === g ||
    n.getHours() < 18 ||
    d?.time?.[0] !== g ||
    !d.time[1]
  )
    return;
  const y = d.precipitation_probability_max?.[1] ?? 0;
  S.eveningWeatherDay = g;
  save();
  notify(
    L('Tomorrow · ') + weatherData!.city,
    `${WMO[d.weather_code[1]] || ''}, ${Math.round(d.temperature_2m_max[1])}° / ${Math.round(d.temperature_2m_min[1])}°` +
      (y >= 30 ? L(', rain ') + pct(y) : '') +
      '.',
  );
}
