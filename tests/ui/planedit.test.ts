// My day: planning by drop, from a free time, from the task's menu and with the form
const { equal, truthy, q, wait } = RT;
const D = '2026-12-23',
  D1 = '2026-12-24';
const clock = (hm: string) => R.set({ planNow: () => new Date(D + 'T' + hm) });
const event = (from: string, to: string) => ({
  id: from,
  summary: 'Event',
  _t: 'p',
  start: { dateTime: from },
  end: { dateTime: to },
});
const task = (text: string, more = {}) => ({ text, done: false, ...more });
const gap = (hm: string, d = D) => q(`#plan [data-gap="${+new Date(d + 'T' + hm)}"]`);
const plan = (i: number) => R.S.todos[i].plan;
const fire = (el: any, type: string) =>
  el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() }));
const drag = (from: any, to: any) => {
  fire(from, 'dragstart');
  fire(to, 'dragover');
  fire(to, 'drop');
  fire(from, 'dragend');
};
const items = () => R.lastMenu().filter((o: any) => Array.isArray(o));
const item = (name: string, l: any[] = items()): any => l.find((o: any) => o[0].startsWith(name));
const said = () => (q('#toast').matches(':popover-open') ? q('#toast span').textContent : '');
R.S.settings.timeFormat = 'h24';
clock('07:00');
R.set({ upcoming: [event(D + 'T09:00', D + 'T10:00'), event(D + 'T10:20', D + 'T12:00')] });
R.S.todos = [
  task('Report', { due: D + 'T18:00', reminded: true, snoozedFrom: D + 'T17:00' }),
  task('Call'),
  task('Old', { done: true }),
];
R.setCardOpen('plan', true);
R.drawTasks();
const row = (i: number) => q(`#todos [data-r="${i}"]`);

// drop from the Tasks card
drag(row(0), gap('12:00'));
equal('dropped: 30 minutes at the start', plan(0), { start: D + 'T12:00', minutes: 30 });
equal(
  'the reminder is untouched',
  [R.S.todos[0].due, R.S.todos[0].reminded, R.S.todos[0].snoozedFrom],
  [D + 'T18:00', true, D + 'T17:00'],
);
drag(row(1), gap('10:00'));
equal('cut to a gap of 20 minutes', plan(1), { start: D + 'T10:00', minutes: 20 });
drag(q('#plan [data-plan="1"]'), gap('08:00'));
equal('moved, same length', plan(1), { start: D + 'T08:00', minutes: 20 });
drag(row(2), gap('12:30'));
equal('a done task is not planned', plan(2), undefined);
const order = () => R.S.todos.map((t: any) => t.text).join();
drag(q('#plan [data-plan="1"]'), row(0));
equal('a planned row dropped on the list changes nothing', [order(), plan(1).start], ['Report,Call,Old', D + 'T08:00']);
drag(row(0), row(1));
equal('the list still reorders', order(), 'Call,Report,Old');
R.set({ taskFilter: 'today' });
R.S.todos[0].due = R.dayStr(new Date()) + 'T23:00';
R.S.todos[1].due = R.dayStr(new Date()) + 'T23:30';
R.drawTasks();
equal('filtered: still draggable', row(0).getAttribute('draggable'), 'true');
drag(row(0), row(1));
equal('filtered: no reordering', order(), 'Call,Report,Old');
drag(row(0), gap('13:00') || q('#plan [data-gap]:last-of-type'));
truthy('filtered: can be planned', !!plan(0));
R.set({ taskFilter: 'all' });
R.drawTasks();

// a redraw during a drag waits for its end
const held = q('#plan [data-plan="0"]');
fire(held, 'dragstart');
R.S.todos[0].text = 'Renamed';
R.drawPlan();
equal('during a drag nothing is replaced', q('#plan [data-plan="0"]') === held, true);
fire(held, 'dragend');
truthy('after it the card is current', q('#plan [data-plan="0"]').textContent.includes('Renamed'));

// a click on a free time
R.S.todos = [
  task('low'),
  task('urgent', { priority: 2 }),
  task('due', { due: D + 'T20:00' }),
  task('late', { due: '2026-12-20T09:00' }),
  task('due later', { due: '2026-12-29T09:00' }),
  task('planned', { plan: { start: D + 'T12:00', minutes: 30 } }),
  task('done', { done: true }),
  ...[...Array(12)].map((_, k) => task('n' + k)),
];
R.drawTasks();
gap('08:00').click();
const names = items().map((o: any) => o[0]);
equal('due and late first, then priority', names.slice(0, 4), ['late', 'due', 'urgent', 'low']);
equal('at most 12, then New task…', [names.length, names.at(-1)], [13, 'New task…']);
truthy('no planned or done task', !names.includes('planned') && !names.includes('done'));
item('urgent')[1]();
equal('picked', plan(1), { start: D + 'T08:00', minutes: 30 });
R.set({ askForm: async () => ['Fresh'] });
await R.lastMenu().at(-1)[1]();
equal('a new task: planned, no reminder', R.S.todos.at(-1), {
  text: 'Fresh',
  done: false,
  plan: { start: D + 'T08:30', minutes: 30 }, // 08:00 was taken a moment ago
});

