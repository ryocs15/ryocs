import { OFFLINE, api } from './core';
import { holidayId } from './cardoptions';
import { readIcs } from './icsfile';
import type { CalData, CalEvent, Reply } from './types';
// Calendars shown from a link, and the public holidays without an account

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
// before: what was shown last for this period; the events of a link that cannot be fetched now are taken from it
export async function loadEvents(
  min: Date,
  max: Date,
  force?: boolean,
  before: CalEvent[] = [],
): Promise<Reply<CalData>> {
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
      items: [
        ...(d.items || []),
        ...l.files.flatMap((f) => (f.text ? readIcs(f.text, f, min, max) : before.filter((e) => e._t === f.id))),
      ],
      calendars: [
        ...(d.calendars || []),
        ...l.files.map((f) => ({ id: f.id, name: f.name, color: f.color, writable: false, link: !f.id.includes('#') })),
      ],
      link_errors: l.files.filter((f) => f.failed).map((f) => f.name),
    },
  };
}
