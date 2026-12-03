import type { DateN } from './types';
import { notify, dayStr, formatTime, repeatName } from './core';
import { ileri } from './topbar';
import { gizliT } from './calendar';
import { WMO, aqiAd, havaTur, havaV } from './weather';
import { hizB } from './places';
import { setting, S, save } from './state';
import { drawTasks } from './tasks';
import { ozet } from './summary';
import { haftaBildir } from './diagnostics';

// Reminders: one Windows notification for due tasks and (if enabled) events starting within 10 minutes
export const bildirilen = new Set();
export const etkDk = () => ([5, 10, 15, 30].includes(+setting('etkDk')!) ? +setting('etkDk')! : 10); // reminder lead time (card setting)
// events of the next 6 months (ileri) without hidden calendars: reminders and the summary use these, whatever month the calendar shows
export const ileriGor = () => {
  const g = gizliT();
  return ileri.filter((e) => e.start && !g.includes(e._t));
};
export function hatirlat() {
  if (!S) return;
  const simdi = new Date();
  let degisti = false;
  for (const t of S.todos)
    if (t.due && !t.d && !t.n && new Date(t.due) <= simdi) {
      notify(t.tek ? L('Reminder · ') + repeatName(t.tek) : L('Reminder'), t.t);
      t.n = true;
      degisti = true;
    }
  if (degisti) {
    drawTasks();
    save();
  }
  if (setting('etk') !== false)
    for (const e of ileriGor()) {
      const b = new Date(e.start.dateTime!) as DateN,
        k = b - (simdi as DateN);
      if (k > 0 && k <= etkDk() * 6e4 && !bildirilen.has(e.id + e.start.dateTime)) {
        bildirilen.add(e.id + e.start.dateTime);
        notify(L('Upcoming event'), `${e.summary || L('(untitled)')} · ${formatTime(b)}`);
      }
    }
  ozet();
  havaUyar();
  havaAksam();
  haftaBildir();
}
// Weather alert: once a day in the morning (05–12) for today's rain (≥60%), frost, thunderstorm, snow,
// strong gusts (≥60 km/h), extreme heat (≥35°) or poor air (European AQI over 60)
export function havaUyar() {
  const n = new Date(),
    g = dayStr(n),
    d = havaV?.daily;
  if (
    !S ||
    setting('havaUyari') === false ||
    S.havaUyari === g ||
    n.getHours() < 5 ||
    n.getHours() >= 12 ||
    d?.time?.[0] !== g
  )
    return; // wait if the data is not for today (old cache)
  const f = havaV!.unit === 'f',
    y = d.precipitation_probability_max?.[0] as number,
    mn = d.temperature_2m_min?.[0],
    mx = d.temperature_2m_max?.[0],
    rz = d.wind_gusts_10m_max?.[0] as number,
    tr = havaTur(d.weather_code?.[0]),
    aq = havaV!.air_quality?.european_aqi as number,
    u: string[] = [];
  if (tr === 'firtina') u.push(L('thunderstorms'));
  else if (tr === 'kar') u.push(L('snow'));
  if (y >= 60) u.push(L('rain chance ') + pct(y));
  if (typeof mn === 'number' && mn <= (f ? 32 : 0)) u.push(`${L('frost expected (low ')}${Math.round(mn)}°)`);
  if (rz >= (f ? 37 : 60)) u.push(L('strong gusts (') + Math.round(rz) + hizB(havaV!) + ')');
  if (mx >= (f ? 95 : 35)) u.push(`${L('extreme heat (high ')}${Math.round(mx)}°)`);
  if (aq > 60) u.push(L('air quality ') + aqiAd(aq).toLocaleLowerCase(LOC));
  S.havaUyari = g;
  save();
  if (u.length) notify(L('Weather alert'), L('Today ') + u.join(', ') + '.');
}
// Evening note: once a day after 18:00, tomorrow's weather in the main city
export function havaAksam() {
  const n = new Date(),
    g = dayStr(n),
    d = havaV?.daily;
  if (
    !S ||
    setting('havaAksam') === false ||
    S.havaAksam === g ||
    n.getHours() < 18 ||
    d?.time?.[0] !== g ||
    !d.time[1]
  )
    return;
  const y = d.precipitation_probability_max?.[1] ?? 0;
  S.havaAksam = g;
  save();
  notify(
    L('Tomorrow · ') + havaV!.city,
    `${WMO[d.weather_code[1]] || ''}, ${Math.round(d.temperature_2m_max[1])}° / ${Math.round(d.temperature_2m_min[1])}°` +
      (y >= 30 ? L(', rain ') + pct(y) : '') +
      '.',
  );
}
