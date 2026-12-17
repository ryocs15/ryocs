// lang: tr
// Audit of 1.2.6: PIN, snooze of a repeating task, typed numbers, undo, cities while offline, memory over a reload
const { equal, truthy, q, wait } = RT;
for (const x of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) x.close();
const f0 = window.fetch,
  posts: any[] = [];
let state: any = null,
  config: any = {};
let offline = false,
  saveFails = false;
(window as any).fetch = async (p: any, o: any) => {
  const reply = (v: any) => ({ json: async () => v });
  if (o?.method === 'POST') posts.push([p, JSON.parse(o.body || 'null')]);
  if (p === '/api/state')
    return reply(o?.method === 'POST' ? { status: saveFails ? 'disk full' : 'ok' } : { status: 'ok', data: state });
  if (p === '/api/config') return reply({ status: 'ok', data: config });
  if (p === '/api/notify') return reply({ status: 'ok' });
  if (offline && /weather|places/.test(p)) throw new TypeError('offline');
  return f0(p, o);
};

// numbers as people type them: the card itself shows "6.250,00" in Turkish
const n = (t: string) => R.readNumber(t);
equal(
  'typed numbers, Turkish',
  ['6.250', '6.250,00', '6 250,5', '43,5', '43.5', '0.250', '1.250.000', '6250', ',5', '5,', '1.234,5'].map(n),
  [6250, 6250, 6250.5, 43.5, 43.5, 0.25, 1250000, 6250, 0.5, 5, 1234.5],
);
equal('the other sign for thousands works too', n('6,250.00'), 6250);
equal(
  'not a number',
  ['1,5.5,5', 'abc', '1.2.3'].map((t) => isNaN(n(t))),
  [true, true, true],
);
// an alert opened again shows its price so that saving it unchanged keeps it
R.set({ rates: { t: Date.now(), tarih: '', k: { USD: { s: 1.5, a: 1.5, e: 1.5 } }, w: [], ons: null, ag: null } });
R.drawRates();
R.S.settings.rateAlarms = { USD: { when: '>', v: 1.625, base: 'TRY' } };
let shown: any;
const ask0 = R.askForm;
R.set({ askForm: async (_: any, fields: any) => ((shown = fields[0].v), [String(shown)]) });
await R.editRateAlarm('USD');
equal('alert saved unchanged', [shown, R.S.settings.rateAlarms.USD.v], ['1,625', 1.625]);
R.set({ askForm: ask0 });

// snooze moves only this reminder of a repeating task
const now = new Date(),
  before = new Date(now);
before.setDate(now.getDate() - 1);
before.setHours(9, 0, 0, 0);
const regular = R.dayStr(before) + 'T09:00',
  daily: any = { text: 'ilaç', done: false, repeat: 'day', due: regular };
R.S.todos = [daily];
R.set({ taskTab: 'task' });
R.drawTasks();
R.snooze(daily, 'hour');
R.snooze(daily, 'hour');
truthy('snoozed an hour from now', Math.abs(+new Date(daily.due) - Date.now() - 36e5) < 6e4);
const snoozed = daily.due;
R.toggleTask(0);
equal('next time: the regular one', daily.due, R.nextTime(regular, 'day'));
equal('the next snooze starts fresh', daily.snoozedFrom, undefined);
q('#toast button').click();
equal('undo: snoozed again', [daily.due, daily.snoozedFrom], [snoozed, regular]);
const monday: any = { text: 'rapor', done: false, repeat: 'week', due: '2026-01-05T09:00' };
R.S.todos = [monday];
R.drawTasks();
R.snooze(monday, 'tomorrow');
R.toggleTask(0);
equal('a weekly Monday task stays on Monday', new Date(monday.due).getDay(), 1);
const once: any = { text: 'tek', done: false, due: '2026-01-05T09:00' };
R.snooze(once, 'hour');
equal('not repeating: nothing extra stored', 'snoozedFrom' in once, false);
// a new date from the edit dialog is the new regular time
R.S.todos = [daily];
R.set({ askForm: async () => ['ilaç', '2026-01-05T11:00', '0', 'day', ''] });
await R.editTask(0);
equal('edited: the old regular time is dropped', [daily.due, daily.snoozedFrom], ['2026-01-05T11:00', undefined]);
R.set({ askForm: ask0 });

// only the repeat edited while it is snoozed: the regular time of day stays
const pill: any = { text: 'ilaç', done: false, repeat: 'day', due: regular };
R.S.todos = [pill];
R.snooze(pill, 'hour');
R.set({ askForm: async () => ['ilaç', pill.due, '0', 'workday', ''] });
await R.editTask(0);
R.toggleTask(0);
equal('repeat changed while snoozed', pill.due, R.nextTime(regular, 'workday'));
R.set({ askForm: ask0 });

// undo of "sort" and "clear completed" keeps a task added in between
const menu = async (start: string) => {
  q('#taskMenu').click();
  await wait(30);
  [...q('#menu').querySelectorAll('button')].find((b: any) => b.textContent.startsWith(start)).click();
};
const added = (text: string) => {
  q('#newTask').value = text;
  q('#tform').requestSubmit();
};
R.S.todos = [
  { text: 'a', done: false },
  { text: 'b', done: false, priority: 2 },
];
R.drawTasks();
await menu('Önceliğe göre sırala');
added('yeni');
q('#toast button').click();
equal(
  'undo sort: the new task stays',
  R.S.todos.map((t: any) => t.text),
  ['a', 'b', 'yeni'],
);
R.S.todos = [
  { text: 'a', done: true },
  { text: 'b', done: false },
];
R.drawTasks();
await menu('Tamamlananları temizle');
added('yeni');
q('#toast button').click();
equal(
  'undo clear: the new task stays',
  R.S.todos.map((t: any) => t.text),
  ['a', 'b', 'yeni'],
);

