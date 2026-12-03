// lang: tr
// Rate alert (one-shot notification when the target is crossed) and clipboard row → task / note
const { equal, truthy, q } = RT;
const xml = (v: any) =>
  `<Tarih_Date Tarih="19.11.2026"><Currency CurrencyCode="USD"><Unit>1</Unit><ForexBuying>${v}</ForexBuying><ForexSelling>${v}</ForexSelling><BanknoteSelling>${v}</BanknoteSelling></Currency>` +
  `<Currency CurrencyCode="EUR"><Unit>1</Unit><ForexBuying>46</ForexBuying><ForexSelling>46</ForexSelling><BanknoteSelling>46</BanknoteSelling></Currency></Tarih_Date>`;
const sent = [],
  f0 = window.fetch;
(window as any).fetch = async (p: any, a: any) => {
  if (p === '/api/notify') {
    sent.push(a.body);
    return { json: async () => ({ status: 'ok' }) };
  }
  return f0(p, a);
};
R.focusRound.mod = '';
R.S.settings.currencies = 'USD, EUR';
R.S.settings.rateType = '';
delete R.S.settings.rateAlarms;
R.set({ rates: R.parseTcmb(xml('40.00'), 3000, null) });
R.set({ ratesError: false });
R.drawRates();
truthy('rows carry their code', !!q('#rates [data-c="USD"]') && !!q('#rates [data-c="EUR"]'));
R.S.settings.rateAlarms = { USD: { when: '>', v: 41, base: 'TRY' } };
R.drawRates();
truthy(
  'bell on the row with an alert',
  !!q('#rates [data-c="USD"] .rateAlert') && !q('#rates [data-c="EUR"] .rateAlert'),
);
equal('not crossed: no notification', sent.length, 0);
R.set({ rates: R.parseTcmb(xml('41.20'), 3000, null) });
R.drawRates();
equal('crossed: one notification', sent.length, 1);
truthy('alert removed after firing', !R.setting('rateAlarms').USD && !q('#rates .rateAlert'));
R.drawRates();
equal('fires only once', sent.length, 1);
R.S.settings.rateAlarms = { EUR: { when: '<', v: 45, base: 'TRY' } };
R.drawRates();
equal('below target not reached', sent.length, 1);
equal('current rate for the dialog', R.rateOf('USD'), 41.2);
// an alert set in another home currency does not fire and is kept
R.S.settings.rateAlarms = { USD: { when: '<', v: 50, base: 'EUR' } };
R.drawRates();
truthy(
  'other home currency: no bell, no notification, kept',
  !q('#rates .rateAlert') && sent.length === 1 && !!R.setting('rateAlarms').USD,
);
// alerts from a damaged or edited copy are ignored, nothing reaches the HTML unescaped
R.S.settings.rateAlarms = { USD: { when: '"><img src=x onerror=alert(1)>', v: 1 }, EUR: { when: '>', v: '<b>x</b>' } };
R.drawRates();
truthy('bad alerts ignored', !q('#rates .rateAlert') && !q('#rates img') && !q('#rates b b'));
// replacing all data: no autosave during the request; on failure the data stays
{
  const f1 = window.fetch,
    before = R.S;
  let during;
  (window as any).fetch = async (p: any, a: any) => {
    if (p === '/api/backups/restore') {
      during = R.S;
      return { json: async () => ({ status: 'hata' }) };
    }
    return f1(p, a);
  };
  await R.replaceData('/api/backups/restore', { name: 'x' });
  (window as any).fetch = f1;
  truthy('S empty during the request', during === null);
  truthy('S back after a failure', R.S === before);
}
// a rate that is not available: no dialog, so no alert with a guessed direction
await R.editRateAlarm('XYZ');
truthy('unknown rate: no alert dialog', !q('#ask').textContent.includes('XYZ'));
// clipboard row → task / note
R.drawClipboard({ status: 'ok', data: { list: ['Faturayı öde\nikinci satır', 'x'] } });
const n0 = R.S.todos.length,
  b = q('#clips [data-p="0"]');
b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
const m = [...document.querySelectorAll('#menu button')];
equal(
  'menu items',
  m.map((x) => x.textContent),
  ['Sabitle', 'Sil', 'Görev olarak ekle', 'Nota ekle', 'Kart'],
);
m[2].click();
equal(
  'task added from the first line',
  R.S.todos.slice(n0).map((t: any) => t.text),
  ['Faturayı öde'],
);
const note = R.S.noteList[R.S.activeNote],
  once = note.text;
