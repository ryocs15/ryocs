// dil: tr
// Screen time card: Rust measures only while the card is open; top programs, hidden ones, a daily limit notifies once a day, delete
const { esit, dogru, q, bek } = RT;
const f0 = window.fetch,
  giden: any = [],
  bildirim: any = [];
const bugun = R.dayStr(new Date()),
  dun = R.dayStr(new Date(Date.now() - 864e5));
let gunler = {
  [bugun]: {
    'Microsoft Edge': 3 * 3600,
    'Visual Studio Code': 2 * 3600 + 600,
    Discord: 1800,
    '<b>x': 60,
    A: 5,
    B: 5,
    C: 5,
  },
  [dun]: { 'Microsoft Edge': 3600 },
};
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/screentime') {
    const b = JSON.parse(a.body);
    giden.push(b);
    if (b.delete) gunler = {};
    return { json: async () => ({ status: 'ok', data: { on: true, today: bugun, days: gunler } }) };
  }
  if (p === '/api/notify') {
    bildirim.push(JSON.parse(a.body));
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
try {
  localStorage.removeItem('ekranUyar');
} catch {}
delete R.S.settings.programLimits;
delete R.S.settings.hiddenPrograms;
delete R.S.settings.screenTimeLimit;
dogru('closed by default for an older save', !R.cardOpen('ekran'));
R.setCardOpen('ekran', true);
await bek(200);
esit('opening the card starts measuring', giden.at(-1), { on: true });
const satir = () => [...q('#screenTime').querySelectorAll('[data-e] .sysRow')].map((s) => s.textContent);
esit('total today', q('#screenTime .scrTotal b').textContent, '5 sa 41 dk');
esit('top six, longest first, name escaped', satir(), [
  'Microsoft Edge3 sa',
  'Visual Studio Code2 sa 10 dk',
  'Discord30 dk',
  '<b>x1 dk',
  'A<1 dk',
  'B<1 dk',
]);
esit(
  'seven day bars, today highlighted',
  [
    q('#screenTime .scrWeek').children.length,
    q('#screenTime .scrWeek button:last-child').classList.contains('current'),
  ],
  [7, true],
);
dogru(
  'bars are named for screen readers',
  q('#screenTime .scrWeek button:last-child').getAttribute('aria-label').endsWith(': 5 sa 41 dk'),
);
// daily average of the days before today that have time (only yesterday here: 1 h)
esit('average line', q('#screenTime .scrAverage').textContent, 'Günlük ort. 1 sa · ortalamadan 4 sa 41 dk fazla');
// click yesterday's bar: the list and the total show that day; clicking it again goes back to today
q(`#screenTime [data-g="${dun}"]`).click();
esit(
  'a past day',
  [satir(), q('#screenTime .scrTotal b').textContent, q(`#screenTime [data-g="${dun}"]`).getAttribute('aria-pressed')],
  [['Microsoft Edge1 sa'], '1 sa', 'true'],
);
dogru('day named in the header', q('#screenTime .scrTotal small').textContent !== 'bugün');
q(`#screenTime [data-g="${dun}"]`).click();
esit('back to today', [q('#screenTime .scrTotal small').textContent, satir().length], ['bugün', 6]);

// hide a program: it leaves the list and the total
R.S.settings.hiddenPrograms = ['Microsoft Edge'];
R.drawScreenTime();
esit(
  'hidden program',
  [satir()[0], q('#screenTime .scrTotal b').textContent],
  ['Visual Studio Code2 sa 10 dk', '2 sa 41 dk'],
);
delete R.S.settings.hiddenPrograms;

// daily limit: passed → warning colour and one notification; the next poll does not repeat it
R.saveAppLimit('Microsoft Edge', 120);
await bek(50);
esit('limit shown', satir()[0], 'Microsoft Edge3 sa / 2 sa');
dogru('passed limit in warning colour', q('#screenTime [data-e="Microsoft Edge"] .meter').classList.contains('full'));
await R.pollScreenTime();
await R.pollScreenTime();
await bek(50);
esit('one notification', bildirim.filter((b: any) => b.title === 'Ekran süresi sınırı').length, 1);
dogru('notification names the program', bildirim.at(-1).text.startsWith('Microsoft Edge: bugünkü 2 sa'));
// changing the limit allows a new notification
R.saveAppLimit('Microsoft Edge', 60);
await bek(50);
esit('new limit notifies again', bildirim.filter((b: any) => b.title === 'Ekran süresi sınırı').length, 2);
R.saveAppLimit('Microsoft Edge', 0);
esit('limit removed', [R.setting('programLimits'), satir()[0]], [{}, 'Microsoft Edge3 sa']);
// 10 minutes before a limit: one early notification, not repeated
R.saveAppLimit('Microsoft Edge', 185);
await R.pollScreenTime();
await bek(50);
esit(
  'early warning',
  [bildirim.filter((b: any) => b.title === 'Ekran süresi sınırı').length, bildirim.at(-1).text],
  [3, 'Microsoft Edge: bugünkü sınırına 10 dk kaldı.'],
);
R.saveAppLimit('Microsoft Edge', 0);

// hidden programs come back one by one, or all at once
const menuBas = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t).click();
R.S.settings.hiddenPrograms = ['A', 'B'];
R.drawScreenTime();
R.showMenu(10, 10, R.hiddenAppItems());
menuBas('Göster: A');
esit('one comes back', R.setting('hiddenPrograms'), ['B']);
R.showMenu(10, 10, R.hiddenAppItems());
menuBas('Hepsini göster');
esit('all come back', R.setting('hiddenPrograms'), undefined);

