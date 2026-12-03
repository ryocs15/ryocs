// lang: tr
// Free timer from the clock card: start, pause / resume (remaining time frozen, kept across a restart), one notification at the end;
// stopwatch: runs, pauses, stops
const { equal, truthy, q, wait } = RT;
const notices: any = [],
  f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.set({ timer: null });
R.saveTimer();
R.set({ stopwatch: null });
R.saveStopwatch();
R.drawFreeTimer();
equal('nothing running: clock line empty', q('#clockTimers').textContent, '');
// started from the clock card's menu
R.clockMenu(10, 10);
await wait(20);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Sayaç başlat…').click();
await wait(60);
q('#ask input[name=a0]').value = 'Çay';
q('#ask input[name=a1]').value = '5';
q('#ask form').requestSubmit();
await wait(60);
truthy(
  'timer on the clock card',
  q('#clockTimers').textContent.startsWith('⏳ Çay · 05:00') ||
    q('#clockTimers').textContent.startsWith('⏳ Çay · 04:59'),
);
truthy('and on the focus card', q('#freeTimer').textContent.includes('Çay'));
// pause: the remaining time stays, it survives a reload of the saved state
q('#clockTimers [data-ss="sy"]').click();
const k1 = R.timerLeft();
await wait(1200);
R.drawFreeTimer();
equal('paused: time frozen', R.timerLeft(), k1);
truthy('paused look', q('#clockTimers b').classList.contains('paused'));
truthy('saved as paused', JSON.parse(localStorage.sayac).dur > 0);
q('#freeTimer [data-sy="d"]').click();
truthy('resumed from the focus card', !(R.timer.dur > 0) && R.timer.bitis > Date.now());
// end: one notification
R.timer.bitis = Date.now() - 1;
R.drawFreeTimer();
R.drawFreeTimer();
await wait(30);
equal('one notification', notices.filter((b: any) => b.title === 'Sayaç').length, 1);
equal('timer gone', [R.timer, q('#clockTimers').textContent], [null, '']);
// stopwatch
R.startStopwatch();
R.stopwatch.bas -= 65e3;
R.drawClockTimers();
truthy('stopwatch runs', q('#clockTimers').textContent.startsWith('⏱ 01:05'));
q('#clockTimers [data-ss="kr"]').click();
const m1 = R.stopwatchMs();
await wait(1100);
equal('stopwatch paused', R.stopwatchMs(), m1);
q('#clockTimers [data-ss="kr"]').click();
await wait(1100);
truthy('resumed', R.stopwatchMs() > m1 + 900);
truthy(
  'menu offers stop',
  (R.clockMenu(10, 10),
  [...q('#menu').querySelectorAll('button')].some((b) => b.textContent === 'Kronometreyi durdur')),
);
q('#menu').hidePopover();
q('#clockTimers [data-ss="krx"]').click();
equal('stopped', [R.stopwatch, localStorage.kronometre, q('#clockTimers').textContent], [null, undefined, '']);
(window as any).fetch = f0;
