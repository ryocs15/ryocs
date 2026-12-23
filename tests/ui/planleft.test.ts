// My day: tasks whose planned time has passed, and moving them to later today or tomorrow
const { equal, truthy, q } = RT;
const D = '2026-12-23',
  D1 = '2026-12-24';
const clock = (hm: string, d = D) => R.set({ planNow: () => new Date(d + 'T' + hm) });
const task = (text: string, start: string, minutes = 30, more = {}) => ({
  text,
  done: false,
  plan: { start, minutes },
  ...more,
});
const left = (v: string) => q(`#plan [data-left=${v}]`);
const names = (sel: string) => [...document.querySelectorAll(sel)].map((e: any) => e.textContent);
const starts = () => R.S.todos.map((t: any) => t.plan.start);
const copy = (x: any) => JSON.parse(JSON.stringify(x));
const said = () => q('#toast span').textContent;
R.S.settings.timeFormat = 'h24';
clock('15:00');
R.set({
  upcoming: [{ id: 'e', summary: 'E', _t: 'p', start: { dateTime: D1 + 'T08:30' }, end: { dateTime: D1 + 'T10:00' } }],
});
R.S.todos = [
  task('Call', D + 'T10:00', 60),
  task('Bill', '2026-12-22T10:00'),
  task('Done', D + 'T09:00', 30, { done: true }),
  task('Later', D + 'T18:00'),
];
R.setCardOpen('plan', true);
R.drawTasks();
equal('left over', names('#plan .planLeft [data-plan] b'), ['Call', 'Bill']);
equal(
  'counted',
  [q('#plan .planLeft h3').textContent, q('#planSum').textContent],
  ['Left over (2)', '1/3 done · 2 left over'],
);
equal('not in the day above', names('#plan > [data-plan] b'), ['Done', 'Later']);
R.set({ planTab: 'tomorrow' });
R.drawPlan();
equal('not on tomorrow', q('#plan .planLeft'), null);
R.set({ planTab: 'today' });
R.drawPlan();

// tomorrow: in order, around the event, with their lengths
let before = copy(R.S.todos);
left('tomorrow').click();
equal(
  'moved',
  [R.S.todos[0].plan, R.S.todos[1].plan],
  [
    { start: D1 + 'T10:00', minutes: 60 },
    { start: D1 + 'T08:00', minutes: 30 },
  ],
);
equal('the others stay', [starts()[2], starts()[3]], [D + 'T09:00', D + 'T18:00']);
equal('nothing left over', q('#plan .planLeft'), null);
q('#toast button').click();
equal('undo', copy(R.S.todos), before);

// later today
left('today').click();
equal('later today', starts().slice(0, 2), [D + 'T15:00', D + 'T16:00']);
q('#toast button').click();

// room for one only
R.S.settings.planEnd = 16;
R.S.todos[1].plan.minutes = 60;
before = copy(R.S.todos);
R.drawTasks();
left('today').click();
equal('one fits', starts().slice(0, 2), [D + 'T15:00', '2026-12-22T10:00']);
truthy('the rest is said', said().includes('1 did not fit'));
equal('the rest stays left over', names('#plan .planLeft [data-plan] b'), ['Bill']);
q('#toast button').click();
equal('undo, partly moved', copy(R.S.todos), before);

// no room today
clock('15:50');
R.drawPlan();
equal('later today is off without room', [left('today').disabled, left('tomorrow').disabled], [true, false]);
delete R.S.settings.planEnd;

// midnight with the window open
R.S.todos = [task('Open', D + 'T21:00'), task('Ready', D + 'T20:00', 30, { done: true })];
clock('22:30');
R.drawTasks();
clock('09:00', D1);
R.tick();
R.drawPlan();
equal('the new day', [names('#plan .planLeft [data-plan] b'), names('#plan > .planEvent b')], [['Open'], ['E']]);
equal('nothing moved by itself', starts(), [D + 'T21:00', D + 'T20:00']);
q('#plan .planLeft .dot').click();
equal('ticked: gone', q('#plan .planLeft'), null);
