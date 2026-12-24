// lang: en
// time: 60000
// data.json end to end: a full 1.2 save is loaded, the page is used all over, and what it saves has only names and words of version 1.2.5
const { equal, truthy, q, wait } = RT;
const { names, normal } = RT.FIX['v1.2.5'];
const normal125 = new Function(normal)();
const save125 = () => JSON.parse(JSON.stringify(RT.FIX['data-1.2']));
const f0 = window.fetch;
let posted: any = null;
const reply = (data: any) => ({ json: async () => ({ status: 'ok', data }) });
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/state' && a?.body) posted = JSON.parse(a.body);
  if (p === '/api/state') return reply(save125());
  if (p === '/api/apps/icons') return reply({ 'C:/t.url': 'data:image/png;base64,AA' });
  if (p === '/api/config')
    return reply({
      city: 'Springfield',
      version: '1.2.5',
      shortcut: 'Win+Ctrl+R',
      shortcuts: ['Win+Ctrl+R', 'Win+Alt+Y'],
    });
  if (p === '/api/shortcut') return reply('Win+Alt+Y');
  if (p.startsWith('/api/places/search'))
    return reply([{ name: 'Sampleton', region: 'Example County', country: 'GB', lat: 37.5, lon: 29.75 }]);
  return f0(p, a);
};
const closeAll = () => {
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
};
const answer = (...v: any[]) => R.set({ askForm: async () => v });
// paths of names the 1.2.5 save does not have, and of words it does not use
const strange = (v: any, s: any, at = ''): string[] => {
  if (Array.isArray(s))
    return typeof v !== 'string' || s.some((w) => v === w || (w === 'g:' && v.startsWith(w))) ? [] : [`${at} = ${v}`];
  if (!s || !v || typeof v !== 'object') return [];
  if (Array.isArray(v)) return v.flatMap((x, i) => strange(x, s['[]'], `${at}[${i}]`));
  return Object.keys(v).flatMap((k) => {
    if (
      k.startsWith('future') ||
      ['ownThemes', 'otherPlayers', 'style', 'textSize', 'corners', 'spacing', 'cardColors', 'looks'].includes(k) ||
      k.startsWith('plan')
    )
      return []; // newer than 1.2.5
    const of = '*' in s ? s['*'] : s[k];
    return of === undefined ? [at + '.' + k] : strange(v[k], of, at + '.' + k);
  });
};
const saved = async () => {
  posted = null;
  await R.saveNow();
  return posted;
};
closeAll();
await wait(300);
document.body.insertAdjacentHTML('beforeend', '<div id="splash"></div>'); // the splash of this second load
await R.loadData();
await wait(100);
R.set({ locked: false });
closeAll();

// nothing done: the file stays as it was
// (reminders shown and the days of the summaries and weather notes are the page's own work at start, by time of day)
const still = (v: any) => ({
  ...v,
  ozet: 0,
  haftaOzet: 0,
  havaUyari: 0,
  havaAksam: 0,
  todos: v.todos.map((t: any) => ({ ...t, n: 0 })),
  // the My day card is newer than 1.2.5
  ayar: {
    ...v.ayar,
    kartKapali: v.ayar.kartKapali.filter((k: string) => k !== 'plan'),
    kartBilinen: v.ayar.kartBilinen.filter((k: string) => k !== 'plan'),
  },
});
equal('saved without a change', still(await saved()), still(normal125(save125())));