// cities edited while offline: the ones already there stay
const places = [
  { name: 'Ankara', region: '', lat: 39.9, lon: 32.8 },
  { name: 'Yeşilova', region: 'Burdur', lat: 37.5, lon: 29.75 },
];
R.S.settings.cities = [...places, 'Sinop'];
offline = true;
await R.saveCities('Yeşilova (Burdur), Ankara, Sinop, Atina');
equal('offline: known cities kept, in the new order', R.S.settings.cities, [places[1], places[0], 'Sinop']);
offline = false;

// the minute checked for alarms and the announced events survive a page reload (sync does one by itself)
const t0 = new Date();
t0.setHours(12, 0, 0, 0);
R.set({ alarmsCheckedTo: 0 });
R.checkAlarms(t0);
equal('alarms: last minute kept', +sessionStorage[STORAGE.alarmsChecked], +t0);
equal('alarms: read back at load', R.storedAlarmMinute(), +t0);
R.set({
  upcoming: [
    { id: 'x1', summary: 'Toplantı', _t: 'p', start: { dateTime: new Date(Date.now() + 48e4).toISOString() } },
  ],
});
R.remind();
truthy(
  'events: announced ones kept',
  [...R.storedNotices()].some((k: any) => k.startsWith('x1')),
);

// PIN: hidden by the shortcut locks like the close button does
const salt = 'ab',
  pin = { salt, hash: await R.pinHash('1234', salt) };
R.S.settings.pin = pin;
R.hiddenChanged(true);
equal('hidden by the shortcut: locked', [R.locked, q('#lock').open], [true, true]);
q('#lock').close();
R.set({ locked: false });
R.hiddenChanged(false);

// a forgotten PIN: "pinReset": true in config.json removes it once
state = { ...R.toStored(R.S) };
const load = () => {
  document.body.insertAdjacentHTML('beforeend', '<div id="splash"></div>'); // the first load removed it; every load does
  return R.loadData();
};
truthy('the saved data has the PIN', state.ayar.pin);
config = { pin_reset: false };
await load();
equal('no reset asked: locked', R.locked, true);
q('#lock').close();
R.set({ locked: false });
config = { pin_reset: true };
saveFails = true;
posts.length = 0;
await load();
await wait(50);
equal(
  'reset, but the save failed: the line stays for the next start',
  [R.S.settings.pin, posts.some(([p]) => p === '/api/state'), posts.some(([p]) => p === '/api/config')],
  [undefined, true, false],
);
saveFails = false;
posts.length = 0;
await load();
equal('reset: not locked, PIN gone', [R.locked, R.S.settings.pin], [false, undefined]);
await wait(50);
const order = posts.map(([p]) => p).filter((p) => p === '/api/state' || p === '/api/config');
equal('reset: saved first, then the line is removed', order.slice(0, 2), ['/api/state', '/api/config']);
equal('the saved data has no PIN', posts.find(([p]) => p === '/api/state')[1].ayar.pin, undefined);
// a new PIN cancels a reset line that is still there, or the next start would remove the new PIN
posts.length = 0;
R.set({ askForm: async () => ['1234', '1234'] });
q('#setPin').click();
await wait(100);
equal(
  'new PIN: an old reset line goes',
  [!!R.S.settings.pin, posts.filter(([p]) => p === '/api/config').map(([, b]) => b)],
  [true, [{ pin_reset: false }]],
);
(window as any).fetch = f0;

// the PIN screen: the browser lets a repeated Esc close any other dialog, even when the page refuses
equal('PIN screen: Esc never closes it', q('#lock').getAttribute('closedby'), 'none');

// saved layouts: at most 10 of the user's own, none is dropped without a word; the automatic copy does not count
R.S.settings.layoutBackups = [...Array(9)].map((_, i) => ({ name: 'L' + i, t: 1, v: {} }));
const names = () => R.S.settings.layoutBackups.map((y: any) => y.name);
const saveAs = async (name: string) => {
  R.set({ askForm: async () => [name] });
  q('#setLayoutSave').click();
  await wait(50);
};
await saveAs('L9');
equal('10th layout saved', [names().length, names()[0]], [10, 'L9']);
await saveAs('L10');
equal(
  '11th: refused, nothing dropped',
  [names().length, names().includes('L10'), names().includes('L8')],
  [10, false, true],
);
truthy('11th: the user is told', /^10 /.test(q('#toast span').textContent));
await saveAs('L8');
equal('same name: replaced, still 10', [names().length, names()[0]], [10, 'L8']);
// loading reloads the page: the list is read before that, the save is held back
const f1 = window.fetch;
(window as any).fetch = (p: any, o: any) => (p === '/api/state' ? new Promise(() => {}) : f1(p, o));
R.drawPresets();
const last = names().at(-1);
q('#setLayoutPick').value = '9';
q('#setLayoutLoad').click();
equal('loading the oldest of 10 keeps it', [names().length, names().at(-1)], [11, last]);
