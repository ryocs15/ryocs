// dil: tr
// Clock card: alarms (once / every day, not at start, through do-not-disturb), next alarm line, text written only on change
const { esit, q, bek } = RT;
const bild: any = [];
const f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    bild.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
const an = (h: any, m: any) => {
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
R.checkAlarms(an(7, 30));
esit('start minute: no ring', bild.length, 0);
R.checkAlarms(an(7, 31));
R.checkAlarms(an(9, 0));
esit(
  'one-time alarm rings once and turns off',
  [bild.map((b: any) => b.text), R.S.alarms[1].on],
  [['Toplantı'], false],
);
R.checkAlarms(an(9, 0));
esit('same minute again: no second ring', bild.length, 1);
R.checkAlarms(an(10, 0));
esit('switched-off alarm: silent', bild.length, 1);
R.set({ alarmsCheckedTo: +an(7, 29) });
R.checkAlarms(an(7, 30));
esit('daily alarm rings, stays on', [bild.at(-1)?.text, R.S.alarms[0].on], ['Kalk', true]);
// do-not-disturb during focus does not hold an alarm
R.S.settings.doNotDisturb = true;
R.set({ focusRound: { mod: 'calisma', kalan: 600, bitis: Date.now() + 6e5 } });
bild.length = 0;
R.set({ alarmsCheckedTo: +an(7, 29) });
R.checkAlarms(an(7, 30));
esit('rings during focus', bild.length, 1);
R.set({ focusRound: { mod: 'calisma', kalan: R.focusSeconds('calisma'), bitis: 0 } });
// asleep 07:00–08:00: the 07:30 alarm rings on waking, marked as missed; a gap over 3 h rings nothing late
bild.length = 0;
R.set({ alarmsCheckedTo: +an(7, 0) });
R.checkAlarms(an(8, 0));
esit(
  'missed while asleep',
  bild.map((b: any) => [b.title, b.text]),
  [['Alarm · 07:30', 'Kalk (kaçırıldı: bilgisayar uykudaydı)']],
);
bild.length = 0;
R.set({ alarmsCheckedTo: +an(2, 0) });
R.checkAlarms(an(8, 0));
esit('long gap: nothing late', bild.length, 0);
R.checkAlarms(an(7, 0));
esit('clock moved back: nothing', bild.length, 0);
// next alarm line: only active and valid ones
R.drawAlarmInfo();
esit('next alarm', [q('#clockAlarm').hidden, q('#clockAlarm').textContent.startsWith('⏰ ')], [false, true]);
R.S.alarms = [];
R.drawAlarmInfo();
esit('no alarms: line hidden', q('#clockAlarm').hidden, true);
// the alarm window adds one
R.set({ askForm: async () => ['06:45', 'Koşu', 'daily'] });
R.alarmWindow();
await bek(50);
q('#ask [data-ae]').click();
await bek(80);
esit('added from the window', R.S.alarms, [{ time: '06:45', name: 'Koşu', daily: true, on: true }]);
q('#ask [data-aa="0"]').click();
await bek(50);
esit('switch turns it off', R.S.alarms[0].on, false);
esit('switch named by its alarm', q('#ask [data-aa="0"]').getAttribute('aria-label'), '06:45 Koşu');
// the clock texts are not rewritten when unchanged
let n = 0;
const ob2 = new MutationObserver((l) => (n += l.length));
R.tick();
await bek(20);
ob2.observe(q('#dateText'), { childList: true, characterData: true, subtree: true });
ob2.observe(q('#greeting'), { childList: true, characterData: true, subtree: true });
R.tick();
R.tick();
await bek(20);
esit('no rewrite of the same text', n, 0);
esit(
  'date in the locale order',
  q('#dateText').textContent,
  new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
);