// tasks, habits
R.set({ taskTab: 'task' });
R.drawTasks();
q('#newTask').value = 'New task';
q('#tform').requestSubmit();
answer('Edited', '2030-01-31T10:00', '2', 'workday', '');
await R.editTask(0);
answer('Monthly', '2030-01-31T10:00', '1', 'month', '');
await R.editTask(1);
R.toggleTask(1);
answer('Chosen days', '2030-01-31T10:00', '0', '', 'Mon, Wed');
await R.editTask(2);
answer('One, Two');
await R.addSubtask(0);
R.toggleSubtask(0, 0);
R.toggleTask(R.S.todos.length - 1);
R.S.todos[4].due = '2020-01-01T09:00';
R.remind();
R.set({ taskTab: 'habit' });
R.drawTasks();
q('#newTask').value = 'New habit';
q('#tform').requestSubmit();
q('#todos [data-day]')?.click();
// notes, links, apps
q('#noteTabs [data-n="+"]').click();
q('#note').value = 'typed';
q('#note').dispatchEvent(new Event('input'));
answer('New name');
await R.renameNote(0);
answer('New link', 'example.org');
await R.editLink(99);
await R.editLink(0);
R.addApps();
await wait(80);
[...q('#appPick').querySelectorAll('[data-k]')][1].click();
q('#appOk').click();
await wait(80);
await R.openApp(0);
// alarm, countdown
R.alarmWindow();
await wait(30);
answer('06:45', 'Run', 'daily');
q('#ask [data-ae]').click();
await wait(60);
q('#ask [data-aa="0"]').click();
R.countdownWindow();
await wait(30);
answer('Exam', '2030-05-05');
q('#ask [data-se]').click();
await wait(60);
closeAll();
// a focus round that ended, a saved story
R.S.settings.focusTask = 'Essay';
R.set({ focusRound: { mod: 'calisma', kalan: 0, bitis: Date.now() - 1000 } });
R.drawFocus();
R.newsMenu(1, 1, { b: 'A story', l: 'https://example.com/1', k: 'Example News', lg: '', g: '', t: '' });
await wait(30);
[...document.querySelectorAll('#menu button')].find((b) => b.textContent.trim() === 'Save for later')?.click();
// card settings: every control of every card
for (const k of Object.keys(R.CARD_OPTIONS)) {
  R.cardSettings(k);
  await wait(20);
  const d = q('#ask');
  for (const b of d.querySelectorAll('button.sw[data-a], button.sw[data-g]')) b.click();
  for (const s of d.querySelectorAll('.seg')) s.lastElementChild.click();
  for (const x of d.querySelectorAll('select[data-a]')) {
    x.value = x.options[x.options.length - 1].value;
    x.dispatchEvent(new Event('change', { bubbles: true }));
  }
  for (const x of d.querySelectorAll('input[data-a]'))
    if (!['city', 'cities'].includes(x.dataset.a)) {
      if (x.type === 'number') x.value = x.max;
      else x.value = x.dataset.a === 'homeCurrency' ? 'EUR' : x.dataset.a === 'currencies' ? 'USD, GBP' : 'typed';
      x.dispatchEvent(new Event('change', { bubbles: true }));
    }
  closeAll();
  R.changeCardSize(k, 1.25);
}
R.setCardOpen('pano', true);
R.setCardOpen('mail', false);
R.set({ askForm: async () => ['0'] });
await R.saveCities('Sampleton');
// settings window: every switch and segment, then the lists
R.openSettings();
await wait(100);
for (const id of [
  '#setAnim',
  '#setStyle [data-style-pick="glass"]',
  '#setEventNotify',
  '#setDeveloper',
  '#setSummary',
  '#setWeekSummary',
  '#setWeatherAlert',
  '#setWeatherEvening',
  '#setQuiet',
])
  q(id).click();
for (const id of ['#setCardHeight', '#setAppSize', '#setAuto']) q(id).lastElementChild.click();
for (const id of ['#setDay', '#setNight', '#setBackground', '#setClock2', '#setHotkey']) {
  q(id).value = [...q(id).options]
    .filter((o: any) => !o.value.startsWith('own-') && o.value !== 'picture')
    .at(-1).value; // own themes and My picture are newer than 1.2.5
  q(id).dispatchEvent(new Event('change'));
}
q('#setAccent [data-c="#8fb996"], #setAccent [data-c]:nth-child(2)').click();
for (const [id, v] of [
  ['#setName', 'Alex'],
  ['#setGoal', '7'],
  ['#setWork', '40'],
  ['#setBreak', '8'],
]) {
  q(id).value = v;
  q(id).dispatchEvent(new Event('change'));
}
await wait(100);
const themed = await saved();
equal('automatic theme', themed.tema, 'gunes');
q('#setThemeOthers [data-t=plum]').click();
answer('My layout');
await q('#setLayoutSave').onclick();
// layout: a card moved, column widths
R.S.settings.columnWidths = { left: 300, right: 290 };
R.S.settings.layout = R.getLayout();
// currency alert, event styles, hidden calendar, calendar view, screen time, mail, news
R.S.settings.homeCurrency = 'EUR';
R.S.settings.goldUnit = 'ounce';
R.S.settings.rateAlarms = {};
R.set({ rates: { ecb: 1, t: Date.now(), tarih: '', k: { EUR: 1, USD: 1.1, GBP: 0.85 }, ons: 2000, ag: 30 } });
R.drawRates();
answer('2500');
await R.editRateAlarm('XAU');
await R.editRateAlarm('USD');
R.saveStyle('byKind', 'sinav', { color: '#112233', icon: '★' });
R.saveStyle('byEvent', 'event9', { color: '#445566', icon: '' });
q('#calView [data-v=week]').click();
q('#calView [data-v=month]').click();
R.S.settings.mailColors = { 'a@example.com': '#112233' };
R.hideSource('Other News');
// PIN
delete R.S.settings.pin;
answer('1234', '1234');
await q('#setPin').onclick();
R.windowClosed();
await wait(50);
R.set({ locked: false });
closeAll();

const out = await saved();
truthy('something was posted', out && Object.keys(out).length > 10);
equal('only names and words of 1.2.5', strange(out, names), []);
const a = out.ayar,
  last = (l: any[]) => l[l.length - 1];
