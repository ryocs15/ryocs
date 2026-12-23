// My day: the arithmetic (free time, the first place that fits, what is left over) and what a load keeps of a plan
const { equal } = RT;
const D = '2026-12-23';
const at = (hm: string, d = D) => new Date(d + 'T' + hm);
const clock = (hm: string, d = D) => R.set({ planNow: () => at(hm, d) });
const event = (from: string, to: string, more = {}) => ({
  id: from,
  summary: 'e',
  _t: 'p',
  start: { dateTime: from },
  end: { dateTime: to },
  ...more,
});
const task = (text: string, start?: string, minutes = 60, more = {}) => ({
  text,
  done: false,
  ...(start ? { plan: { start, minutes } } : {}),
  ...more,
});
const hm = (l: any[]) => l.map((s) => R.time24(new Date(s.from)) + '-' + R.time24(new Date(s.to)));
const place = (ms: number | null) => (ms === null ? null : R.localIso(new Date(ms)));

R.S.todos = [];
R.S.settings.hiddenCalendars = ['hidden'];
clock('07:00');
R.set({ upcoming: [] });
equal('no events: the whole day', hm(R.freeSlots(D)), ['08:00-22:00']);
R.set({
  upcoming: [
    event(D + 'T09:00', D + 'T10:00'),
    event(D + 'T09:30', D + 'T11:00'),
    event(D + 'T11:10', D + 'T12:00'),
    event(D + 'T15:00', D + 'T15:00'),
  ],
});
equal('overlapping events; a 10-minute gap is not shown', hm(R.freeSlots(D)), [
  '08:00-09:00',
  '12:00-15:00',
  '15:00-22:00',
]);
R.set({ upcoming: [event('2026-12-22T23:00', D + 'T09:00'), event(D + 'T21:00', '2026-12-24T01:00')] });
equal('events over midnight', hm(R.freeSlots(D)), ['09:00-21:00']);
R.set({
  upcoming: [
    { id: 'a', _t: 'p', start: { date: D }, end: { date: '2026-12-24' } },
    event(D + 'T09:00', D + 'T10:00', { _t: 'hidden' }),
    { id: 'n', _t: 'p', start: { dateTime: D + 'T06:00' } },
  ],
});
equal('all-day events, hidden calendars and an event without an end', hm(R.freeSlots(D)), ['08:00-22:00']);
R.set({ upcoming: [] });
clock('10:41');
equal('now: the next full 5 minutes', hm(R.freeSlots(D)), ['10:45-22:00']);
clock('10:40');
equal('now is a full 5 minutes', hm(R.freeSlots(D)), ['10:40-22:00']);
equal('tomorrow starts in the morning', hm(R.freeSlots('2026-12-24')), ['08:00-22:00']);
clock('21:50');
equal('10 minutes before the end: no gap', R.freeSlots(D), []);
equal('no place', R.firstFit(D, 30), null);
clock('07:00');
R.S.settings.planStart = 0;
R.S.settings.planEnd = 24;
equal('the whole day', hm(R.freeSlots('2026-12-24')), ['00:00-00:00']);
for (const [a, b] of [
  [20, 9],
  [9, 9],
  [7.5, 20],
  [8, 25],
]) {
  R.S.settings.planStart = a;
  R.S.settings.planEnd = b;
  equal(`day from ${a} to ${b}: the defaults`, hm(R.freeSlots(D)), ['08:00-22:00']);
}
delete R.S.settings.planStart;
delete R.S.settings.planEnd;

// planned tasks take their time too
const a = task('a', D + 'T09:00'),
  b = task('b', D + 'T11:00', 30, { done: true });
R.S.todos = [a, b, task('none')];
equal('planned tasks; a done one gives its time back', hm(R.freeSlots(D)), ['08:00-09:00', '10:00-22:00']);
b.done = false;
equal('a skipped task frees its place', hm(R.freeSlots(D, [a])), ['08:00-11:00', '11:30-22:00']);
equal('60 minutes fit first', place(R.firstFit(D, 60)), D + 'T08:00');
equal('90 minutes pass the small gaps', place(R.firstFit(D, 90)), D + 'T11:30');
equal('too long for the day', R.firstFit(D, 700), null);

// left over: open tasks whose time has passed
const L1 = [
  task('ended', D + 'T09:00'),
  task('running', D + 'T10:00', 90),
  task('yesterday', '2026-12-22T21:00'),
  task('done', D + 'T09:00', 30, { done: true }),
  { text: 'repeating, done', done: false, plan: { start: D + 'T09:00', minutes: 30, done: true } },
  task('later', D + 'T18:00'),
  task('none'),
];
R.S.todos = L1;
clock('11:00');
equal(
  'left over',
  R.leftOver().map((t: any) => t.text),
  ['ended', 'yesterday'],
);
clock('10:00');
equal(
  'left over the minute it ends',
  R.leftOver().map((t: any) => t.text),
  ['ended', 'yesterday'],
);

// a load keeps a good plan and drops a damaged one, never the task
const good = { start: D + 'T10:00', minutes: 60, done: true };
const n = R.normal({
  todos: [
    { text: 'good', plan: good },
    ...[
      { start: 'x', minutes: 60 },
      { start: D, minutes: 60 },
      { start: '2026-13-45T10:00', minutes: 60 },
      { start: D + 'T10:00', minutes: 4 },
      { start: D + 'T10:00', minutes: 721 },
      { start: D + 'T10:00', minutes: 7.5 },
      { start: D + 'T10:00' },
      5,
      null,
      [],
    ].map((plan) => ({ text: 'bad', plan })),
    { text: 'odd done', plan: { ...good, done: 'yes' } },
  ],
});
equal('good plan kept', n.todos[0].plan, good);
equal(
  'damaged plans dropped, tasks kept',
  n.todos.slice(1, 11).map((t: any) => Object.keys(t)),
  Array(10).fill(['text']),
);
equal('done is only ever true', n.todos[11].plan, { start: D + 'T10:00', minutes: 60 });
equal(
  'hours that are no numbers go',
  R.normal({ settings: { planStart: 'x', planEnd: 20 } }).settings.planStart,
  undefined,
);