// rename: the row shows the new name; two programs with the same name share one row and their time adds up
R.saveAppLimit('Discord', 10);
R.S.settings.hiddenPrograms = ['A'];
R.renameApp('Discord', 'Sohbet');
esit('renamed row', satir()[2], 'Sohbet30 dk / 10 dk');
esit('limit follows the new name', R.setting('programLimits'), { Sohbet: 10 });
await R.pollScreenTime();
await bek(50);
dogru('renamed after warning: no second warning', !bildirim.some((b: any) => b.text.startsWith('Sohbet:')));
R.renameApp('Visual Studio Code', 'Sohbet');
esit('same name merges', satir()[1], 'Sohbet2 sa 40 dk / 10 dk');
esit('total unchanged', q('#screenTime .scrTotal b').textContent, '5 sa 41 dk');
R.saveAppLimit('Sohbet', 10);
await bek(50); // setting the limit again allows a new warning, under the new name
esit('notification uses the new name', bildirim.at(-1).text.startsWith('Sohbet: bugünkü 10 dk'), true);
R.renameApp('A', 'Gizli');
esit('hidden follows the new name', R.setting('hiddenPrograms'), ['Gizli']);
// back to the own names: both rows return, each keeps the limit
R.renameApp('Sohbet', '');
esit(
  'own names back',
  [R.setting('programNames'), satir().slice(1, 3)],
  [{ A: 'Gizli' }, ['Visual Studio Code2 sa 10 dk / 10 dk', 'Discord30 dk / 10 dk']],
);
R.renameApp('Gizli', '  ');
esit('empty name goes back', [R.setting('programNames'), R.setting('hiddenPrograms')], [{}, ['A']]);
delete R.S.settings.programLimits;
delete R.S.settings.hiddenPrograms;
R.drawScreenTime();

// total daily limit (today 5 sa 41 dk): a bar under the total, orange near the limit, red and a red card edge once passed,
// one notification 10 minutes before and one at the limit
const kart = q('[data-card=ekran]'),
  sn = () => q('#screenTime .scrApp');
dogru('no limit, no bar', !sn() && !kart.classList.contains('scrOver'));
let n0 = bildirim.length;
R.saveTotalLimit(500);
esit(
  'under 75%: plain bar and text',
  [sn().className, sn().querySelector('small').textContent, bildirim.length - n0],
  ['scrApp ', '5 sa 41 dk / 8 sa 20 dk', 0],
);
R.saveTotalLimit(450);
esit('75%: orange', sn().className, 'scrApp near');
R.saveTotalLimit(360);
esit(
  '90%: red, but no card edge before the limit',
  [sn().className, kart.classList.contains('scrOver'), bildirim.length - n0],
  ['scrApp over', false, 0],
);
R.saveTotalLimit(345);
esit(
  '10 minutes before: one warning',
  [bildirim.length - n0, bildirim.at(-1).text],
  [1, 'Bugünkü toplam sınırına 10 dk kaldı.'],
);
R.saveTotalLimit(300);
esit(
  'passed: red, card edge, notification',
  [
    sn().className,
    kart.classList.contains('scrOver'),
    sn().textContent.endsWith('sınır doldu'),
    bildirim.at(-1).text.startsWith('Bugünkü toplam 5 sa sınırını geçtin'),
  ],
  ['scrApp over', true, true, true],
);
const n1 = bildirim.length;
R.drawScreenTime();
R.drawScreenTime();
R.saveTotalLimit(300);
esit('only once a day, also when the same limit is saved again', bildirim.length, n1);
dogru("today's total is red", q('#screenTime .scrTotal').classList.contains('over'));
q(`#screenTime [data-g="${dun}"]`).click();
dogru(
  'a past day: no limit bar, its total not red, the card edge stays for today',
  !sn() && !q('#screenTime .scrTotal').classList.contains('over') && kart.classList.contains('scrOver'),
);
q(`#screenTime [data-g="${dun}"]`).click();
// the card menu sets it in hours and minutes, and removes it
q('#screenTime').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
await bek(30);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Günlük toplam sınırı değiştir…').click();
await bek(60);
q('#ask input[name=a0]').value = '7';
q('#ask input[name=a1]').value = '30';
q('#ask form').requestSubmit();
await bek(60);
esit(
  'set from the menu',
  [R.setting('screenTimeLimit'), kart.classList.contains('scrOver'), sn().className],
  [450, false, 'scrApp near'],
);
q('#screenTime').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
await bek(30);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Toplam sınırı kaldır').click();
await bek(30);
dogru('removed', R.setting('screenTimeLimit') === undefined && !sn());

// a broken answer does not break the card
R.drawScreenTime({ status: 'hata' });
esit('error text', q('#screenTime').textContent, 'Ekran süresi okunamadı.');

// delete measured data
await R.applyScreenTime(true);
esit(
  'delete sent and card empty',
  [giden.at(-1), q('#screenTime .scrTotal b').textContent, !!q('#screenTime p.m')],
  [{ on: true, delete: true }, '0 dk', true],
);

// closing the card stops measuring
R.setCardOpen('ekran', false);
await bek(200);
esit('closing stops', giden.at(-1), { on: false });