equal(
  'tasks',
  [
    out.todos[0].t,
    out.todos[0].p,
    out.todos[0].tek,
    out.todos[0].alt?.at(-1),
    out.todos[1].tek,
    out.todos[1].ayGun,
    out.todos[2].tek,
    last(out.todos),
  ],
  ['Edited', 2, 'isgunu', { t: 'Two', d: false }, 'ay', 31, 'g:1,3', { t: 'New task', d: true }],
);
truthy('reminder sent', out.todos[4].n === true);
equal('habit', last(out.aliskanlik).ad, 'New habit');
truthy('habit day clicked', Object.keys(out.aliskanlik[0].g).length !== 2); // the fixture has 2 days; the click adds or removes one
equal('note', [last(out.notlar).metin, out.notlar[0].ad, typeof last(out.notlar).t], ['typed', 'New name', 'number']);
equal('link', out.links, [
  { a: 'New link', u: 'https://example.org' },
  { a: 'New link', u: 'https://example.org' },
]);
equal('app', [last(out.uygulamalar).yol, last(out.uygulamalar).simge], ['C:/t.url', 'data:image/png;base64,AA']);
truthy('app opened', out.uygulamalar[0].n === 4 && out.uygulamalar[0].son > 1796200000000);
equal(
  'alarm',
  [last(out.alarmlar), out.alarmlar[0].acik],
  [{ s: '06:45', ad: 'Run', tekrar: true, acik: true }, false],
);
equal('countdown', last(out.sayimlar), { ad: 'Exam', t: '2030-05-05' });
equal(
  'focus round',
  [last(out.odakLog).ne, typeof last(out.odakLog).dk, Object.keys(last(out.odakLog))],
  ['Essay', 'number', ['g', 'dk', 'ne']],
);
equal(
  'saved story',
  [out.haberKayit[0].b, out.haberKayit[0].l, out.haberKayit[0].k],
  ['A story', 'https://example.com/1', 'Example News'],
);
equal(
  'settings window',
  [out.tema, a.ad, a.hedef, a.calisma, a.mola, a.kartYuk, a.uygBoyut, a.arka, a.temaGunduz, a.kisayol],
  ['erik', 'Alex', 7, 40, 8, 'icerik', 'buyuk', 'rastgele', 'erik', 'yok'],
);
equal(
  'card settings',
  [
    a.saatModel,
    a.saatBicim,
    a.haftaBasi,
    a.tatil,
    a.gorunum,
    a.notYazi,
    a.birim,
    a.havaGun,
    a.kurTur,
    a.mailSayi,
    a.uzunMola,
    a.calismaAd,
  ],
  ['gumus', 'h12', 'paz', 'brazilian', 'ay', 'buyuk', 'f', true, 'ef', 50, 60, 'typed'],
);
truthy('closed cards', a.kartKapali.includes('mail') && !a.kartKapali.includes('pano'));
truthy('hidden parts', a.kartGizle.odak?.length > 0 && a.kartGizle.hava?.length > 0);
equal('city', a.sehirler, [{ ad: 'Sampleton', bolge: 'Example County', lat: 37.5, lon: 29.75 }]);
equal(
  'layout backup',
  [a.yerYedek[0].ad, Object.keys(a.yerYedek[0].v).filter((k) => !(k in names.ayar))],
  ['My layout', []],
);
equal('columns', [Object.keys(a.yerlesim), a.sutunEn], [['sol', 'orta', 'sag'], { sol: 300, sag: 290 }]);
equal(
  'currency alerts',
  [a.kurAlarm.XAU, a.kurAlarm.USD],
  [
    { y: '>', v: 2500, b: 'EUR', u: 'ons' },
    { y: '>', v: 2500, b: 'EUR' },
  ],
);
equal(
  'event styles',
  [a.stil.tur.sinav, a.stil.ev.event9],
  [
    { c: '#112233', i: '★' },
    { c: '#445566', i: '' },
  ],
);
equal('PIN', [Object.keys(a.pin), a.pin.oz.length], [['tuz', 'oz'], 64]);
equal(
  'what 1.2.5 does not know stays',
  [out.futureField, a.futureSetting],
  ['kept as is', { ad: 'ad', dil: ['gun', null, 5] }],
);
// going back to 1.2.5: it reads the same data, and this version reads it again
equal('1.2.5 keeps everything', normal125(JSON.parse(JSON.stringify(out))), out);
equal('and back', R.toStored(R.normal(R.fromStored(JSON.parse(JSON.stringify(out))))), out);
// the check itself: an English name or word is seen
equal(
  'check works',
  strange({ todos: [{ text: 'x', tek: 'day' }], ayar: { kartMin: { saat: 1 }, name: 'x' } }, names),
  ['.todos[0].text', '.todos[0].tek = day', '.ayar.name'],
);
(window as any).fetch = f0;
