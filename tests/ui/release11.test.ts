// dil: tr
// 1.1: cache in the encrypted file, recovery screen, retry buttons, keyboard resize, moved-event reminder
const { esit, dogru } = RT;
// The cache moves from localStorage (plain text) into onbellek.json once, and is saved there
{
  const f = window.fetch,
    gonder: any = [];
  (window as any).fetch = (p: any, o: any) => {
    if (p === '/api/cache' && o?.body) gonder.push(JSON.parse(o.body));
    return p === '/api/cache' && !o?.body
      ? Promise.resolve({ json: async () => ({ status: 'ok', data: {} }) })
      : f(p, o);
  };
  localStorage.ileri = JSON.stringify([{ id: 'x', summary: 'Eski önbellek', start: { date: '2030-01-01' } }]);
  localStorage.tCache = '[["k",{"items":[]}]]';
  localStorage.bekleyen = '["Hatırlatıcı: çay"]';
  R.set({ heldNotices: [] });
  await R.loadCache();
  esit(
    'moved from localStorage',
    [
      R.upcoming[0]?.summary,
      R.calendarCache.has('k'),
      R.heldNotices,
      localStorage.ileri,
      localStorage.tCache,
      localStorage.bekleyen,
    ],
    ['Eski önbellek', true, ['Hatırlatıcı: çay'], undefined, undefined, undefined],
  );
  await RT.bek(700);
  (window as any).fetch = f;
  esit(
    'written to the encrypted file',
    gonder.at(-1) && [
      gonder.at(-1).ileri[0].summary,
      Array.isArray(gonder.at(-1).tCache),
      Array.isArray(gonder.at(-1).bekleyen),
    ],
    ['Eski önbellek', true, true],
  );
}
// onbellek.json as 1.2.5 writes it: read at the start, and written back with the same names (1.2.5 may read it again)
{
  const f = window.fetch,
    disk = {
      ileri: [{ id: 'x', summary: 'Etkinlik', start: { date: '2030-01-01' } }],
      tCache: [
        [
          'd',
          {
            durum: 'ok',
            veri: {
              items: [{ id: 'a', _t: 'primary' }],
              takvimler: [{ id: 'primary', ad: 'Ana', renk: '#8fb996', yaz: true }],
              eksik_izin: false,
              hatalar: [],
            },
          },
        ],
      ],
      bekleyen: ['not'],
      hava: { t: 1, v: { sehir: 'Muğla', bolge: 'Ege', birim: 'c', dun: 12, kalite: { european_aqi: 20 } } },
      sp: { durum: 'ok', veri: { item: { id: 't9', name: 'Şarkı', artists: [] }, is_playing: false } },
      ad: '',
    };
  let gonder: any = null;
  (window as any).fetch = (p: any, o: any) => {
    if (p !== '/api/cache') return f(p, o);
    if (o?.body) gonder = JSON.parse(o.body);
    return Promise.resolve({ json: async () => ({ status: 'ok', data: o?.body ? null : disk }) });
  };
  R.set({ heldNotices: [], cachedWeather: null, cachedTrack: null, cachedName: '', spLastHtml: '' });
  R.calendarCache.clear();
  await R.loadCache();
  esit(
    'the cache of 1.2.5 is read',
    [
      R.upcoming[0]?.id,
      R.calendarCache.get('d')?.r.data.items[0].id,
      R.calendarCache.get('d')?.r.status,
      R.calendarCache.get('d')?.r.data.calendars[0].name,
      R.cachedTrack?.data.item.id,
      R.heldNotices,
      R.cachedWeather?.v,
    ],
    [
      'x',
      'a',
      'ok',
      'Ana',
      't9',
      ['not'],
      { city: 'Muğla', region: 'Ege', unit: 'c', yesterday: 12, air_quality: { european_aqi: 20 } },
    ],
  );
  await RT.bek(700);
  (window as any).fetch = f;
  esit('and written with the same names', gonder, disk);
  R.set({ heldNotices: [], cachedTrack: null, cachedWeather: null });
  R.calendarCache.clear();
}
// A moved event is reminded again before its new time
{
  const once = [],
    f = window.fetch;
  (window as any).fetch = (p: any, o: any) => {
    if (p === '/api/notify' && o.body.includes('Yaklaşan etkinlik')) once.push(o.body);
    return f(p, o);
  };
  R.S.settings.eventNotices = true;
  R.S.settings.doNotDisturb = false;
  R.S.settings.eveningWeather = false;
  R.S.settings.weatherAlert = false;
  const t = (d: any) => new Date(Date.now() + d).toISOString();
  R.set({
    upcoming: [{ id: 'tasinan', summary: 'Görüşme', start: { dateTime: t(5 * 6e4) }, end: { dateTime: t(36e5) } }],
  });
  R.remind();
  R.remind();
  R.set({
    upcoming: [{ id: 'tasinan', summary: 'Görüşme', start: { dateTime: t(8 * 6e4) }, end: { dateTime: t(36e5) } }],
  });
  R.remind();
  (window as any).fetch = f;
  esit('once per start time', once.length, 2);
}
// No data: a recovery screen with the backups, import and folder
await R.recoverData('Veri dosyası bu Windows hesabında açılamıyor');
esit(
  'recovery screen',
  [...document.querySelectorAll('#recover [data-k]')].map((b) => b.dataset.k).filter((k) => k !== 'backup'),
  ['folder', 'import'],
);
R.closeDialog(R.$('#ask'));
await RT.bek(800);
// Retry button on a failed card
R.set({ rates: null });
R.set({ ratesError: true });
R.setCardOpen('kur', true);
R.drawRates();
dogru('retry on rates error', R.$('#rates button[onclick="refreshAll()"]'));
// Alt+Shift+↑ on a focused card makes it taller (the weight drag-resizing uses)
{
  const el = [...document.querySelectorAll('main [data-card] button')].find((b) => b.offsetParent && !b.disabled);
  const k = R.cardName(el.closest('[data-card]'));
  el.focus();
  dogru('focused', document.activeElement === el);
  const once = R.sizeWeight(k);
  dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, shiftKey: true }));
  esit('keyboard resize', +(R.sizeWeight(k) - once).toFixed(2), 0.25);
}
// OneDrive: the password button only with sync on; the state text says whether the copy is encrypted
R.showSync({ status: 'ok', data: { status: 'ok', on: true, folder: 'D:\\OD', password: false } });
esit(
  'unencrypted copy is mentioned',
  [R.$('#setSyncPassword').hidden, /şifresiz/.test(R.$('#setSyncStatus').textContent)],
  [false, true],
);
R.showSync({ status: 'ok', data: { status: 'password', on: true, folder: 'D:\\OD', password: false } });
dogru('asks for the password', /parolayı gir/.test(R.$('#setSyncStatus').textContent));
for (const [durum, metin] of [
  ['off', 'kapalı · D:\\OD'],
  ['updated', 'açık · D:\\OD'],
  ['remote_newer', 'daha yeni'],
  ['unreadable', 'okunamıyor'],
  ['no_folder', 'bulunamadı'],
  ['conflict', 'bekliyor'],
])
  (R.showSync({ status: 'ok', data: { status: durum, on: true, folder: 'D:\\OD', password: true } }),
    dogru('OneDrive state: ' + durum, R.$('#setSyncStatus').textContent.includes(metin)));
