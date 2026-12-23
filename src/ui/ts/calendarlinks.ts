import ICAL from 'ical.js';
import { OFFLINE, api, offsetIso } from './core';
import { holidayId } from './cardoptions';
import type { CalData, CalEvent, Reply } from './types';
// Calendars shown from a link (and the public holidays without an account): files in the iCalendar format, read here with ical.js.

// one event of the file, ready to be placed in a period
interface FileEvent {
  e: ICAL.Event;
  repeats: boolean;
  changed: Set<number>; // occurrences with an entry of their own (moved or cancelled)
}
// the last file of each link: every month the user opens reads the same one
const files = new Map<string, { text: string; l: FileEvent[] }>();
const STEPS = 5000; // a rule never takes longer than this many repeats per period
const seconds = (t: ICAL.Time) => t.toUnixTime();

// the events of a file; several calendars in one file are a list of them
const eventsOf = (text: string): ICAL.Component[] => {
  const p = ICAL.parse(text) as unknown[];
  return ((Array.isArray(p[0]) ? p : [p]) as unknown[][]).flatMap((c) =>
    new ICAL.Component(c as ConstructorParameters<typeof ICAL.Component>[0]).getAllSubcomponents('vevent'),
  );
};
function parseIcs(text: string): FileEvent[] {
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
      const e = new ICAL.Event(c);
      if (!e.startDate) continue;
      if (!changed.has(e.uid)) changed.set(e.uid, new Set());
      if (e.recurrenceId) changed.get(e.uid)!.add(seconds(e.recurrenceId));
      if (String(c.getFirstPropertyValue('status')).toUpperCase() !== 'CANCELLED')
        l.push({ e, repeats: e.isRecurring() && !e.recurrenceId, changed: changed.get(e.uid)! });
    } catch {} // one damaged event does not hide the others
  return l;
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
      for (let n = 0; n < STEPS && (t = i.next()); n++) {
        if (t.toJSDate() >= max) break;
        if (changed.has(seconds(t))) continue;
        const end = t.clone();
        end.addDuration(length);
        add(t, end);
      }
    } catch {}
  return out;
}

// ===== All events of a period: Google's when it is connected, and the calendars from links and the public holidays
interface LinkFile {
  id: string;
  name: string;
  color: string;
  text?: string;
  failed?: boolean; // could not be fetched now: text is the last one known, if any
}
type LinkFiles = { connected: boolean; files: LinkFile[] };
const KEEP = 3e5; // the files are asked for again after 5 minutes, or on a refresh
let last: { t: number; holidays: string; r: LinkFiles } | null = null,
  pending: Promise<LinkFiles> | null = null;
// a link or an account changed: the next period asks again
export const dropLinkFiles = () => {
  last = pending = null;
};
function linkFiles(force?: boolean): Promise<LinkFiles> {
  const holidays = holidayId();
  if (pending) return pending; // the month and the coming events are loaded at the same time
  if (last && last.holidays === holidays && Date.now() - last.t < (force ? 5e3 : KEEP)) return Promise.resolve(last.r);
  const p: Promise<LinkFiles> = api('/api/calendar/links/files', { holidays, force: !!force }).then((a) => {
    const r: LinkFiles = a.status === 'ok' && a.data?.files ? a.data : { connected: false, files: [] };
    if (pending === p) {
      pending = null;
      last = { t: Date.now(), holidays, r };
    }
    return r;
  });
  return (pending = p);
}
export async function loadEvents(min: Date, max: Date, force?: boolean): Promise<Reply<CalData>> {
  const [r, first] = await Promise.all([
    api('/api/calendar', { min: min.toISOString(), max: max.toISOString(), holidays: holidayId() }),
    linkFiles(force),
  ]);
  const connected = r.status === 'ok';
  if (!connected && r.status !== 'no_credentials' && r.status !== 'not_connected') return r; // offline or an error: the last known events stay
  let l = first;
  if (l.connected !== connected && (!connected || l.files.length)) {
    // the server noticed only now that the connection has expired (or it was just made): Google's links and the holidays change
    dropLinkFiles();
    l = await linkFiles();
  }
  if (!connected && l.files.length && l.files.every((f) => f.failed && !f.text))
    return { status: OFFLINE } as Reply<CalData>;
  const d: CalData = connected ? r.data : { items: [], calendars: [] };
  return {
    status: 'ok',
    data: {
      ...d,
      connected,
      google_status: r.status,
      items: [...(d.items || []), ...l.files.flatMap((f) => (f.text ? readIcs(f.text, f, min, max) : []))],
      calendars: [
        ...(d.calendars || []),
        ...l.files.map((f) => ({ id: f.id, name: f.name, color: f.color, writable: false, link: !f.id.includes('#') })),
      ],
      link_errors: l.files.filter((f) => f.failed).map((f) => f.name),
    },
  };
}
