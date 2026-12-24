// Events without an account: public holidays, calendars from a link, and both beside a Google connection
const { equal, truthy, q, wait } = RT;
const pad = (n: number) => String(n).padStart(2, '0');
const now = new Date(),
  day = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n),
  stamp = (d: Date) => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
const ics = (name: string, start: string) =>
  `BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:${name}\r\nSUMMARY:${name}\r\nDTSTART${start}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;
const soon = new Date(+now + 20 * 6e4);
const HOLIDAY = R.holidayId();
const file = (id: string, name: string, text?: string, failed = false) => ({
  id,
  name,
  color: '#112233',
  text,
  failed,
});
const holidays = file(HOLIDAY, 'Holidays', ics('Big holiday', ';VALUE=DATE:' + stamp(day(0))));
const work = file('w1', 'Work', ics('Stand-up', `:${stamp(soon)}T${pad(soon.getHours())}${pad(soon.getMinutes())}00`));
const google = { items: [{ id: 'g', summary: 'From Google', _t: 'primary', start: { date: R.dayStr(day(0)) } }] };
let files: any = [holidays],
  connected = false,
  answer: any = { status: 'no_credentials' };
let asked: any[] = [];
const f0 = window.fetch;
(window as any).fetch = async (p: string, o: any) => {
  const reply = (v: any) => ({ json: async () => v });
  if (p === '/api/calendar') return (asked.push([p, JSON.parse(o.body)]), reply(answer));
  if (p === '/api/calendar/links/files')
    return (asked.push([p, JSON.parse(o.body)]), reply({ status: 'ok', data: { connected, files } }));
  if (p === '/api/connect/google') return (asked.push([p]), reply({ status: 'no_credentials' }));
  if (p === '/api/config') return reply({ status: 'ok', data: { google: 'no_credentials', calendar_links: [] } });
  return f0(p as any, o);
};
const closeAll = () => document.querySelectorAll('dialog[open]').forEach((d: any) => d.close());
const load = async () => {
  closeAll();
  asked = [];
  await R.reloadCalendar();
  await wait(50);
};
const has = (sel: string, t: string) => q(sel).textContent.includes(t);

// nothing connected
await load();
truthy('a holiday in the month', has('#grid', 'Big holiday') || !!q('#grid .hasEvent'));
truthy('and in the list', has('#dayEvents', 'Big holiday'));
equal(
  'both ways are offered',
  [...document.querySelectorAll('#dayEvents .calConnect button')].map((b: any) => b.textContent),
  ['Show my calendar', 'Connect fully'],
);
equal('no button for an important date', q('#specialAdd'), null);
equal('one request for the files', asked.filter((x) => x[0].endsWith('files')).length, 1);
R.toast('x');
q('#grid [data-t]').click();
truthy('a day: the full connection is offered', has('#toast', 'Connect Google Calendar first'));
q('#toast button').click();
await wait(50);
equal(
  'and started',
  asked.some((x) => x[0] === '/api/connect/google'),
  true,
);
closeAll();

// a link
files = [work, holidays];
await load();
truthy('a link event in the list', has('#dayEvents', 'Stand-up'));
equal('no offer any more', q('#dayEvents .calConnect'), null);
const e = R.upcoming.find((x: any) => x.summary === 'Stand-up');
truthy('in the coming events', !!e);
equal('in the colour of its link', R.eventColor(e), '#112233');
equal('a holiday keeps its own', R.eventColor(R.upcoming.find((x: any) => x.summary === 'Big holiday')), '#e6c35c');
R.S.settings.eventStyles = { byKind: { diger: { color: '#336699' } } };
equal('a colour the user set for the type wins', R.eventColor(e), '#336699');
delete R.S.settings.eventStyles;
R.drawTopbar();
truthy('in the top bar', has('#nextEvent', 'Stand-up'));
R.setCardOpen('plan', true);
R.drawPlan();
truthy('in My day', has('#plan', 'Stand-up'));
await R.openEvent(e);
const d = q('dialog[open]');
equal('details: no edit, no delete', [d.querySelector('#eEdit'), d.querySelector('[data-delete]')], [null, null]);
truthy('details: says where it is from', d.textContent.includes('From a link: change it in your calendar'));
closeAll();
R.drawCalendarSettings();
truthy('can be hidden in Settings', !!q('#setCalendars [data-tk=w1]'));
R.S.settings.hiddenCalendars = ['w1'];
await load();
equal('hidden', has('#dayEvents', 'Stand-up'), false);
delete R.S.settings.hiddenCalendars;

// going through the months asks for the files once
await load();
asked = [];
await R.goMonth(1);
await R.goMonth(-1);
await wait(100);
equal('no new request while going through the months', asked.filter((x) => x[0].endsWith('files')).length, 0);

// a link that fails: the last file is shown, the message has the name
files = [file('w1', 'Work', undefined, true), holidays];
R.set({ upcoming: [] });
await load();
truthy('the others stay', has('#dayEvents', 'Big holiday'));
truthy('the failing one is named', has('#dayEvents .notice', 'Work: could not be loaded'));

// after a restart the server has no last file: the events shown before stay, in the list and in the coming ones
files = [work, holidays];
await load();
files = [file('w1', 'Work', undefined, true), holidays];
R.dropLinkFiles();
await R.loadCalendar(true);
await R.fetchUpcoming(true);
await wait(50);
truthy('its last known events stay', has('#dayEvents', 'Stand-up'));
truthy(
  'in the coming events too',
  R.upcoming.some((x: any) => x.summary === 'Stand-up'),
);

// Google connected: its request is the same as ever, links stand beside it
connected = true;
answer = {
  status: 'ok',
  data: { ...google, calendars: [{ id: 'primary', name: 'Me', color: '#8fb996', writable: true }] },
};
files = [work];
await load();
const body = asked.find((x) => x[0] === '/api/calendar')[1];
equal('the request to Google', Object.keys(body), ['min', 'max', 'holidays']);
truthy('both are shown', has('#dayEvents', 'From Google') && has('#dayEvents', 'Stand-up'));
truthy('important dates can be added', !!q('#specialAdd'));
R.drawCalendarLinks([{ id: 'w1', name: 'Work', color: '#112233', google: true }], true);
equal('a Google link that is shown has no note', q('#setCalendarLinks').textContent.includes('not needed'), false);
R.drawCalendarLinks([{ id: 'w2', name: 'Mine', color: '#112233', google: true }], true);
truthy('one that Google shows already has it', q('#setCalendarLinks').textContent.includes('not needed'));

// the connection has expired: the server noticed it only during the request, so the files are asked for again
answer = { status: 'not_connected' };
const f1 = window.fetch;
(window as any).fetch = async (p: string, o: any) => {
  if (p === '/api/calendar/links/files' && !(globalThis as any).asked1) {
    (globalThis as any).asked1 = 1;
    asked.push([p]);
    return { json: async () => ({ status: 'ok', data: { connected: true, files: [work] } }) };
  }
  connected = false;
  files = [work, holidays];
  return f1(p as any, o);
};
await load();
truthy('expired: holidays and links', has('#dayEvents', 'Big holiday') && has('#dayEvents', 'Stand-up'));
truthy('expired: reconnect', !!q('#dayEvents [data-connect=google]'));
(window as any).fetch = f1;

// offline: what was shown stays
answer = { status: R.OFFLINE };
await R.loadCalendar(true);
await wait(50);
truthy('offline: the last known events stay', has('#dayEvents', 'Big holiday'));
answer = { status: 'no_credentials' };
files = [file(HOLIDAY, 'Holidays', undefined, true)];
await R.loadCalendar(true);
truthy('no account, offline: they stay too', has('#dayEvents', 'Big holiday'));
