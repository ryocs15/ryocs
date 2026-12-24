// Reading calendar files: single, all-day and repeating events, exceptions, time zones, damaged files, speed
const { equal, truthy } = RT;
const cal = (...events: string[]) => ['BEGIN:VCALENDAR', 'VERSION:2.0', ...events, 'END:VCALENDAR', ''].join('\r\n');
const ev = (...l: string[]) => ['BEGIN:VEVENT', 'UID:u1', 'SUMMARY:E', ...l, 'END:VEVENT'].join('\r\n');
const read = (text: string, from = '2026-12-01', to = '2027-01-01') =>
  R.readIcs(text, { id: 'L' }, new Date(from + 'T00:00'), new Date(to + 'T00:00'));
const at = (e: any) => (e.start.date ? e.start.date : R.localIso(new Date(e.start.dateTime)));
const span = (e: any) => [at(e), e.end.date ? e.end.date : R.localIso(new Date(e.end.dateTime))];
const starts = (text: string, from?: string, to?: string) => read(text, from, to).map(at);
const utc = (e: any) => new Date(e.start.dateTime).toISOString();

// single events
equal('local time', span(read(cal(ev('DTSTART:20261210T090000', 'DTEND:20261210T101500')))[0]), [
  '2026-12-10T09:00',
  '2026-12-10T10:15',
]);
equal(
  'UTC time',
  utc(read(cal(ev('DTSTART:20261210T090000Z', 'DTEND:20261210T100000Z')))[0]),
  '2026-12-10T09:00:00.000Z',
);
equal('all day', span(read(cal(ev('DTSTART;VALUE=DATE:20261210', 'DTEND;VALUE=DATE:20261211')))[0]), [
  '2026-12-10',
  '2026-12-11',
]);
equal(
  'three days',
  span(read(cal(ev('DTSTART;VALUE=DATE:20261210', 'DTEND;VALUE=DATE:20261213')))[0])[1],
  '2026-12-13',
);
equal('all day without an end', span(read(cal(ev('DTSTART;VALUE=DATE:20261210')))[0])[1], '2026-12-11');
equal('duration', span(read(cal(ev('DTSTART:20261210T090000', 'DURATION:PT45M')))[0])[1], '2026-12-10T09:45');
equal('without an end', span(read(cal(ev('DTSTART:20261210T090000')))[0])[1], '2026-12-10T09:00');
const full = read(
  cal(
    ev(
      'DTSTART:20261210T090000',
      'DTEND:20261210T100000',
      'LOCATION:Room 1\\, first floor',
      'DESCRIPTION:Line one\\nLine two that is folded over the end of a long lin',
      ' e in the file',
      'X-GOOGLE-CONFERENCE:https://meet.google.com/abc-defg-hij',
    ),
  ),
)[0];
equal(
  'the fields',
  [full._t, full.summary, full.location, full.description, full.hangoutLink],
  [
    'L',
    'E',
    'Room 1, first floor',
    'Line one\nLine two that is folded over the end of a long line in the file',
    'https://meet.google.com/abc-defg-hij',
  ],
);

// repeats
const rule = (r: string, start = '20261201T090000', ...more: string[]) =>
  cal(ev('DTSTART:' + start, 'DURATION:PT1H', 'RRULE:' + r, ...more));
equal('daily, 3 times', starts(rule('FREQ=DAILY;COUNT=3')), [
  '2026-12-01T09:00',
  '2026-12-02T09:00',
  '2026-12-03T09:00',
]);
equal('daily count from before the period', starts(rule('FREQ=DAILY;COUNT=5', '20261129T090000')), [
  '2026-12-01T09:00',
  '2026-12-02T09:00',
  '2026-12-03T09:00',
]);
equal(
  'Monday and Wednesday until',
  starts(rule('FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20261214T235959', '20261102T090000')).map((x: string) => x.slice(8, 10)),
  ['02', '07', '09', '14'],
);
equal(
  'every second week from long ago',
  starts(rule('FREQ=WEEKLY;INTERVAL=2', '20200106T090000')).map((x: string) => x.slice(5, 10)),
  ['12-14', '12-28'],
);
equal('last Friday', starts(rule('FREQ=MONTHLY;BYDAY=-1FR', '20260130T090000')), ['2026-12-25T09:00']);
equal(
  'yearly, all day',
  starts(cal(ev('DTSTART;VALUE=DATE:19900506', 'RRULE:FREQ=YEARLY')), '2027-05-01', '2027-06-01'),
  ['2027-05-06'],
);
equal(
  'a left out day',
  starts(rule('FREQ=DAILY;COUNT=3', '20261201T090000', 'EXDATE:20261202T090000')).map((x: string) => x.slice(8, 10)),
  ['01', '03'],
);
const weekly = rule('FREQ=WEEKLY', '20260106T090000').replace('END:VCALENDAR\r\n', '');
const change = (...l: string[]) => weekly + ev(...l) + '\r\nEND:VCALENDAR\r\n';
equal(
  'a moved occurrence',
  read(change('RECURRENCE-ID:20261208T090000', 'DTSTART:20261209T150000', 'DTEND:20261209T160000'))
    .map(at)
    .sort(),
  ['2026-12-01T09:00', '2026-12-09T15:00', '2026-12-15T09:00', '2026-12-22T09:00', '2026-12-29T09:00'],
);
truthy(
  'one moved in from a later month',
  read(change('RECURRENCE-ID:20270105T090000', 'DTSTART:20261230T150000', 'DTEND:20261230T160000'))
    .map(at)
    .includes('2026-12-30T15:00'),
);
equal(
  'a cancelled occurrence',
  read(change('RECURRENCE-ID:20261208T090000', 'DTSTART:20261208T090000', 'STATUS:CANCELLED')).length,
  4,
);
equal('a cancelled event', read(cal(ev('DTSTART:20261210T090000', 'STATUS:CANCELLED'))), []);
const ids = read(weekly + 'END:VCALENDAR\r\n').map((e: any) => e.id);
equal('own ids', [new Set(ids).size, ids[0].startsWith('link-L-u1-')], [5, true]);