b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, clientX: 10, clientY: 10 }));
document.querySelectorAll('#menu button')[3].click();
truthy('appended to the current note', note.text.startsWith(once) && note.text.endsWith('Faturayı öde\nikinci satır'));
(window as any).fetch = f0;
// damaged entries in a loaded or imported file: the panel still draws
{
  const before = R.S;
  const n = R.normal(
    R.fromStored({
      links: [null, { u: 'https://a' }, { a: 'A', u: 'https://a' }],
      uygulamalar: [null, { ad: 'x' }, { ad: 'B', yol: 'C:/b.exe' }],
      aliskanlik: [null, {}, { ad: 'H' }],
    }),
  );
  equal(
    'damaged links, apps and habits are dropped',
    [n.links, n.apps, n.habits],
    [[{ name: 'A', url: 'https://a' }], [{ name: 'B', path: 'C:/b.exe' }], [{ name: 'H' }]],
  );
  R.set({
    S: R.normal(R.fromStored({ todos: [null, { t: 'ok' }, { d: true }], notlar: [{ ad: 'x' }, null, { metin: 'm' }] })),
  });
  let h = '';
  try {
    R.drawTasks();
    R.drawNotes();
  } catch (e) {
    h = String(e);
  }
  equal('damaged entries do not crash', h, '');
  equal(
    'tasks without text dropped',
    R.S.todos.map((t: any) => t.text),
    ['ok'],
  );
  equal(
    'notes get text and a name',
    R.S.noteList.map((n: any) => [n.name, n.text]),
    [
      ['x', ''],
      ['Not', 'm'],
    ],
  );
  R.set({ S: before });
  R.drawTasks();
  R.drawNotes();
}
// one-click update: saves first, then asks Rust to install; never opens a web page; a failure is shown and can be retried
{
  const f1 = window.fetch,
    paths: any = [];
  let reply = { status: 'ok', data: '9.9.9' };
  (window as any).fetch = async (p: any, a: any) => {
    paths.push(p);
    if (p === '/api/update/install' || (p === '/api/state' && a?.method === 'POST'))
      return { json: async () => (p === '/api/update/install' ? reply : { status: 'ok' }) };
    return f1(p, a);
  };
  reply = { status: 'HTTP 404' } as any;
  await R.installUpdate();
  truthy('failure shown', q('#setUpdateStatus').textContent.includes('HTTP 404'));
  reply = { status: 'ok', data: '9.9.9' };
  await R.installUpdate();
  (window as any).fetch = f1;
  const i = paths.lastIndexOf('/api/update/install');
  truthy('saved before installing', paths.slice(0, i).includes('/api/state'));
  truthy('no web page opened', !paths.includes('/api/open'));
  truthy(
    'second click while installing does nothing',
    (await R.installUpdate(), paths.filter((p: any) => p === '/api/update/install').length === 2),
  );
}
// settings: notifications in one place, the new switches use the same keys as the card settings; PIN under privacy
R.openSettings();
await RT.wait(200);
q('.settingsNav [data-b="bildirim"]').click();
await RT.wait(50);
truthy(
  'notification switches together',
  ['setEventNotify', 'setWeatherAlert', 'setSummary', 'setQuiet'].every((i) => !!q('#' + i).offsetParent),
);
q('#setWeatherAlert').click();
q('#setQuiet').click();
equal('switches write the card keys', [R.setting('weatherAlert'), R.setting('doNotDisturb')], [false, false]);
q('#setWeatherAlert').click();
q('#setQuiet').click();
equal('and back', [R.setting('weatherAlert'), R.setting('doNotDisturb')], [true, true]);
truthy('PIN and encryption under privacy', q('#setPin').closest('.settingsPart').dataset.b === 'gizlilik');
q('#settings [data-close]').click();
await RT.wait(300);
// hidden in the tray: the background pattern and the Spotify bars stop drawing
R.S.settings.background = '';
R.applySettings();
R.hiddenChanged(true);
equal('hidden: background paused', getComputedStyle(q('#backdrop i')).animationPlayState, 'paused');
R.hiddenChanged(false);
// an update never runs after a failed save (the installer closes RYOCS)
{
  const f1 = window.fetch,
    paths: any = [];
  R.set({ updating: false });
  (window as any).fetch = async (p: any, a: any) => {
    paths.push(p);
    if (p === '/api/state' && a?.method === 'POST') return { json: async () => ({ status: 'disk dolu' }) };
    if (p === '/api/update/install') return { json: async () => ({ status: 'ok' }) };
    return f1(p, a);
  };
  await R.installUpdate();
  (window as any).fetch = f1;
  truthy(
    'failed save: no install',
    !paths.includes('/api/update/install') && q('#setUpdateStatus').textContent.includes('kaydedilemedi'),
  );
  R.set({ updating: false });
}
