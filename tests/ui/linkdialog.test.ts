// The "Show my calendar" window and the list of links in Settings
const { equal, truthy, q, wait } = RT;
let links: any[] = [],
  answer: any = { status: 'ok', data: { id: 'n1', name: 'Work, home' } },
  google = 'no_credentials';
const asked: any[] = [];
let hold: Promise<void> | null = null;
const f0 = window.fetch;
(window as any).fetch = async (p: string, o: any) => {
  const reply = (v: any) => ({ json: async () => v });
  if (p.startsWith('/api/calendar/links/') || p === '/api/open') {
    asked.push([p, JSON.parse(o.body)]);
    if (hold && p.endsWith('add')) await hold;
    if (p.endsWith('/add')) return reply(answer);
    if (p.endsWith('/files')) return reply({ status: 'ok', data: { connected: false, files: [] } });
    return reply({ status: 'ok' });
  }
  if (p === '/api/calendar') return reply({ status: 'no_credentials' });
  if (p === '/api/config')
    return reply({
      status: 'ok',
      data: { city: 'X', google, spotify: 'no_credentials', shortcuts: [], version: '1', calendar_links: links },
    });
  return f0(p as any, o);
};
document.querySelectorAll('dialog[open]').forEach((d: any) => d.close());
await R.reloadCalendar();
await wait(50);
const calls = (end: string) => asked.filter((x) => x[0].endsWith(end)).map((x) => x[1]);
const win = () => q('#ask[open] form.linkForm');
const submit = () => win().dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
const error = () => win().querySelector('.errorText').textContent;

q('#dayEvents [data-addlink]').click();
await wait(20);
truthy('the window opens from the calendar', !!win());
equal('three steps', win().querySelectorAll('.steps li').length, 3);
win().querySelector('[data-ac]').click();
await wait(20);
equal('opens the settings of Google Calendar', calls('/open'), [
  { url: 'https://calendar.google.com/calendar/u/0/r/settings' },
]);
truthy('says who can read the link', win().textContent.includes('Anyone who has this link can read the calendar'));

// a wrong address
const url = win().querySelector('[name=url]');
url.value = 'https://calendar.google.com/calendar/u/0/r?tab=mc';
submit();
await wait(20);
truthy("Google's web page is explained", error().includes('secret address in iCal format'));
equal('and not sent', calls('/add'), []);
answer = { status: 'There is no calendar at this address' };
url.value = 'https://example.com/x';
submit();
await wait(20);
equal("the server's reason, the window stays", [error(), !!win()], ['There is no calendar at this address', true]);

// a double click adds once
answer = { status: 'ok', data: { id: 'n1', name: 'Work, home' } };
let go!: () => void;
hold = new Promise((r) => (go = r));
asked.length = 0;
url.value = 'https://calendar.google.com/calendar/ical/me/private-1/basic.ics';
submit();
submit();
equal('Add is off meanwhile', win().querySelector('.primary').disabled, true);
go();
await wait(600);
equal('added once', calls('/add').length, 1);
equal('what is sent', Object.keys(calls('/add')[0]), ['url', 'name', 'color']);
equal('the window closes', win(), null);
truthy('said with its name', q('#toast').textContent.includes('Work, home'));
truthy('the calendar is loaded again', calls('/files').length > 0);

// Cancel while it loads: the link does not stay
hold = new Promise((r) => (go = r));
asked.length = 0;
R.addLinkWindow();
win().querySelector('[name=url]').value = 'https://example.com/late.ics';
submit();
q('#ask [data-close]').click();
await wait(400);
q('#toast').hidePopover();
go();
await wait(100);
equal('taken back', calls('/change'), [{ id: 'n1', remove: true }]);
equal('nothing is said', q('#toast').matches(':popover-open'), false);
hold = null;

// the list in Settings
links = [
  { id: 'n1', name: 'Work <b>x</b>', color: '#112233', google: true },
  { id: 'n2', name: 'Team', color: '#445566', google: false },
];
R.openSettings();
await wait(100);
const list = q('#setCalendarLinks');
equal('two rows', list.querySelectorAll('.setRow').length, 2);
equal('names are text', list.querySelector('b'), null);
equal('not connected: no note', list.textContent.includes('not needed'), false);
google = 'ok';
await R.drawSettings();
await wait(50);
equal(
  'connected: only the Google link has the note',
  [...list.querySelectorAll('.setRow')].map((r: any) => r.textContent.includes('not needed while Google is connected')),
  [true, false],
);
asked.length = 0;
R.set({ askForm: async () => ['Team 2', '#000000'] });
list.querySelector('[data-linkedit=n2]').click();
await wait(50);
equal('renamed', calls('/change'), [{ id: 'n2', name: 'Team 2', color: '#000000' }]);
asked.length = 0;
R.set({ askForm: async () => null });
list.querySelector('[data-linkremove=n2]').click();
await wait(50);
equal('remove asks first', calls('/change'), []);
R.set({ askForm: async () => [] });
list.querySelector('[data-linkremove=n2]').click();
await wait(50);
equal('removed', calls('/change'), [{ id: 'n2', remove: true }]);
truthy('a button for another link', !!q('#b_link'));
