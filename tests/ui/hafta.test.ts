// dil: tr
// Weekly summary: lines from focus, tasks, habits and screen time compared with the week before; closed cards leave their line out;
// the Sunday 20:00 notification comes once, not on the first run, not when turned off, not for an old week
const { esit, dogru, q, bek } = RT;
const bildirim: any = [],
  f0 = window.fetch;
const bas = R.mondayOf(new Date()),
  bu = R.dayList(bas, 7),
  ob = new Date(bas);
ob.setDate(ob.getDate() - 7);
const once = R.dayList(ob, 7);
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    bildirim.push(JSON.parse(a.body));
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
            [bu[0]]: { Code: 7200, Steam: 3600, Gizli: 900 },
            [bu[1]]: { Code: 3600, msedge: 1800 },
            [once[0]]: { Code: 18000 },
          },
        },
      }),
    };
  return f0(p, a);
};
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.S.focusDays = { [bu[0]]: 3, [bu[2]]: 2, [once[1]]: 4 };
R.S.focusLog = [
  { day: bu[0], minutes: 25, task: 'Sunum' },
  { day: bu[0], minutes: 25, task: 'Sunum' },
  { day: bu[2], minutes: 25, task: 'Rapor' },
];
R.S.doneDays = { [bu[1]]: 4, [once[3]]: 6 };
R.S.habits = [
  { name: 'Spor', days: { [bu[0]]: 1, [bu[2]]: 1 } },
  { name: 'Okuma', days: Object.fromEntries(bu.map((g: any) => [g, 1])) },
];
R.S.settings.programNames = { msedge: 'Edge' };
R.S.settings.hiddenPrograms = ['Gizli'];
for (const k of ['odak', 'gorevler', 'ekran']) R.setCardOpen(k, true);
await bek(100);
await R.showWeek(bas, true);
await bek(50);
const sat = () => [...q('#ask').querySelectorAll('.weekRow')].map((s) => s.textContent);
esit('lines', sat(), [
  'Odak 5 tur · 1 sa 15 dkEn çok: Sunum (50 dk)↑ 1 tur',
  'Görevler 4 tamamlandı↓ 2',
  'Alışkanlıklar Spor 2/7 · Okuma 7/7 🔥',
  'Ekran süresi 4 sa 30 dk · günde ort. 39 dkCode · Steam · Edge↓ 30 dk',
]);
dogru('date range in the header', q('#ask p.m').textContent.includes('–'));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
R.setCardOpen('ekran', false);
await bek(50);
await R.showWeek(bas, true);
await bek(50);
dogru('closed card: no screen time line', !sat().some((s) => s.startsWith('Ekran')));
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// this week so far: compared with the same days; on Monday the finished week before
await R.showWeek();
await bek(50);
const gun = new Date().getDay();
dogru(
  'so far, or last week on Monday / a full week on Sunday',
  gun === 0 || gun === 1
    ? !q('#ask p.m').textContent.includes('şimdiye kadar')
    : q('#ask p.m').textContent.includes('şimdiye kadar'),
);
for (const x of document.querySelectorAll('dialog[open]')) x.close();
// notification: Sunday 20:30 of this week
const pz = new Date(bas);
pz.setDate(pz.getDate() + 6);
pz.setHours(20, 30, 0, 0);
delete R.S.weekSummaryDay;
R.notifyWeek(pz);
esit('first run: quiet, but remembered', [bildirim.length, R.S.weekSummaryDay], [0, R.dayStr(pz)]);
R.S.weekSummaryDay = 'eski';
R.notifyWeek(pz);
R.notifyWeek(pz);
await bek(30);
esit('once', bildirim.filter((b: any) => b.title === 'Haftalık özetin hazır').length, 1);
const sali = new Date(pz);
sali.setDate(sali.getDate() + 2);
R.S.weekSummaryDay = 'eski';
R.notifyWeek(sali);
await bek(30);
esit('too late: none', bildirim.filter((b: any) => b.title === 'Haftalık özetin hazır').length, 1);
R.S.weekSummaryDay = 'eski';
R.S.settings.weekSummary = false;
R.notifyWeek(pz);
await bek(30);
esit('turned off: none', bildirim.filter((b: any) => b.title === 'Haftalık özetin hazır').length, 1);
delete R.S.settings.weekSummary;
dogru(
  'in the command palette',
  R.findAll('özet').some((g: any) => g[1].some((x: any) => x.title.replace(/<[^>]+>/g, '') === 'Haftalık özet')),
);
(window as any).fetch = f0;
