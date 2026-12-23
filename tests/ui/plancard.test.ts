// The My day card: closed until opened, its place in the layout, the day's list, ticking, and what may stand in a name
const { equal, truthy, q, wait } = RT;
const D = '2026-12-23',
  D1 = '2026-12-24';
const clock = (hm: string, d = D) => R.set({ planNow: () => new Date(d + 'T' + hm) });
const event = (summary: string, from: string, to: string) => ({
  id: summary,
  summary,
  _t: 'p',
  start: { dateTime: from },
  end: { dateTime: to },
});
const card = q('main [data-card=plan]'),
  body = q('#plan');
const text = (e: any) => e.textContent.replace(/\s+/g, ' ').trim();
const rows = () => [...body.querySelectorAll('.planRow,.planNow')];
const kinds = () =>
  rows().map((e: any) =>
    e.matches('.planNow') ? 'now' : e.dataset.gap ? 'gap' : e.dataset.planev !== undefined ? 'event' : 'task',
  );
const draw = () => {
  R.drawTasks();
  R.drawPlan();
};

// closed at first, in the right column, and an old layout keeps its order
truthy('new installs: closed', R.normal({}).settings.closedCards.includes('plan'));
equal('closed: not drawn', [card.hidden, body.innerHTML], [true, '']);
R.S.settings.layout = { left: ['saat', 'takvim'], middle: ['gorevler'], right: ['odak', 'hava'] };
const right = R.getLayout().right;
equal('old layout: the card goes to the end', [right.slice(0, 2), right.includes('plan')], [['odak', 'hava'], true]);
delete R.S.settings.layout;
R.S.settings.timeFormat = 'h24';
R.S.todos = [];
R.set({ upcoming: [] });
clock('07:00');
R.setCardOpen('plan', true);
equal('opened', card.hidden, false);
equal(
  'nothing yet: a hint and one free time',
  [text(body), kinds()],
  ['08:00 Free · 14 h Drag a task here, or click a free time.', ['gap']],
);
R.S.settings.planStart = 10;
R.AFTER_CHANGE.planStart();
truthy('a changed day start shows at once', text(body).startsWith('10:00 Free · 12 h'));
delete R.S.settings.planStart;

// the day's list
clock('10:40');
R.set({
  upcoming: [
    { id: 'b', summary: 'Birthday', _t: 'p', start: { date: D }, end: { date: D1 } },
    event('Team', D + 'T09:00', D + 'T10:00'),
    event('Lunch', D + 'T12:00', D + 'T13:00'),
    event('Next day', D1 + 'T09:00', D1 + 'T10:00'),
  ],
});
R.S.todos = [
  { text: 'Unplanned', done: false },
  { text: 'Report', done: false, due: D + 'T18:00', plan: { start: D + 'T10:00', minutes: 60 } },
];
draw();
equal('order', kinds(), ['event', 'task', 'now', 'gap', 'event', 'gap']);
equal(
  'free times',
  rows()
    .filter((e: any) => e.dataset.gap)
    .map(text),
  ['11:00 Free · 1 h', '13:00 Free · 9 h'],
);
truthy('all-day event: above, without a time', text(q('#plan .planAllDay')).includes('Birthday'));
truthy('all-day event not in the list', !rows().some((e: any) => text(e).includes('Birthday')));
equal('start, name and length', text(q('#plan [data-plan]')), '10:00 Report1 h');

// ticking is the same as in the Tasks card
equal('nothing done', text(q('#planSum')), '0/1 done');
q('#plan [data-plan] .dot').click();
equal(
  'ticked',
  [R.S.todos[1].done, text(q('#planSum')), q('#plan [data-plan]').classList.contains('done')],
  [true, '1/1 done', true],
);
truthy('ticked in the Tasks card too', q('#todos [data-r="1"]').classList.contains('done'));
q('#plan [data-plan] .dot').click();
equal('ticked back', [R.S.todos[1].done, text(q('#planSum'))], [false, '0/1 done']);

// a repeating task moves on; its row stays as done
const rep = {
  text: 'Daily',
  done: false,
  repeat: 'day',
  due: D + 'T09:00',
  plan: { start: D + 'T11:00', minutes: 30 },
};
R.S.todos = [rep];
draw();
q('#plan [data-plan] .dot').click();
truthy('repeating: next time', rep.due > D + 'T09:00' && !rep.done);
equal('repeating: done in the plan', [(rep.plan as any).done, text(q('#planSum'))], [true, '1/1 done']);
q('#toast button').click();
equal('repeating: undone', [rep.due, rep.plan], [D + 'T09:00', { start: D + 'T11:00', minutes: 30 }]);
q('#plan [data-plan] .dot').click();
equal('repeating: the done row cannot be ticked again', q('#plan [data-plan] .dot').disabled, true);
q('#toast button').click();
rep.plan.start = D1 + 'T11:00';
draw();
R.toggleTask(0);
equal("today's tick leaves tomorrow's plan open", (rep.plan as any).done, undefined);

