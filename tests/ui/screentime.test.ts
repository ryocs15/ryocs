// lang: tr
// Screen time card: Rust measures only while the card is open; top programs, hidden ones, a daily limit notifies once a day, delete
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch,
  sent: any = [],
  notices: any = [];
const today = R.dayStr(new Date()),
  yesterday = R.dayStr(new Date(Date.now() - 864e5));
let days = {
  [today]: {
    'Microsoft Edge': 3 * 3600,
    'Visual Studio Code': 2 * 3600 + 600,
    Discord: 1800,
    '<b>x': 60,
    A: 5,
    B: 5,
    C: 5,
  },
  [yesterday]: { 'Microsoft Edge': 3600 },
};
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/screentime') {
    const b = JSON.parse(a.body);
    sent.push(b);
    if (b.delete) days = {};
    return { json: async () => ({ status: 'ok', data: { on: true, today: today, days: days } }) };
  }
  if (p === '/api/notify') {
    notices.push(JSON.parse(a.body));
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
truthy('closed by default for an older save', !R.cardOpen('ekran'));
R.setCardOpen('ekran', true);
await wait(200);
equal('opening the card starts measuring', sent.at(-1), { on: true });
const rows = () => [...q('#screenTime').querySelectorAll('[data-e] .sysRow')].map((s) => s.textContent);
equal('total today', q('#screenTime .scrTotal b').textContent, '5 sa 41 dk');
equal('top six, longest first, name escaped', rows(), [
  'Microsoft Edge3 sa',
  'Visual Studio Code2 sa 10 dk',
  'Discord30 dk',
  '<b>x1 dk',
  'A<1 dk',
  'B<1 dk',
]);
equal(
  'seven day bars, today highlighted',
  [
    q('#screenTime .scrWeek').children.length,
    q('#screenTime .scrWeek button:last-child').classList.contains('current'),
  ],
  [7, true],
);
truthy(
  'bars are named for screen readers',
  q('#screenTime .scrWeek button:last-child').getAttribute('aria-label').endsWith(': 5 sa 41 dk'),
);
// daily average of the days before today that have time (only yesterday here: 1 h)
equal('average line', q('#screenTime .scrAverage').textContent, 'Günlük ort. 1 sa · ortalamadan 4 sa 41 dk fazla');
// click yesterday's bar: the list and the total show that day; clicking it again goes back to today
q(`#screenTime [data-g="${yesterday}"]`).click();
equal(
  'a past day',
  [
    rows(),
    q('#screenTime .scrTotal b').textContent,
    q(`#screenTime [data-g="${yesterday}"]`).getAttribute('aria-pressed'),
  ],
  [['Microsoft Edge1 sa'], '1 sa', 'true'],
);
truthy('day named in the header', q('#screenTime .scrTotal small').textContent !== 'bugün');
q(`#screenTime [data-g="${yesterday}"]`).click();
equal('back to today', [q('#screenTime .scrTotal small').textContent, rows().length], ['bugün', 6]);

// hide a program: it leaves the list and the total
R.S.settings.hiddenPrograms = ['Microsoft Edge'];
R.drawScreenTime();
equal(
  'hidden program',
  [rows()[0], q('#screenTime .scrTotal b').textContent],
  ['Visual Studio Code2 sa 10 dk', '2 sa 41 dk'],
);
delete R.S.settings.hiddenPrograms;

// daily limit: passed → warning colour and one notification; the next poll does not repeat it
R.saveAppLimit('Microsoft Edge', 120);
await wait(50);
equal('limit shown', rows()[0], 'Microsoft Edge3 sa / 2 sa');
truthy('passed limit in warning colour', q('#screenTime [data-e="Microsoft Edge"] .meter').classList.contains('full'));
await R.pollScreenTime();
await R.pollScreenTime();
await wait(50);
equal('one notification', notices.filter((b: any) => b.title === 'Ekran süresi sınırı').length, 1);
truthy('notification names the program', notices.at(-1).text.startsWith('Microsoft Edge: bugünkü 2 sa'));
// changing the limit allows a new notification
R.saveAppLimit('Microsoft Edge', 60);
await wait(50);
equal('new limit notifies again', notices.filter((b: any) => b.title === 'Ekran süresi sınırı').length, 2);
R.saveAppLimit('Microsoft Edge', 0);
equal('limit removed', [R.setting('programLimits'), rows()[0]], [{}, 'Microsoft Edge3 sa']);
// 10 minutes before a limit: one early notification, not repeated
R.saveAppLimit('Microsoft Edge', 185);
await R.pollScreenTime();
await wait(50);
equal(
  'early warning',
  [notices.filter((b: any) => b.title === 'Ekran süresi sınırı').length, notices.at(-1).text],
  [3, 'Microsoft Edge: bugünkü sınırına 10 dk kaldı.'],
);
R.saveAppLimit('Microsoft Edge', 0);

// hidden programs come back one by one, or all at once
const clickMenu = (t: any) => [...q('#menu').querySelectorAll('button')].find((b) => b.textContent === t).click();
R.S.settings.hiddenPrograms = ['A', 'B'];
R.drawScreenTime();
R.showMenu(10, 10, R.hiddenAppItems());
clickMenu('Göster: A');
equal('one comes back', R.setting('hiddenPrograms'), ['B']);
R.showMenu(10, 10, R.hiddenAppItems());
clickMenu('Hepsini göster');
equal('all come back', R.setting('hiddenPrograms'), undefined);

// rename: the row shows the new name; two programs with the same name share one row and their time adds up
R.saveAppLimit('Discord', 10);
R.S.settings.hiddenPrograms = ['A'];
R.renameApp('Discord', 'Sohbet');
equal('renamed row', rows()[2], 'Sohbet30 dk / 10 dk');
equal('limit follows the new name', R.setting('programLimits'), { Sohbet: 10 });
await R.pollScreenTime();
await wait(50);
truthy('renamed after warning: no second warning', !notices.some((b: any) => b.text.startsWith('Sohbet:')));
R.renameApp('Visual Studio Code', 'Sohbet');
equal('same name merges', rows()[1], 'Sohbet2 sa 40 dk / 10 dk');
equal('total unchanged', q('#screenTime .scrTotal b').textContent, '5 sa 41 dk');
R.saveAppLimit('Sohbet', 10);
await wait(50); // setting the limit again allows a new warning, under the new name
equal('notification uses the new name', notices.at(-1).text.startsWith('Sohbet: bugünkü 10 dk'), true);
R.renameApp('A', 'Gizli');
equal('hidden follows the new name', R.setting('hiddenPrograms'), ['Gizli']);
// back to the own names: both rows return, each keeps the limit
R.renameApp('Sohbet', '');
equal(
  'own names back',
  [R.setting('programNames'), rows().slice(1, 3)],
  [{ A: 'Gizli' }, ['Visual Studio Code2 sa 10 dk / 10 dk', 'Discord30 dk / 10 dk']],
);
R.renameApp('Gizli', '  ');
equal('empty name goes back', [R.setting('programNames'), R.setting('hiddenPrograms')], [{}, ['A']]);
delete R.S.settings.programLimits;
delete R.S.settings.hiddenPrograms;
R.drawScreenTime();

// total daily limit (today 5 sa 41 dk): a bar under the total, orange near the limit, red and a red card edge once passed,
// one notification 10 minutes before and one at the limit
const card = q('[data-card=ekran]'),
  total = () => q('#screenTime .scrApp');
truthy('no limit, no bar', !total() && !card.classList.contains('scrOver'));
let n0 = notices.length;
R.saveTotalLimit(500);
equal(
  'under 75%: plain bar and text',
  [total().className, total().querySelector('small').textContent, notices.length - n0],
  ['scrApp ', '5 sa 41 dk / 8 sa 20 dk', 0],
);
R.saveTotalLimit(450);
equal('75%: orange', total().className, 'scrApp near');
R.saveTotalLimit(360);
equal(
  '90%: red, but no card edge before the limit',
  [total().className, card.classList.contains('scrOver'), notices.length - n0],
  ['scrApp over', false, 0],
);
R.saveTotalLimit(345);
equal(
  '10 minutes before: one warning',
  [notices.length - n0, notices.at(-1).text],
  [1, 'Bugünkü toplam sınırına 10 dk kaldı.'],
);
R.saveTotalLimit(300);
equal(
  'passed: red, card edge, notification',
  [
    total().className,
    card.classList.contains('scrOver'),
    total().textContent.endsWith('sınır doldu'),
    notices.at(-1).text.startsWith('Bugünkü toplam 5 sa sınırını geçtin'),
  ],
  ['scrApp over', true, true, true],
);
const n1 = notices.length;
R.drawScreenTime();
R.drawScreenTime();
R.saveTotalLimit(300);
equal('only once a day, also when the same limit is saved again', notices.length, n1);
truthy("today's total is red", q('#screenTime .scrTotal').classList.contains('over'));
q(`#screenTime [data-g="${yesterday}"]`).click();
truthy(
  'a past day: no limit bar, its total not red, the card edge stays for today',
  !total() && !q('#screenTime .scrTotal').classList.contains('over') && card.classList.contains('scrOver'),
);
q(`#screenTime [data-g="${yesterday}"]`).click();
// the card menu sets it in hours and minutes, and removes it
q('#screenTime').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
await wait(30);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Günlük toplam sınırı değiştir…').click();
await wait(60);
q('#ask input[name=a0]').value = '7';
q('#ask input[name=a1]').value = '30';
q('#ask form').requestSubmit();
await wait(60);
equal(
  'set from the menu',
  [R.setting('screenTimeLimit'), card.classList.contains('scrOver'), total().className],
  [450, false, 'scrApp near'],
);
q('#screenTime').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
await wait(30);
[...q('#menu').querySelectorAll('button')].find((b) => b.textContent === 'Toplam sınırı kaldır').click();
await wait(30);
truthy('removed', R.setting('screenTimeLimit') === undefined && !total());

// a broken answer does not break the card
R.drawScreenTime({ status: 'hata' });
equal('error text', q('#screenTime').textContent, 'Ekran süresi okunamadı.');

// delete measured data
await R.applyScreenTime(true);
equal(
  'delete sent and card empty',
  [sent.at(-1), q('#screenTime .scrTotal b').textContent, !!q('#screenTime p.m')],
  [{ on: true, delete: true }, '0 dk', true],
);

// closing the card stops measuring
R.setCardOpen('ekran', false);
await wait(200);
equal('closing stops', sent.at(-1), { on: false });
