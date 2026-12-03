// lang: tr
// Tasks: a date in the quick-add text, snooze, "complete all" counted for the chart
const { equal, truthy, q, wait } = RT;
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// Thursday 2026-11-19, 10:30
const at = new Date(2026, 10, 19, 10, 30);
const c = (m: any) => {
  const r = R.parseTask(m, at);
  return [r.t, r.due || null];
};
equal('tomorrow with a time', c('Dişçi yarın 15:00'), ['Dişçi', '2026-11-20T15:00']);
equal('weekday alone: 09:00', c('Rapor cuma'), ['Rapor', '2026-11-20T09:00']);
equal('time alone, later today', c('Annemi ara saat 18.30'), ['Annemi ara', '2026-11-19T18:30']);
equal('a price with a dot: not a time', c('Fatura öde 12.50'), ['Fatura öde 12.50', null]);
equal(
  'Turkish verbs are not days',
  [c('Arabayı sat'), c('Raporu sun'), c('Kuşu sal')],
  [
    ['Arabayı sat', null],
    ['Raporu sun', null],
    ['Kuşu sal', null],
  ],
);
equal('unambiguous short forms still work', c('Spor pzt 07:00'), ['Spor', '2026-11-23T07:00']);
equal('time alone, passed: tomorrow', c('Koşu saat 07:00'), ['Koşu', '2026-11-20T07:00']);
equal('same weekday, time passed: next week', c('Toplantı perşembe 09:00'), ['Toplantı', '2026-11-26T09:00']);
equal('English', c('Gym tomorrow 7:15'), ['Gym', '2026-11-20T07:15']);
equal('nothing found: unchanged', c('Pazartesi raporu'), ['Pazartesi raporu', null]);
equal('only a date word: kept as text', c('yarın'), ['yarın', null]);
equal('pazar is not pazartesi', c('Pazar kahvaltısı pazartesi'), ['Pazar kahvaltısı', '2026-11-23T09:00']);
// quick add through the form
const n0 = R.S.todos.length;
q('#newTask').value = 'Fatura öde yarın 12:00';
q('#tform').requestSubmit();
await wait(30);
const t = R.S.todos.at(-1);
equal('added with a reminder', [R.S.todos.length - n0, t.text, !!t.due], [1, 'Fatura öde', true]);
// snooze
t.due = '2026-01-01T08:00';
t.reminded = true;
R.snooze(t, 'tomorrow');
const y = new Date();
y.setDate(y.getDate() + 1);
equal('snoozed to tomorrow, same time, reminds again', [t.due, t.reminded], [R.dayStr(y) + 'T08:00', undefined]);
const once = Date.now();
R.snooze(t, 'hour');
truthy('an hour later', Math.abs(+new Date(t.due) - once - 36e5) < 6e4);
// complete all: counted for the 7-day chart
R.S.todos = [
  { text: 'a', done: false },
  { text: 'b', done: true },
  { text: 'c', done: false },
  { text: 'd', done: false, repeat: 'day', due: '2030-01-01T09:00' },
];
const g = R.dayStr(new Date()),
  b0 = R.S.doneDays[g] || 0;
R.set({ taskTab: 'task' });
R.drawTasks();
q('#taskMenu').click();
await wait(30);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Tümünü tamamla').click();
equal(
  'complete all: 2 more in the chart, repeating one untouched',
  [(R.S.doneDays[g] || 0) - b0, R.S.todos.map((t: any) => t.done)],
  [2, [true, true, true, false]],
);
