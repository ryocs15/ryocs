import ICAL from 'ical.js';
import { offsetIso } from './core';
import type { CalEvent } from './types';
// Reading a calendar file (the iCalendar format) with ical.js. Nothing here touches the page: tests/icsspeed.test.ts runs it under node.

// one event of the file, ready to be placed in a period
interface FileEvent {
  e: ICAL.Event;
  repeats: boolean;
  changed: Set<number>; // occurrences left out: they have an entry of their own (moved or cancelled) or an EXDATE
}
// the last file of each link: every month the user opens reads the same one
const files = new Map<string, { text: string; l: FileEvent[] }>();
const STEPS = 5000; // a rule never takes longer than this many repeats per period
const seconds = (t: ICAL.Time) => t.toUnixTime();

// A zone the file names but does not describe: the browser knows the usual names ("America/New_York").
// shortcut: Windows' own names ("Eastern Standard Time") stay local time; a table of names if a real calendar needs it
class NamedZone extends ICAL.Timezone {
  private wall: Intl.DateTimeFormat;
  constructor(name: string) {
    super({ tzid: name });
    this.wall = new Intl.DateTimeFormat('sv', { timeZone: name, dateStyle: 'short', timeStyle: 'medium' }); // unknown: throws
  }
  utcOffset(t: ICAL.Time) {
    const local = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second),
      offset = (ms: number) => Date.parse(this.wall.format(ms).replace(' ', 'T') + 'Z') - ms || 0;
    return offset(local - offset(local)) / 1000; // the second look: near a change to or from summer time
  }
}
function addZones(text: string) {
  for (const name of new Set([...text.matchAll(/;TZID="?([^":;\r\n]+)/g)].map((m) => m[1])))
    if (!ICAL.TimezoneService.has(name))
      try {
        ICAL.TimezoneService.register(new NamedZone(name), name);
      } catch {}
}