// the task's menu
R.S.todos = [task('A'), task('B', { done: true })];
R.drawTasks();
R.taskMenu(10, 10, 0);
equal(
  'menu: Plan',
  item('Plan')[1].map((o: any) => o[0]),
  ['Today', 'Tomorrow', 'Choose a time…'],
);
item('Today', item('Plan')[1])[1]();
equal('today: first free time', plan(0), { start: D + 'T08:00', minutes: 30 });
R.taskMenu(10, 10, 0);
item('Tomorrow', item('Plan')[1])[1]();
equal('tomorrow', plan(0), { start: D1 + 'T08:00', minutes: 30 });
R.taskMenu(10, 10, 0);
item('Take off', item('Plan')[1])[1]();
equal('off the plan', [plan(0), said()], [undefined, 'Taken off the plan']);
q('#toast button').click();
equal('undo', plan(0), { start: D1 + 'T08:00', minutes: 30 });
R.taskMenu(10, 10, 1);
equal('a done task has no Plan', item('Plan'), undefined);

// the form
let asked: any = null;
const answer = (...v: any[]) => R.set({ askForm: async (_: any, f: any) => ((asked = f), v) });
answer('today', '09:30', '45');
await R.askPlan(R.S.todos[0]);
equal('over an event is allowed', plan(0), { start: D + 'T09:30', minutes: 45 });
answer('tomorrow', '23:00', '9999');
await R.askPlan(R.S.todos[0]);
equal(
  'the form shows the plan',
  asked.map((f: any) => String(f.v)),
  ['today', '09:30', '45'],
);
equal('at most 12 hours', plan(0), { start: D1 + 'T23:00', minutes: 720 });
answer('today', '10:00', '1');
await R.askPlan(R.S.todos[0]);
equal('at least 5 minutes', plan(0).minutes, 5);
answer('today', '', '30');
await R.askPlan(R.S.todos[0]);
equal('no time: nothing changes', plan(0), { start: D + 'T10:00', minutes: 5 });
R.set({ askForm: async () => null });
await R.askPlan(R.S.todos[0]);
equal('cancelled', plan(0).start, D + 'T10:00');

// the menu of a planned row, also from the keyboard
q('#plan [data-plan="0"]').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
truthy('row menu', !!item('Length') && !!item('Choose a time…') && !!item('Take off') && !!item('Edit task…'));
equal(
  'lengths',
  item('Length')[1].map((o: any) => o[0]),
  ['15 min', '30 min', '45 min', '1 h', '1 h 30 min', '2 h'],
);
item('1 h', item('Length')[1])[1]();
equal('length changed', plan(0), { start: D + 'T10:00', minutes: 60 });
R.S.todos[0].plan.done = true;
R.planAt(R.S.todos[0], +new Date(D + 'T15:00'));
equal('planned again: open again', plan(0), { start: D + 'T15:00', minutes: 60 });
equal('a free time is a button', q('#plan [data-gap]').tagName, 'BUTTON');

// no room
clock('21:50');
R.S.todos = [task('Z')];
R.drawTasks();
q('#toast').hidePopover();
equal('no room today', [R.planFirst(R.S.todos[0], D), plan(0), said()], [false, undefined, 'No free time left']);
await wait(10);

// the keyboard stays on the same task when a row above it goes
clock('10:45');
R.set({ upcoming: [] });
R.S.todos = [
  task('A', { plan: { start: D + 'T11:00', minutes: 30 } }),
  task('B', { plan: { start: D + 'T11:30', minutes: 30 } }),
];
R.drawTasks();
document.querySelectorAll('dialog[open]').forEach((d: any) => d.close()); // the welcome window keeps the focus
const focusedName = () => document.activeElement!.getAttribute('aria-label') || '';
q('#plan [data-plan="0"] .planPlay').focus();
clock('10:46');
R.drawPlan();
equal('same button', focusedName(), 'Start focus: A');
q('#plan [data-plan="1"] .dot').focus();
R.S.todos.unshift(task('new'));
R.drawTasks();
truthy('same task after the list moved', focusedName().includes(': B'));
clock('11:35');
R.drawPlan();
truthy('same task in its new place', focusedName().includes(': B'));
R.S.todos.pop();
R.drawTasks();
equal('gone: nothing else gets the focus', document.activeElement!.closest('#plan'), null);

// Undo leaves a newer plan alone
clock('07:00');
R.S.todos = [task('U', { plan: { start: D + 'T09:00', minutes: 30 } })];
R.drawTasks();
R.unplan(R.S.todos[0]);
R.planAt(R.S.todos[0], +new Date(D + 'T14:00'));
q('#toast button').click();
equal('undo after a new plan', plan(0).start, D + 'T14:00');
R.S.todos[0].plan = { start: '2026-12-22T09:00', minutes: 30 };
R.moveLeftOver(D1);
R.planAt(R.S.todos[0], +new Date(D + 'T15:00'));
q('#toast button').click();
equal('undo of the move after a new plan', plan(0).start, D + 'T15:00');

// the form: over midnight, and for a task whose time has passed
R.set({
  askForm: async () => {
    R.set({ planNow: () => new Date(D1 + 'T00:01') });
    return ['tomorrow', '09:00', '30'];
  },
});
clock('23:59');
await R.askPlan(R.S.todos[0]);
equal('tomorrow is the day that was shown', plan(0).start, D1 + 'T09:00');
clock('15:00');
R.S.todos = [task('Late', { plan: { start: '2026-12-22T10:00', minutes: 30 } })];
R.drawTasks();
answer('today', '16:00', '30');
await R.askPlan(R.S.todos[0]);
equal('a passed time is not suggested', asked[1].v, '15:00');

// a cancelled drag leaves no highlight
R.S.todos = [task('D')];
R.drawTasks();
fire(row(0), 'dragstart');
fire(q('#plan [data-gap]'), 'dragover');
fire(row(0), 'dragend');
equal('no highlight left', document.querySelectorAll('.rowOver').length, 0);
