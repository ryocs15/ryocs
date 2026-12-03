// lang: tr
// Weekly summary: lines from focus, tasks, habits and screen time compared with the week before; closed cards leave their line out;
// the Sunday 20:00 notification comes once, not on the first run, not when turned off, not for an old week
const { equal, truthy, q, wait } = RT;
const notices: any = [],
  f0 = window.fetch;
const monday = R.mondayOf(new Date()),
  thisWeek = R.dayList(monday, 7),
  lastMonday = new Date(monday);
lastMonday.setDate(lastMonday.getDate() - 7);
const once = R.dayList(lastMonday, 7);
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  if (p === '/api/screentime')
    return {
      json: async () => ({
        status: 'ok',
        data: {
          on: true,
          today: R.dayStr(new Date()),
          days: {
            [thisWeek[0]]: { Code: 7200, Steam: 3600, Gizli: 900 },
            [thisWeek[1]]: { Code: 3600, msedge: 1800 },
            [once[0]]: { Code: 18000 },
          },
        },
      }),
    };
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.focusDays = { [thisWeek[0]]: 3, [thisWeek[2]]: 2, [once[1]]: 4 };
R.S.focusLog = [
  { day: thisWeek[0], minutes: 25, task: 'Sunum' },
  { day: thisWeek[0], minutes: 25, task: 'Sunum' },
  { day: thisWeek[2], minutes: 25, task: 'Rapor' },
];
R.S.doneDays = { [thisWeek[1]]: 4, [once[3]]: 6 };
R.S.habits = [
  { name: 'Spor', days: { [thisWeek[0]]: 1, [thisWeek[2]]: 1 } },
  { name: 'Okuma', days: Object.fromEntries(thisWeek.map((g: any) => [g, 1])) },
];
R.S.settings.programNames = { msedge: 'Edge' };
R.S.settings.hiddenPrograms = ['Gizli'];
for (const k of ['odak', 'gorevler', 'ekran']) R.setCardOpen(k, true);
await wait(100);
await R.showWeek(monday, true);
await wait(50);
const rows = () => [...q('#ask').querySelectorAll('.weekRow')].map((s) => s.textContent);
equal('lines', rows(), [
  'Odak 5 tur · 1 sa 15 dkEn çok: Sunum (50 dk)↑ 1 tur',
  'Görevler 4 tamamlandı↓ 2',
  'Alışkanlıklar Spor 2/7 · Okuma 7/7 🔥',
  'Ekran süresi 4 sa 30 dk · günde ort. 39 dkCode · Steam · Edge↓ 30 dk',
]);
truthy('date range in the header', q('#ask p.m').textContent.includes('–'));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.setCardOpen('ekran', false);
await wait(50);
await R.showWeek(monday, true);
await wait(50);
truthy('closed card: no screen time line', !rows().some((s) => s.startsWith('Ekran')));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// this week so far: compared with the same days; on Monday the finished week before
await R.showWeek();
await wait(50);
const weekday = new Date().getDay();
truthy(
  'so far, or last week on Monday / a full week on Sunday',
  weekday === 0 || weekday === 1
    ? !q('#ask p.m').textContent.includes('şimdiye kadar')
    : q('#ask p.m').textContent.includes('şimdiye kadar'),
);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// notification: Sunday 20:30 of this week
const sunday = new Date(monday);
sunday.setDate(sunday.getDate() + 6);
sunday.setHours(20, 30, 0, 0);
delete R.S.weekSummaryDay;
R.notifyWeek(sunday);
equal('first run: quiet, but remembered', [notices.length, R.S.weekSummaryDay], [0, R.dayStr(sunday)]);
R.S.weekSummaryDay = 'eski';
R.notifyWeek(sunday);
R.notifyWeek(sunday);
await wait(30);
equal('once', notices.filter((b: any) => b.title === 'Haftalık özetin hazır').length, 1);
const tuesday = new Date(sunday);
tuesday.setDate(tuesday.getDate() + 2);
R.S.weekSummaryDay = 'eski';
R.notifyWeek(tuesday);
await wait(30);
equal('too late: none', notices.filter((b: any) => b.title === 'Haftalık özetin hazır').length, 1);
R.S.weekSummaryDay = 'eski';
R.S.settings.weekSummary = false;
R.notifyWeek(sunday);
await wait(30);
equal('turned off: none', notices.filter((b: any) => b.title === 'Haftalık özetin hazır').length, 1);
delete R.S.settings.weekSummary;
truthy(
  'in the command palette',
  R.findAll('özet').some((g: any) => g[1].some((x: any) => x.title.replace(/<[^>]+>/g, '') === 'Haftalık özet')),
);
(window as any).fetch = f0;
