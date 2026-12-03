// lang: en
// 0.6 locale conventions in en-US: 12-hour clock, Sunday-first weeks, °F/mph, holiday calendar by region; each one can be changed
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch,
  requests: any = [];
(window as any).fetch = async (p: any, a: any) => {
  if (typeof p === 'string' && (p.startsWith('/api/weather') || p.startsWith('/api/calendar')))
    requests.push(p + ' ' + (a?.body || ''));
  if (p === '/api/weather?unit=f') {
    const r = await (await f0('/api/weather')).json();
    r.data = JSON.parse(JSON.stringify(r.data));
    r.data.unit = 'f';
    r.data.current.temperature_2m = 63;
    r.data.current.wind_speed_10m = 6;
    r.data.current.precipitation = 0.01;
    return { json: async () => r };
  }
  if (p === '/api/state' && a?.method === 'POST') return { json: async () => ({ status: 'ok' }) };
  return f0(p, a);
};
const d = new Date(2026, 10, 4, 18, 5);

// time format
equal(
  '12 h by default in en-US',
  [R.AUTO12, R.formatTime(d), R.formatTimeStr('07:30'), R.time24(d)],
  [true, '6:05 PM', '7:30 AM', '18:05'],
);
R.S.settings.timeFormat = 'h24';
equal('24 h when chosen', [R.formatTime(d), R.formatTimeStr('07:30')], ['18:05', '07:30']);
R.S.settings.timeFormat = 'h12';
equal('12 h when chosen', R.formatTime(new Date(2026, 0, 1, 0, 7)), '12:07 AM');
equal('second clock follows the format', R.timeInZone('UTC', new Date(Date.UTC(2026, 0, 1, 15, 4))), '03:04 PM');
R.S.settings.timeFormat = 'h24';
equal('second clock in 24 h', R.timeInZone('UTC', new Date(Date.UTC(2026, 0, 1, 15, 4))), '15:04');
delete R.S.settings.timeFormat;
equal('datetime-local stays 24 h', R.localIso(d), '2026-11-04T18:05');
// the second clock is not shown twice when it is the computer's own zone
const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
if (R.SECOND_CLOCKS[localTz] !== undefined) {
  R.S.settings.secondClock = localTz;
  R.set({ topbarLast: '' });
  R.drawTopbar();
  truthy(
    'own zone not repeated',
    q('#clockTime2').hidden || !q('#clockTime2').textContent.startsWith(R.SECOND_CLOCKS[localTz] + ' '),
  );
}

// first day of the week: 1 Nov 2026 is a Sunday
const first = () => [...q('#grid').children].slice(0, 7).map((x) => x.textContent);
const blanks = () => q('#grid').querySelectorAll(':scope>span').length;
R.set({ viewDate: new Date(2026, 10, 1) });
R.set({ calendarView: 'month' });
R.drawGrid();
equal('Sunday first in en-US', [R.AUTO_WEEK_START, first()[0], first()[6], blanks()], [0, 'Sun', 'Sat', 0]);
R.S.settings.weekStart = 'monday';
R.drawGrid();
equal('Monday first when chosen', [first()[0], blanks()], ['Mon', 6]);
R.set({ calendarView: 'week' });
R.set({ viewDate: new Date(2026, 10, 4) });
equal('week view starts on Monday', R.dayStr(R.viewRange().start), '2026-11-02');
R.S.settings.weekStart = 'sunday';
equal('week view starts on Sunday', R.dayStr(R.viewRange().start), '2026-11-01');
R.set({ calendarView: 'month' });
R.set({ viewDate: new Date() });
R.viewDate.setHours(0, 0, 0, 0);
delete R.S.settings.weekStart;

// units: °F, mph, inch in en-US; the request asks for them and the labels follow the data
requests.length = 0;
await R.loadWeather();
truthy(
  'weather asked in °F',
  requests.some((x: any) => x.startsWith('/api/weather?unit=f ')),
);
truthy('mph shown', q('#weather .now').textContent.includes('6 mph'));
truthy('inch shown', q('#weatherExtra')?.textContent.includes('0.01 in') ?? true);
R.S.settings.units = 'c';
requests.length = 0;
await R.loadWeather();
truthy(
  'metric when chosen',
  requests.some((x: any) => x.startsWith('/api/weather ')) && q('#weather .now').textContent.includes('km/h'),
);
delete R.S.settings.units;

// public holidays: by region, a chosen country, or off
equal('holidays by region', R.holidayId(), 'en.usa#holiday@group.v.calendar.google.com');
R.S.settings.holidays = 'turkish';
equal('chosen country', R.holidayId(), 'en.turkish#holiday@group.v.calendar.google.com');
R.S.settings.holidays = 'off';
equal('off', R.holidayId(), 'none');
requests.length = 0;
await R.fetchCalendar(new Date(2026, 10, 1), new Date(2026, 11, 1), true);
truthy(
  'calendar request carries the choice',
  requests.some((x: any) => x.includes('"holidays":"none"')),
);
R.S.settings.holidays = 'bilinmeyen';
equal('unknown value falls back', R.holidayId(), 'en.usa#holiday@group.v.calendar.google.com');
delete R.S.settings.holidays;

// the new settings exist in the card dialogs
R.cardSettings('saat');
await wait(100);
truthy('clock: time format setting', !!q('#ask [data-a="timeFormat"]'));
R.cardSettings('takvim');
await wait(100);
truthy(
  'calendar: week start and holidays',
  !!q('#ask [data-a="weekStart"]') && q('#ask select[data-a="holidays"]')?.options.length === 19,
);
R.cardSettings('hava');
await wait(100);
truthy('weather: units', !!q('#ask [data-a="units"]'));