dogru('conflict: solve button', !R.$('#setSyncSolve').hidden);
// conflict: this computer's data is kept
{
  const f = window.fetch;
  let govde: any = null;
  (window as any).fetch = (p: any, o: any) => {
    if (p !== '/api/sync') return f(p, o);
    govde = JSON.parse(o.body);
    return Promise.resolve({
      json: async () => ({ status: 'ok', data: { status: 'ok', on: true, folder: 'D:\\OD' } }),
    });
  };
  R.askSyncConflict();
  R.$('#ask [data-es="local"]').click();
  await RT.bek(300);
  (window as any).fetch = f;
  esit('conflict: keeps this one', [govde, R.$('#setSyncSolve').hidden], [{ keep: 'local' }, true]);
}
// Weather, the last track and the name leave plain localStorage; only sunrise/sunset stays there for the splash screen
{
  const f = window.fetch;
  let gonder: any = null;
  (window as any).fetch = (p: any, o: any) => {
    if (p === '/api/cache' && o?.body) gonder = JSON.parse(o.body);
    return p === '/api/cache' && !o?.body
      ? Promise.resolve({ json: async () => ({ status: 'ok', data: {} }) })
      : f(p, o);
  };
  localStorage.hava = JSON.stringify({
    t: Date.now(),
    v: {
      sehir: 'Köyceğiz',
      latitude: 36.9,
      longitude: 28.6,
      daily: { time: ['2026-11-20'], sunrise: ['2026-11-20T07:00'], sunset: ['2026-11-20T17:00'] },
    },
  });
  localStorage.ad = 'Deneme';
  localStorage.sp = '{"durum":"ok","veri":{"item":{"id":"t1"}}}';
  R.set({ cachedWeather: null, cachedTrack: null, cachedName: '' });
  await R.loadCache();
  await RT.bek(700);
  (window as any).fetch = f;
  esit(
    'moved and removed',
    [
      R.cachedWeather?.v?.city,
      R.cachedTrack?.data?.item?.id,
      R.cachedName,
      localStorage.hava,
      localStorage.ad,
      localStorage.sp,
    ],
    ['Köyceğiz', 't1', 'Deneme', undefined, undefined, undefined],
  );
  esit(
    'written to the encrypted cache',
    [gonder?.hava?.v?.latitude, gonder?.sp?.veri?.item?.id, gonder?.ad],
    [36.9, 't1', 'Deneme'],
  );
  await R.loadWeather(true);
  esit(
    'plain storage: only sunrise/sunset',
    [localStorage.hava, Object.keys(JSON.parse(localStorage.gunes || '{}'))],
    [undefined, ['time', 'sunrise', 'sunset']],
  );
}
