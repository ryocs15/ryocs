import { repeatDays, localIso } from './core';
// Next time of a repeating task: the first repeat after now (time of day kept). monthDay: a monthly task's own day of the month
// (t.monthDay), so 31 Jan → 28 Feb → 31 Mar, not 28 Mar: the stored date of a short month is not the task's day.
export function nextTime(due: string | undefined, repeat: string, now = new Date(), monthDay?: number) {
  let d = due ? new Date(due) : new Date(NaN);
  if (isNaN(d as unknown as number)) {
    d = new Date(now);
    d.setHours(9, 0, 0, 0);
  }
  const g = monthDay || d.getDate(),
    weekdays = repeatDays(repeat);
  do {
    if (weekdays)
      do d.setDate(d.getDate() + 1);
      while (!weekdays.includes(d.getDay()));
    else if (repeat === 'month') {
      d.setDate(1);
      d.setMonth(d.getMonth() + 1);
      d.setDate(Math.min(g, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    } else {
      d.setDate(d.getDate() + (repeat === 'week' ? 7 : 1));
      if (repeat === 'workday') while (d.getDay() % 6 === 0) d.setDate(d.getDate() + 1);
    }
  } while (d <= now);
  return localIso(d);
}
// Quick add with a date at the end of the text: "Dentist tomorrow 15:00", "Rapor cuma", "Call mom saat 18.30". Only the end is read, so
// "Pazartesi raporu" stays a title. Only a day: 09:00; only a time: today, or tomorrow if it has passed; a weekday already past: next week.
// No short forms that are words: "sat", "sun", "sal" are Turkish verbs ("Arabayı sat"), "per", "cum", "paz", "çar" are too close to words.
export const DAY_NAMES = [
  ['pazar', 'sunday'],
  ['pazartesi', 'pzt', 'monday', 'mon'],
  ['salı', 'tuesday', 'tue'],
  ['çarşamba', 'wednesday', 'wed'],
  ['perşembe', 'thursday', 'thu'],
  ['cuma', 'friday', 'fri'],
  ['cumartesi', 'cmt', 'saturday'],
];
export const DAY_RE = new RegExp(`\\s(bugün|today|yarın|tomorrow|${DAY_NAMES.flat().join('|')})$`, 'i');
export function parseTask(text: string, now = new Date()) {
  let t = ' ' + text.trim(),
    dayOffset: number | null = null,
    hourMin: number[] | null = null,
    nextWeek = false;
  for (let k = 0; k < 2; k++) {
    // "yarın 15:00" or "15:00 yarın"
    // 18:30 is always a time; 18.30 only after "saat" (else "Fatura öde 12.50" would be a 12:50 reminder)
    const z: RegExpMatchArray | null | false =
      !hourMin &&
      (t.match(/\s(?:saat\s)?([01]?\d|2[0-3]):([0-5]\d)$/i) || t.match(/\ssaat\s([01]?\d|2[0-3])\.([0-5]\d)$/i));
    if (z) {
      hourMin = [+z[1], +z[2]];
      t = t.slice(0, -z[0].length);
      continue;
    }
    const m: RegExpMatchArray | null | false = dayOffset === null && t.match(DAY_RE);
    if (m) {
      const w: string = m[1].toLocaleLowerCase('tr');
      t = t.slice(0, -m[0].length);
      if (w === 'bugün' || w === 'today') dayOffset = 0;
      else if (w === 'yarın' || w === 'tomorrow') dayOffset = 1;
      else {
        dayOffset = (DAY_NAMES.findIndex((a) => a.includes(w)) - now.getDay() + 7) % 7;
        nextWeek = true;
      }
    }
  }
  t = t.trim();
  if ((dayOffset === null && !hourMin) || !t) return { t: text };
  const d = new Date(now);
  d.setSeconds(0, 0);
  d.setHours(...((hourMin || [9, 0]) as [number, number]));
  if (dayOffset !== null) d.setDate(d.getDate() + dayOffset);
  else if (d <= now) d.setDate(d.getDate() + 1);
  if (nextWeek && d <= now)
    d.setDate(d.getDate() + 7); // "friday 08:00" said on Friday at 10: next week
  else if (dayOffset === 0 && d <= now && !hourMin) d.setHours(Math.max(now.getHours() + 1, 9)); // "today" alone late in the day: within the next hour
  return { t, due: localIso(d) };
}
