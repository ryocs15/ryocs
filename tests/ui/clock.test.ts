// lang: tr
// Clock card: alarms (once / every day, not at start, through do-not-disturb), next alarm line, text written only on change
const { equal, q, wait } = RT;
const notices: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const at = (h: any, m: any) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};
R.S.alarms = [
  { time: '07:30', name: 'Kalk', daily: true, on: true },
  { time: '09:00', name: 'Toplantı', daily: false, on: true },
  { time: '25:00', name: 'bozuk' },
  { time: '10:00', name: 'kapalı', on: false },
];
// the first minute seen does not ring (RYOCS started at 07:30)
R.set({ alarmsCheckedTo: 0 });
R.checkAlarms(at(7, 30));
equal('start minute: no ring', notices.length, 0);
R.checkAlarms(at(7, 31));
R.checkAlarms(at(9, 0));
equal(
  'one-time alarm rings once and turns off',
  [notices.map((b: any) => b.text), R.S.alarms[1].on],
  [['Toplantı'], false],
);
R.checkAlarms(at(9, 0));
equal('same minute again: no second ring', notices.length, 1);
R.checkAlarms(at(10, 0));
equal('switched-off alarm: silent', notices.length, 1);
R.set({ alarmsCheckedTo: +at(7, 29) });
R.checkAlarms(at(7, 30));
equal('daily alarm rings, stays on', [notices.at(-1)?.text, R.S.alarms[0].on], ['Kalk', true]);
// do-not-disturb during focus does not hold an alarm
R.S.settings.doNotDisturb = true;
R.set({ focusRound: { mod: 'calisma', kalan: 600, bitis: Date.now() + 6e5 } });
notices.length = 0;
R.set({ alarmsCheckedTo: +at(7, 29) });
R.checkAlarms(at(7, 30));
equal('rings during focus', notices.length, 1);
R.set({ focusRound: { mod: 'calisma', kalan: R.focusSeconds('calisma'), bitis: 0 } });
// asleep 07:00–08:00: the 07:30 alarm rings on waking, marked as missed; a gap over 3 h rings nothing late
notices.length = 0;
R.set({ alarmsCheckedTo: +at(7, 0) });
R.checkAlarms(at(8, 0));
equal(
  'missed while asleep',
  notices.map((b: any) => [b.title, b.text]),
  [['Alarm · 07:30', 'Kalk (kaçırıldı: bilgisayar uykudaydı)']],
);
notices.length = 0;
R.set({ alarmsCheckedTo: +at(2, 0) });
R.checkAlarms(at(8, 0));
equal('long gap: nothing late', notices.length, 0);
R.checkAlarms(at(7, 0));
equal('clock moved back: nothing', notices.length, 0);
// the clocks go back at 03:00 (Poland, Spain): 02:30 comes twice, only the first one rings
const first = 1e12,
  fall = (d: Date) => (+d === first || +d === first + 36e5 ? '02:30' : '01:30');
equal(
  'clocks back: the first 02:30 rings, the repeated one is skipped',
  [R.repeatedMinute(first, fall), R.repeatedMinute(first + 36e5, fall)],
  [false, true],
);
equal('a normal minute is not repeated', R.repeatedMinute(+at(7, 30)), false);
// next alarm line: only active and valid ones
R.drawAlarmInfo();
equal('next alarm', [q('#clockAlarm').hidden, q('#clockAlarm').textContent.startsWith('⏰ ')], [false, true]);
R.S.alarms = [];
R.drawAlarmInfo();
equal('no alarms: line hidden', q('#clockAlarm').hidden, true);
// the alarm window adds one
R.set({ askForm: async () => ['06:45', 'Koşu', 'daily'] });
R.alarmWindow();
await wait(50);
q('#ask [data-ae]').click();
await wait(80);
equal('added from the window', R.S.alarms, [{ time: '06:45', name: 'Koşu', daily: true, on: true }]);
q('#ask [data-aa="0"]').click();
await wait(50);
equal('switch turns it off', R.S.alarms[0].on, false);
equal('switch named by its alarm', q('#ask [data-aa="0"]').getAttribute('aria-label'), '06:45 Koşu');
// the clock texts are not rewritten when unchanged
let n = 0;
const ob2 = new MutationObserver((l) => (n += l.length));
R.tick();
await wait(20);
ob2.observe(q('#dateText'), { childList: true, characterData: true, subtree: true });
ob2.observe(q('#greeting'), { childList: true, characterData: true, subtree: true });
R.tick();
R.tick();
await wait(20);
equal('no rewrite of the same text', n, 0);
equal(
  'date in the locale order',
  q('#dateText').textContent,
  new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
);
