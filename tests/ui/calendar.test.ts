// lang: tr
// Calendar: reminder lead time, join meeting / open in Maps in the details, arrow keys in the month grid
const { equal, q, wait } = RT;
const opened: any = [],
  notices: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/open') {
    opened.push(JSON.parse(a.body).url);
    return { json: async () => ({ status: 'ok' }) };
  }
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.settings.doNotDisturb = false;
R.S.settings.eventNotices = true;
await wait(300);
// reminder lead time: an event in 20 minutes waits with 10, is announced with 30
const e20 = {
  id: 'r1',
  summary: 'Ders',
  start: { dateTime: new Date(Date.now() + 20 * 6e4).toISOString() },
  _t: 'primary',
};
R.set({ upcoming: [e20] });
R.S.settings.eventNoticeMinutes = 10;
R.remind();
equal('10 min: not yet', notices.filter((b: any) => b.title === 'Yaklaşan etkinlik').length, 0);
R.S.settings.eventNoticeMinutes = 30;
R.remind();
equal(
  '30 min: announced',
  notices.filter((b: any) => b.title === 'Yaklaşan etkinlik').map((b: any) => b.text.split(' · ')[0]),
  ['Ders'],
);
R.S.settings.eventNoticeMinutes = 99;
equal('a bad value: 10', R.eventMinutes(), 10);
// details: meeting link and place
R.set({
  events: [
    {
      id: 'm',
      summary: 'Toplantı',
      start: { dateTime: new Date().toISOString() },
      location: 'Kızılay, Ankara',
      hangoutLink: 'https://meet.google.com/abc-defg-hij',
      _t: 'primary',
    },
    {
      id: 'x',
      summary: 'Kötü bağlantı',
      start: { date: R.dayStr(new Date()) },
      conferenceData: { entryPoints: [{ entryPointType: 'video', uri: 'javascript:alert(1)' }] },
      _t: 'primary',
    },
  ],
});
R.eventDetails(0);
await wait(50);
q('#eMeet').click();
q('#eMap').click();
equal('meeting and map opened', opened, [
  'https://meet.google.com/abc-defg-hij',
  'https://www.google.com/maps/search/?api=1&query=K%C4%B1z%C4%B1lay%2C%20Ankara',
]);
R.eventDetails(1);
await wait(50);
equal('not https: no join button, no map without a place', [!!q('#eMeet'), !!q('#eMap')], [false, false]);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// arrow keys: next day, a week down, past the end of the month the next month opens
R.set({ calendarView: 'month' });
R.goMonth(0);
await wait(300);
const today = new Date(),
  last = new Date(today.getFullYear(), today.getMonth() + 1, 0),
  t = R.dayStr(last);
q(`#grid [data-t="${t}"]`).focus();
q(`#grid [data-t="${t}"]`).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
await wait(400);
const nextFirst = R.dayStr(new Date(today.getFullYear(), today.getMonth() + 1, 1));
equal('past the month end: next month, first day focused', (document.activeElement as any)?.dataset.t, nextFirst);
(document.activeElement as any).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
await wait(100);
equal(
  'down: a week later',
  (document.activeElement as any)?.dataset.t,
  R.dayStr(new Date(today.getFullYear(), today.getMonth() + 1, 8)),
);
// the calendar of an event: its name and colour in the lists, a read-only one offers no editing, an old permission asks for an update
{
  const { start: first, end: last } = R.viewRange();
  const day = R.dayStr(new Date()),
    drawn = {
      status: 'ok',
      data: {
        items: [{ id: 'ro1', _t: 'ro', summary: 'Ders', start: { date: day }, end: { date: day } }],
        calendars: [{ id: 'ro', name: 'Okul', color: '#123456', writable: false }],
        missing_permission: true,
        errors: [],
      },
    };
  R.S.settings.hiddenCalendars = [];
  R.drawCalendar(drawn, first, last);
  RT.truthy('old permission: update offered', !!q('#dayEvents .notice'));
  R.eventDetails(0);
  RT.truthy('event: calendar name, no editing', q('#ask').textContent.includes('Okul') && !q('#ask #eEdit'));
  R.closeDialog(q('#ask'));
  R.drawCalendarSettings();
  RT.truthy(
    'settings: name and colour',
    q('#setCalendars').textContent.includes('Okul') && q('#setCalendars').innerHTML.includes('#123456'),
  );
  delete R.S.settings.hiddenCalendars;
}
