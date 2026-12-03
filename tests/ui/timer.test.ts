// dil: tr
// Free timer from the clock card: start, pause / resume (remaining time frozen, kept across a restart), one notification at the end;
// stopwatch: runs, pauses, stops
const { esit, dogru, q, bek } = RT;
const bildirim: any = [],
  f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    bildirim.push(JSON.parse(a.body));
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
esit('nothing running: clock line empty', q('#clockTimers').textContent, '');
// started from the clock card's menu
R.clockMenu(10, 10);
await bek(20);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Sayaç başlat…').click();
await bek(60);
q('#ask input[name=a0]').value = 'Çay';
q('#ask input[name=a1]').value = '5';
q('#ask form').requestSubmit();
await bek(60);
dogru(
  'timer on the clock card',
  q('#clockTimers').textContent.startsWith('⏳ Çay · 05:00') ||
    q('#clockTimers').textContent.startsWith('⏳ Çay · 04:59'),
);
dogru('and on the focus card', q('#freeTimer').textContent.includes('Çay'));
// pause: the remaining time stays, it survives a reload of the saved state
q('#clockTimers [data-ss="sy"]').click();
const k1 = R.timerLeft();
await bek(1200);
R.drawFreeTimer();
esit('paused: time frozen', R.timerLeft(), k1);
dogru('paused look', q('#clockTimers b').classList.contains('paused'));
dogru('saved as paused', JSON.parse(localStorage.sayac).dur > 0);
q('#freeTimer [data-sy="d"]').click();
dogru('resumed from the focus card', !(R.timer.dur > 0) && R.timer.bitis > Date.now());
// end: one notification
R.timer.bitis = Date.now() - 1;
R.drawFreeTimer();
R.drawFreeTimer();
await bek(30);
esit('one notification', bildirim.filter((b: any) => b.title === 'Sayaç').length, 1);
esit('timer gone', [R.timer, q('#clockTimers').textContent], [null, '']);
// stopwatch
R.startStopwatch();
R.stopwatch.bas -= 65e3;
R.drawClockTimers();
dogru('stopwatch runs', q('#clockTimers').textContent.startsWith('⏱ 01:05'));
q('#clockTimers [data-ss="kr"]').click();
const m1 = R.stopwatchMs();
await bek(1100);
esit('stopwatch paused', R.stopwatchMs(), m1);
q('#clockTimers [data-ss="kr"]').click();
await bek(1100);
dogru('resumed', R.stopwatchMs() > m1 + 900);
dogru(
  'menu offers stop',
  (R.clockMenu(10, 10),
  [...q('#menu').querySelectorAll('button')].some((b) => b.textContent === 'Kronometreyi durdur')),
);
q('#menu').hidePopover();
q('#clockTimers [data-ss="krx"]').click();
esit('stopped', [R.stopwatch, localStorage.kronometre, q('#clockTimers').textContent], [null, undefined, '']);
(window as any).fetch = f0;