// time zones: 09:00 in Warsaw stays 09:00 when summer time starts on 28 March 2027
const warsaw = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Warsaw',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
].join('\r\n');
equal(
  'summer time',
  read(
    cal(warsaw, ev('DTSTART;TZID=Europe/Warsaw:20250106T090000', 'DURATION:PT1H', 'RRULE:FREQ=WEEKLY')),
    '2027-03-20',
    '2027-04-06',
  ).map(utc),
  ['2027-03-22T08:00:00.000Z', '2027-03-29T07:00:00.000Z', '2027-04-05T07:00:00.000Z'],
);
const newYork = (...l: string[]) => cal(ev('DTSTART;TZID=America/New_York:20261210T090000', 'DURATION:PT1H', ...l));
equal('a zone the file does not describe', utc(read(newYork())[0]), '2026-12-10T14:00:00.000Z');
equal(
  'also over the change to summer time, and with an exception',
  read(newYork('RRULE:FREQ=WEEKLY', 'EXDATE;TZID=America/New_York:20270318T090000'), '2027-03-05', '2027-03-28').map(
    utc,
  ),
  ['2027-03-11T14:00:00.000Z', '2027-03-25T13:00:00.000Z'],
);
equal('an unknown time zone: local', starts(cal(ev('DTSTART;TZID=Mars/Base:20261210T090000'))), ['2026-12-10T09:00']);

// the edges of the period
const edge = (a: string, b: string) => read(cal(ev('DTSTART:' + a, 'DTEND:' + b))).length;
equal('over the start', edge('20261130T230000', '20261201T010000'), 1);
equal('ends at the start', edge('20261130T230000', '20261201T000000'), 0);
equal('starts at the end', edge('20270101T000000', '20270101T010000'), 0);

// damaged
equal('no calendar', read('hello'), []);
equal('cut off', read(cal(ev('DTSTART:20261210T090000')).slice(0, 70)), []);
equal('no start, then a good one', read(cal(ev('LOCATION:x'), ev('DTSTART:20261210T090000'))).length, 1);
truthy(
  'a broken rule: the others stay',
  read(
    cal(
      warsaw,
      ev('DTSTART:20261210T090000', 'RRULE:FREQ=SOMETIMES'),
      ev('DTSTART;TZID=Europe/Warsaw:20261211T090000'),
    ),
  )
    .map(utc)
    .includes('2026-12-11T08:00:00.000Z'),
);

// (how long a big file takes: tests/icsspeed.test.ts)
equal('daily since 2005', read(rule('FREQ=DAILY', '20050101T090000')).length, 31);

// repeats: what ical.js leaves out
const days = (t: string) => starts(t).map((x: string) => x.slice(8, 10));
equal(
  'dates only: the first day too',
  days(cal(ev('DTSTART:20261202T090000', 'DURATION:PT1H', 'RDATE:20261205T090000,20261207T090000'))),
  ['02', '05', '07'],
);
equal('until a day: that day too', days(rule('FREQ=DAILY;UNTIL=20261203')), ['01', '02', '03']);
equal(
  'until a day, all day',
  starts(cal(ev('DTSTART;VALUE=DATE:20261201', 'RRULE:FREQ=DAILY;UNTIL=20261203'))).length,
  3,
);
equal(
  'a left out day that never was, then one that was',
  days(rule('FREQ=WEEKLY', '20261201T090000', 'EXDATE:20261203T090000', 'EXDATE:20261208T090000')),
  ['01', '15', '22', '29'],
);
equal(
  'repeats belong together',
  [...new Set(read(rule('FREQ=DAILY;COUNT=3')).map((e: any) => e.recurringEventId))],
  ['link-L-u1'],
);
equal('a single event does not', read(cal(ev('DTSTART:20261210T090000')))[0].recurringEventId, undefined);

// rules that still match
equal('daily on Mondays', days(rule('FREQ=DAILY;BYDAY=MO')), ['01', '07', '14', '21', '28']);
equal('daily with a time', days(rule('FREQ=DAILY;BYHOUR=9;BYMINUTE=0;COUNT=2')), ['01', '02']);