// tomorrow
q('#planDay [data-v=tomorrow]').click();
equal(
  'tomorrow pressed',
  [...q('#planDay').children].map((b: any) => b.getAttribute('aria-pressed')),
  ['false', 'true'],
);
equal('tomorrow: no now line, the day starts in the morning', kinds(), ['gap', 'event', 'gap', 'task', 'gap']);
truthy('tomorrow: from 08:00', text(rows()[0]).startsWith('08:00'));
q('#planDay [data-v=today]').click();

// overlaps, and names are text
const evil = `<img src=x onerror="ERRORS.push('x')">"'`;
R.set({ upcoming: [event(evil, D + 'T11:00', D + 'T12:00')] });
R.S.todos = [{ text: evil, done: false, plan: { start: D + 'T11:30', minutes: 60 } }];
draw();
await wait(50);
equal(
  'names are text',
  [body.querySelectorAll('img').length, text(q('#plan [data-planev]')).includes(evil)],
  [0, true],
);
truthy('overlap said', text(q('#plan [data-plan]')).includes('overlaps'));
R.S.todos[0].plan.start = D + 'T12:00';
draw();
truthy('no overlap', !text(q('#plan [data-plan]')).includes('overlaps'));

// gone elsewhere, gone here
R.S.todos = [{ text: 'x', done: true, plan: { start: D + 'T15:00', minutes: 30 } }];
draw();
equal('a done task stays', kinds().includes('task'), true);
R.deleteTask(0);
await wait(400);
equal('a deleted task goes', kinds().includes('task'), false);
q('#toast button').click();
equal('undo brings it back', kinds().includes('task'), true);

// a long day opens at the current time
R.set({ upcoming: [] });
R.S.todos = [...Array(14)].map((_, k) => ({
  text: 't' + k,
  done: true,
  plan: { start: `${D}T${String(8 + k).padStart(2, '0')}:00`, minutes: 60 },
}));
clock('16:30');
R.setCardOpen('plan', false);
R.setCardOpen('plan', true);
const nowTop = q('#plan .planNow').getBoundingClientRect().top,
  box = body.getBoundingClientRect();
truthy('the current time is in view', nowTop > box.top && nowTop < box.top + 120);
body.scrollTop = 0;
R.S.todos[0].text = 'changed';
R.drawPlan();
equal('a redraw does not scroll', body.scrollTop, 0);

// the one-time message
const said = () => (q('#toast').matches(':popover-open') ? q('#toast span').textContent : '');
const tip = (o: any) => {
  q('#toast').hidePopover();
  delete R.S.settings.planTip;
  Object.assign(R.S.settings, { tipsShown: 1, ...o });
  R.showPlanTip();
  return [said(), R.S.settings.planTip];
};
const TIP = 'New: plan your day with your tasks and calendar';
for (const d of document.querySelectorAll('dialog[open]') as any) d.close();
R.setCardOpen('plan', true);
equal('card open: no message, not asked again', tip({}), ['', true]);
R.setCardOpen('plan', false);
equal('before the tips', tip({ tipsShown: undefined }), ['', undefined]);
R.set({ locked: true });
equal('locked', tip({}), ['', undefined]);
R.set({ locked: false, windowHidden: true });
equal('in the tray', tip({}), ['', undefined]);
R.set({ windowHidden: false });
equal('shown', tip({}), [TIP, true]);
q('#toast button').click();
equal('the button opens the card', [R.cardOpen('plan'), card.hidden], [true, false]);
R.setCardOpen('plan', false);
q('#toast').hidePopover();
R.showPlanTip();
equal('only once', said(), '');

// opened from the tray: the message waits for the sync check, so it cannot turn "newer on the other PC" into a conflict
q('#toast').hidePopover();
delete R.S.settings.planTip;
const f0 = window.fetch;
let answerSync: any;
(window as any).fetch = (p: string, o: any) =>
  p === '/api/sync' ? new Promise((r) => (answerSync = r)) : (f0 as any)(p, o);
R.set({ windowHidden: true });
R.hiddenChanged(false);
await wait(30);
equal('during the check: nothing changed', R.S.settings.planTip, undefined);
answerSync({ json: async () => ({ status: 'ok', data: { status: 'same' } }) });
await wait(30);
equal('after it: shown', [said(), R.S.settings.planTip], [TIP, true]);
(window as any).fetch = f0;
