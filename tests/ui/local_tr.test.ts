// lang: tr
// Turkish defaults stay as before: 24-hour clock, Monday-first weeks, °C, Turkish holidays
const { equal } = RT;
equal(
  'tr defaults',
  [
    R.AUTO12,
    R.formatTime(new Date(2026, 10, 4, 18, 5)),
    R.AUTO_WEEK_START,
    R.weekdayNames()[0],
    R.fahrenheit(),
    R.holidayId(),
  ],
  [false, '18:05', 1, 'Pzt', false, 'tr.turkish#holiday@group.v.calendar.google.com'],
);
R.S.settings.timeFormat = 'h12';
equal('12 h in Turkish', R.formatTime(new Date(2026, 10, 4, 18, 5)), '6:05 ÖS');

// Bundle news times are UTC without a zone: they get a Z so "… ago" is right
await R.loadNews(true);
RT.truthy('Bundle time read as UTC', R.newsByCategory[R.newsCategory()]?.[0]?.t.endsWith('Z'));
