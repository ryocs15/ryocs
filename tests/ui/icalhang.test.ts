// Repeats that can never match again must not hang the page: the event shows once
const { equal } = RT;
const read = (rule: string, start: string) =>
  R.readIcs(
    `BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:u\r\nDTSTART:${start}\r\nDURATION:PT1H\r\nRRULE:${rule}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`,
    { id: 'L' },
    new Date('2026-12-01T00:00'),
    new Date('2027-01-01T00:00'),
  ).length;
for (const rule of [
  'FREQ=DAILY;INTERVAL=7;BYDAY=MO',
  'FREQ=DAILY;BYMONTH=2;BYMONTHDAY=30',
  'FREQ=WEEKLY;BYMONTH=2;BYMONTHDAY=30',
  'FREQ=WEEKLY;INTERVAL=2;BYDAY=WE;BYMONTH=2;BYMONTHDAY=31',
  'FREQ=HOURLY;BYMONTH=2;BYMONTHDAY=30',
  'FREQ=MONTHLY;BYMONTH=2;BYMONTHDAY=30',
]) {
  equal(rule + ', long ago', read(rule, '20200101T090000'), 0);
  equal(rule + ', now', read(rule, '20261202T090000'), 1);
}
