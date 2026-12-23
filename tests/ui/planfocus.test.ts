// My day: the focus timer on a planned task, its minutes, and renaming
const { equal, truthy, q } = RT;
const D = R.dayStr(new Date());
// the focus rounds use the real clock: the plan's clock stands at 10:40 of the same day
const clock = (hm: string) => R.set({ planNow: () => new Date(D + 'T' + hm) });
const task = (text: string, hm: string, minutes = 60) => ({
  text,
  done: false,
  plan: { start: D + 'T' + hm, minutes },
});
const play = (i: number) => q(`#plan [data-plan="${i}"] .planPlay`);
const row = (i: number) => q(`#plan [data-plan="${i}"]`).textContent;
const work = 25 * 60;
const finish = () => {
  R.focusRound.bitis = Date.now() - 1000;
  R.drawFocus();
};
R.S.settings.timeFormat = 'h24';
R.S.settings.doNotDisturb = false;
R.S.settings.focusAuto = false;
R.S.focusLog = [];
R.set({ upcoming: [], focusRound: { mod: 'calisma', kalan: work, bitis: 0 } });
clock('10:40');
R.S.todos = [task('Report', '10:00'), task('Call', '12:00')];
R.setCardOpen('plan', true);
R.drawTasks();

// start, pause, go on
play(0).click();
equal(
  'started',
  [R.setting('focusTask'), R.focusRound.mod, R.focusRound.bitis > Date.now()],
  ['Report', 'calisma', true],
);
truthy('the full length', Math.abs(R.focusRound.bitis - Date.now() - work * 1000) < 3000);
equal('buttons', [play(0).title, play(1).title], ['Pause', 'Start focus']);
truthy('minutes left', row(0).includes('25 min left'));
play(0).click();
equal('paused', [R.focusRound.bitis, play(0).title], [0, 'Start focus']);
R.focusRound.kalan = 600;
play(0).click();
truthy('goes on with the time left', Math.abs(R.focusRound.bitis - Date.now() - 6e5) < 3000);

// another task while it runs: the round goes on and counts for that one
const end = R.focusRound.bitis;
play(1).click();
equal('switched', [R.setting('focusTask'), R.focusRound.bitis, play(1).title], ['Call', end, 'Pause']);
equal('shown on the focus card', q('#focusWhat').textContent, 'Call');
play(1).click();
play(0).click();
truthy('paused, then another task: a full round', Math.abs(R.focusRound.bitis - Date.now() - work * 1000) < 3000);

// a finished round, then a break, then again
finish();
truthy('its minutes', row(0).includes('25 min') && !row(1).includes('25 min'));
truthy('in the line at the top', q('#planSum').textContent.includes('25 min focus'));
equal('a break is next', R.focusRound.mod, 'mola');
R.focusRound.bitis = Date.now() + 2e5;
play(0).click();
equal('a break ends', [R.focusRound.mod, R.focusRound.bitis > Date.now()], ['calisma', true]);

// renaming
R.S.focusLog.push({ day: D, minutes: 5, task: 'Call' });
R.set({ askForm: async () => ['Big report', '', '0', '', ''] });
await R.editTask(0);
equal(
  'renamed: note and rounds',
  [R.setting('focusTask'), R.S.focusLog.map((x: any) => x.task)],
  ['Big report', ['Big report', 'Call']],
);
truthy('the minutes stay', q('#planSum').textContent.includes('30 min focus') && play(0).title === 'Pause');

// a long name whose cut falls into an emoji
const long = 'x'.repeat(59) + '😀 end';
R.S.todos[1].text = long;
R.focusOn(long);
finish();
const again = R.normal(R.fromStored(JSON.parse(JSON.stringify(R.toStored(R.S)).toWellFormed())));
equal('no half emoji', R.focusName(long).isWellFormed(), true);
R.set({ S: again });
equal('found after a load', R.minutesOn(long, D), 25);

// a running round keeps its task out of the left over ones
R.S.todos = [task('Report', '10:00')];
R.set({ focusRound: { mod: 'calisma', kalan: work, bitis: 0 } });
R.focusOn('Report');
clock('11:05');
R.drawPlan();
equal('running: not left over', q('#plan .planLeft'), null);
R.focusOn('Report');
truthy('paused: left over', !!q('#plan .planLeft'));

// without the focus card
R.setCardOpen('odak', false);
R.focusOn('Report');
truthy('works with the focus card closed', R.focusingOn('Report'));

// a round for a task of an earlier day keeps its row, and so does a plan that crosses midnight
const before = R.dayStr(new Date(Date.now() - 864e5));
R.setCardOpen('plan', true);
R.S.todos = [{ text: 'Bill', done: false, plan: { start: before + 'T10:00', minutes: 30 } }];
R.set({ focusRound: { mod: 'calisma', kalan: work, bitis: 0 } });
R.drawTasks();
equal('left over', !!q('#plan .planLeft'), true);
play(0).click();
equal('running: still on the card, with pause', [q('#plan .planLeft'), play(0)?.title], [null, 'Pause']);
play(0).click();
equal('paused: left over again', !!q('#plan .planLeft'), true);
R.S.todos = [{ text: 'Night', done: false, plan: { start: before + 'T23:30', minutes: 60 } }];
clock('00:10');
R.drawTasks();
truthy('over midnight: shown until it ends', !!q('#plan > [data-plan="0"]'));