// the events of a file; several calendars in one file are a list of them
const eventsOf = (text: string): ICAL.Component[] => {
  const p = ICAL.parse(text) as unknown[];
  return ((Array.isArray(p[0]) ? p : [p]) as unknown[][]).flatMap((c) =>
    new ICAL.Component(c as ConstructorParameters<typeof ICAL.Component>[0]).getAllSubcomponents('vevent'),
  );
};
function parseIcs(text: string): FileEvent[] {
  addZones(text); // a description in the file comes first
  let all: ICAL.Component[] = [];
  try {
    all = eventsOf(text);
  } catch {
    // one damaged line stops the whole file: each event is read on its own then
    const parts = (k: string) => text.match(new RegExp(`^BEGIN:${k}\\r?$[\\s\\S]*?^END:${k}\\r?$`, 'gm')) || [],
      zones = parts('VTIMEZONE').join('\r\n');
    for (const e of parts('VEVENT'))
      try {
        all.push(...eventsOf(`BEGIN:VCALENDAR\r\n${zones ? zones + '\r\n' : ''}${e}\r\nEND:VCALENDAR`));
      } catch {}
  }
  const changed = new Map<string, Set<number>>(),
    l: FileEvent[] = [];
  for (const c of all)
    try {
      const e = new ICAL.Event(c, { exceptions: [] }); // without the list it looks through the whole file for each event
      if (!e.startDate) continue;
      if (!changed.has(e.uid)) changed.set(e.uid, new Set());
      if (e.recurrenceId) changed.get(e.uid)!.add(seconds(e.recurrenceId));
      if (String(c.getFirstPropertyValue('status')).toUpperCase() === 'CANCELLED') continue;
      const rules = c.getAllProperties('rrule').map((p) => p.getFirstValue() as ICAL.Recur);
      for (const x of c.getAllProperties('exdate'))
        for (const t of x.getValues() as ICAL.Time[]) changed.get(e.uid)!.add(seconds(t));
      for (const x of rules)
        if (x.until?.isDate && !e.startDate.isDate) {
          // "until 3 December" means that day too
          const t = e.startDate.clone();
          Object.assign(t, {
            year: x.until.year,
            month: x.until.month,
            day: x.until.day,
            hour: 23,
            minute: 59,
            second: 59,
          });
          x.until = t;
        }
      l.push({
        e,
        repeats:
          e.isRecurring() &&
          !e.recurrenceId &&
          rules.every((x) => ['MONTHLY', 'YEARLY'].includes(x.freq) || canMatch(e, x)),
        changed: changed.get(e.uid)!,
      });
    } catch {} // one damaged event does not hide the others
  return l;
}
// The first of the days a daily or weekly rule goes through that its other parts allow; false: none ever does. ical.js would look
// for one forever ("every 7 days, on Mondays", started on a Wednesday).
function canMatch(e: ICAL.Event, rule: ICAL.Recur): boolean {
  const part = (k: string) => (rule.getComponent(k) as unknown[]).map(String),
    byDay = part('BYDAY'),
    byMonth = part('BYMONTH'),
    byMonthDay = part('BYMONTHDAY'),
    daily = rule.freq === 'DAILY';
  if (part('BYYEARDAY').length || part('BYWEEKNO').length) return false; // not allowed in these rules
  if (!byMonth.length && !byMonthDay.length && !(daily && byDay.length)) return true;
  if (!daily && rule.freq !== 'WEEKLY') return false; // hours and minutes with such parts: not read
  const names = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'],
    s = e.startDate,
    step = rule.interval || 1;
  for (let k = 0; k < 3000; k++)
    for (let w = 0; w < (daily ? 1 : 7); w++) {
      const d = new Date(Date.UTC(s.year, s.month - 1, s.day + k * step * (daily ? 1 : 7) + w)),
        last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(),
        day = d.getUTCDate();
      if (
        (!byDay.length || byDay.some((x) => x.endsWith(names[d.getUTCDay()]))) &&
        (!byMonth.length || byMonth.includes(String(d.getUTCMonth() + 1))) &&
        (!byMonthDay.length || byMonthDay.includes(String(day)) || byMonthDay.includes(String(day - last - 1)))
      )
        return true;
    }
  return false;
}
// A daily or weekly rule without a count can start later, a whole number of its periods on: years of old repeats are not counted through
function lateStart(e: ICAL.Event, before: number): ICAL.Time | undefined {
  const rules = e.component.getAllProperties('rrule').map((p) => p.getFirstValue() as ICAL.Recur);
  if (rules.length !== 1 || rules[0].count || !['DAILY', 'WEEKLY'].includes(rules[0].freq)) return;
  const days = (rules[0].freq === 'WEEKLY' ? 7 : 1) * (rules[0].interval || 1),
    n = Math.floor((before - seconds(e.startDate)) / 86400 / days) - 1;
  if (n < 1) return;
  const t = e.startDate.clone();
  t.adjust(n * days, 0, 0, 0);
  return t;
}
export function readIcs(text: string, link: { id: string }, min: Date, max: Date): CalEvent[] {
  let f = files.get(link.id);
  if (f?.text !== text) files.set(link.id, (f = { text, l: parseIcs(text) }));
  const out: CalEvent[] = [],
    when = (t: ICAL.Time) => (t.isDate ? { date: t.toString() } : { dateTime: offsetIso(t.toJSDate()) });
  for (const { e, repeats, changed } of f.l)
    try {
      const add = (start: ICAL.Time, end: ICAL.Time) => {
        const a = start.toJSDate(),
          b = end.toJSDate();
        if (a >= max || (b <= min && !(+a === +b && a >= min))) return;
        const text = (k: string) => String(e.component.getFirstPropertyValue(k) ?? '') || undefined;
        out.push({
          id: `link-${link.id}-${e.uid}-${start.toString()}`,
          _t: link.id,
          recurringEventId: repeats || e.recurrenceId ? `link-${link.id}-${e.uid}` : undefined, // a colour is for all of them
          summary: e.summary || undefined,
          start: when(start),
          end: when(end),
          location: e.location || undefined,
          description: e.description || undefined,
          hangoutLink: text('x-google-conference'),
        });
      };
      if (!repeats) {
        add(e.startDate, e.endDate);
        continue;
      }
      const length = e.duration,
        i = e.iterator(lateStart(e, +min / 1000 - length.toSeconds()));
      let t: ICAL.Time | undefined;
      // dates given one by one (RDATE) without a rule: ical.js leaves out the first
      if (!e.component.hasProperty('rrule') && !changed.has(seconds(e.startDate))) add(e.startDate, e.endDate);
      for (let n = 0; n < STEPS && (t = i.next()); n++) {
        if (t.toJSDate() >= max) break;
        if (changed.has(seconds(t)) || (!e.component.hasProperty('rrule') && seconds(t) === seconds(e.startDate)))
          continue;
        const end = t.clone();
        end.addDuration(length);
        add(t, end);
      }
    } catch {}
  return out;
}
