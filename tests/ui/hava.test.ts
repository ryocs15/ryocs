// dil: en
// sure: 25000
// Weather cities: place picker for same-name places, saving with coordinates, switching without rebuilding the card
const { esit, dogru, q, bek } = RT;
const f0 = window.fetch,
  istek: any = [];
let cfg: any = null;
const Y = [
  { name: 'Yeşilova', region: 'Burdur', country: 'Türkiye', lat: 37.5, lon: 29.75 },
  { name: 'Yeşilova', region: 'Tufanbeyli, Adana', country: 'Türkiye', lat: 38.2, lon: 36.2 },
];
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/places/search?q=')) {
    istek.push(p);
    const ad = decodeURIComponent(p.split('=')[1]);
    const k = ad.toLocaleLowerCase('tr');
    return {
      json: async () => ({
        status: 'ok',
        data:
          k === 'yeşilova'
            ? Y
            : k === 'ankara'
              ? [{ name: 'Ankara', region: '', country: 'Türkiye', lat: 39.9, lon: 32.8 }]
              : k === 'köyceğiz'
                ? [{ name: 'Köyceğiz', region: 'Muğla', country: 'Türkiye', lat: 36.97, lon: 28.68 }]
                : [],
      }),
    };
  }
  if (p.startsWith('/api/weather?') && /[?&](lat|city)=/.test(p)) {
    istek.push(p);
    await bek(120);
    const u = new URLSearchParams(p.split('?')[1]);
    const r = await (await f0('/api/weather')).json();
    r.data = JSON.parse(JSON.stringify(r.data));
    r.data.city = u.get('name') || u.get('city');
    r.data.region = u.get('region') || '';
    r.data.current.temperature_2m = +(u.get('lat') as any) || 3;
    return { json: async () => r };
  }
  if (p === '/api/config' && a?.method === 'POST') {
    cfg = JSON.parse(a.body);
    return { json: async () => ({ status: 'ok', data: cfg.place?.name }) };
  }
  if (p === '/api/state' && a?.method === 'POST') return { json: async () => ({ status: 'ok' }) };
  return f0(p, a);
};
await bek(300);

// 1.1.14: the region stands next to the city in the card title, so a wrong town shows at a glance
const adY = () => [q('.wxName').firstChild?.textContent, q('.wxName small')?.textContent ?? null, q('.wxName').title];
esit('title: city and region', adY(), ['Köyceğiz', 'Muğla', 'Köyceğiz, Muğla']);
{
  const b0 = R.weatherData.region;
  R.weatherData.region = '';
  R.drawWeather();
  esit('title: no region', adY(), ['Köyceğiz', null, 'Köyceğiz']);
  R.weatherData.region = b0;
  R.drawWeather();
}

// two places share a name: the picker asks (in its own dialog)
const is = R.saveCities('Yeşilova, Ankara, Yokyer');
await bek(400);
esit(
  'picker: question',
  [q('#ask2 h1')?.textContent, [...(q('#ask2 select')?.options || [])].map((x) => x.textContent)],
  ['Yeşilova: which one?', ['Yeşilova, Burdur, Türkiye', 'Yeşilova, Tufanbeyli, Adana, Türkiye']],
);
q('#ask2 select').value = '1';
q('#ask2 form').requestSubmit();
await is;
await bek(400);
esit('picker: saved with coordinates', R.S.settings.cities, [
  { name: 'Yeşilova', region: 'Tufanbeyli, Adana', lat: 38.2, lon: 36.2 },
  { name: 'Ankara', region: '', lat: 39.9, lon: 32.8 },
]);
esit('picker: unknown city reported', q('#toast span').textContent, 'Could not add: Yokyer');
esit(
  'card: city buttons',
  [...document.querySelectorAll('#weather .chips button')].map((b) => b.textContent),
  ['Köyceğiz', 'Yeşilova', 'Ankara'],
);
const alan = R.extraCities().map(R.placeLabel).join(', ');
esit('settings field shows regions', alan, 'Yeşilova (Tufanbeyli / Adana), Ankara');

// saving the same text again asks nothing; "Name (region)" narrows without a question
istek.length = 0;
const once = JSON.stringify(R.S.settings.cities);
await R.saveCities(alan);
esit(
  'unchanged entries: no new search',
  [istek.filter((x: any) => x.includes('sehir_ara')).length, JSON.stringify(R.S.settings.cities) === once],
  [0, true],
);
await R.saveCities('Yeşilova (Burdur)');
esit(
  'region hint narrows',
  [R.S.settings.cities, q('#ask2').open],
  [[{ name: 'Yeşilova', region: 'Burdur', lat: 37.5, lon: 29.75 }], false],
);
await R.saveCities('köyceğiz, YEŞİLOVA (burdur), Yeşilova (Burdur)');
esit(
  'main city and duplicates skipped',
  R.S.settings.cities.map((y: any) => y.region),
  ['Burdur'],
);

// older saves keep a plain name
R.S.settings.cities = ['Ankara'];
await R.loadOtherWeather(true);
esit(
  'older save: name string still works',
  [...document.querySelectorAll('#weather .chips button')].map((b) => b.textContent),
  ['Köyceğiz', 'Ankara'],
);

// main city through the picker
const m = R.saveCity('Yeşilova');
await bek(400);
q('#ask2 select').value = '0';
q('#ask2 form').requestSubmit();
await m;
esit('main city saved with its place', cfg, { place: Y[0] });

// switching cities: the card is not rebuilt, one slide-in, no number pop
R.S.settings.animations = true;
R.applySettings();
R.S.settings.cities = [{ name: 'Yeşilova', region: 'Burdur', lat: 37.5, lon: 29.75 }];
R.set({ weatherCache: {} });
R.set({ weatherCity: '' });
await R.loadOtherWeather(true);
await bek(900);
const el = q('#weather'),
  h2 = el.querySelector('h2'),
  seg = el.querySelector('.seg'),
  ek = q('#weatherExtra'),
  govde = el.querySelector('.weatherBody');
let pop = 0;
new MutationObserver((l) =>
  l.forEach((x) => {
    if ((x.target as any).classList?.contains('pop')) pop++;
  }),
).observe(el, { subtree: true, attributes: true, attributeFilter: ['class'] });
el.querySelector('.chips [data-hs="37.5,29.75"]').click();
await bek(30);
const kaydi = (a: any) => a.effect?.getKeyframes?.().some((k: any) => String(k.transform).includes('translateX'));
dogru('switch: body slides in', govde.getAnimations().some(kaydi) && ek.getAnimations().some(kaydi));
dogru('switch: no strip fade on top', !el.querySelector('.hourly.changed'));
await bek(400);
esit(
  'switch: same card parts',
  [
    h2 === el.querySelector('h2'),
    seg === el.querySelector('.seg'),
    ek === q('#weatherExtra'),
    govde === el.querySelector('.weatherBody'),
  ],
  [true, true, true, true],
);
esit(
  'switch: title and pressed button',
  [
    el.querySelector('.wxName').firstChild.textContent,
    [...el.querySelectorAll('.chips button')].map((b) => b.getAttribute('aria-pressed')),
  ],
  ['Yeşilova', ['false', 'true']],
);
esit('switch: no number pop', pop, 0);
// the top line and the clock card follow the shown city at once, with an opacity-only fade (nothing slides there)
dogru('switch: top line follows', q('#daySummary').textContent.includes('Yeşilova 38°'));
dogru(
  'switch: sunrise follows',
  !R.weatherCache['37.5,29.75'].v.daily?.sunrise?.[0] || q('#sunTimes span').title.endsWith(' · Yeşilova'),
);
const n0 = q('#daySummary').getAnimations().length; // headless: the timeline may not advance, so earlier fades can still be listed
el.querySelector('.chips [data-hs=""]').click();
await bek(30);
const solma = q('#daySummary').getAnimations();
esit('switch: top line fades only', [solma.length - n0, solma.some(kaydi)], [1, false]);
await bek(400);
esit(
  'switch back',
  [
    el.querySelector('.wxName').firstChild.textContent,
    h2 === el.querySelector('h2'),
    q('#daySummary').textContent.includes('Köyceğiz '),
    q('#clockExtra h3')?.textContent.includes('Köyceğiz') ?? true,
  ],
  ['Köyceğiz', true, true, true],
);
const n1 = q('#daySummary').getAnimations().length;
R.tick();
await bek(1100);
dogru('next ticks: no new fade', q('#daySummary').getAnimations().length <= n1); // older fades may finish meanwhile
// forecast times are the place's own clock
esit(
  'place time → moment',
  [
    R.placeInstant({ utc_offset_seconds: 3600 }, '2026-11-21T08:00').toISOString(),
    +R.placeInstant({}, '2026-11-21T08:00'),
  ],
  ['2026-11-21T07:00:00.000Z', +new Date('2026-11-21T08:00')],
);

// a city not loaded yet: only it is fetched, its button shows loading, extra clicks are ignored
R.S.settings.cities.push({ name: 'Yeşilova', region: 'Tufanbeyli, Adana', lat: 38.2, lon: 36.2 });
delete R.weatherCache['38.2,36.2'];
R.drawWeather();
istek.length = 0;
const c2 = el.querySelector('[data-hs="38.2,36.2"]');
c2.click();
await bek(40);
dogru('loading state', c2.classList.contains('loading'));
c2.click();
await bek(400);
esit('after loading', [R.weatherCity, c2.classList.contains('loading'), istek.length], ['38.2,36.2', false, 1]);

// the picker opens above the card settings, which stay open
R.cardSettings('hava');
await bek(300);
const inp = q('#ask [data-a="cities"]');
inp.value = 'Yeşilova (Tufanbeyli / Adana), Yeşilova';
inp.dispatchEvent(new Event('change', { bubbles: true }));
await bek(400);
esit('picker above settings', [q('#ask').open, q('#ask2').open], [true, true]);
q('#ask2 select').value = '0';
q('#ask2 form').requestSubmit();
await bek(900);
esit(
  'settings stay, field updated',
  [q('#ask').open, q('#ask2').open, inp.isConnected, inp.value],
  [true, false, true, 'Yeşilova (Tufanbeyli / Adana), Yeşilova (Burdur)'],
);

// 1.1.6: night icons, another time zone's hours, "rain today" wording
esit(
  'night: moon for clear and partly cloudy, older data: sun',
  [
    R.weatherKind(0, true),
    R.weatherKind(2, true),
    R.weatherKind(3, true),
    R.weatherKind(0, false),
    R.weatherKind(0, undefined),
  ],
  ['moon', 'moonCloud', 'cloud', 'sun', 'sun'],
);
{
  const w = JSON.parse(JSON.stringify(R.weatherData)),
    n = new Date(),
    saat = (x: any) => new Date(+n + x * 1e3).toISOString().slice(0, 13);
  w.utc_offset_seconds = -5 * 3600;
  w.city = 'New York';
  w.current.time = saat(-5 * 3600 - 7200) + ':00';
  w.current.precipitation = 0;
  w.hourly = {
    time: Array.from(
      { length: 30 },
      (_, k) => new Date(+n + (k - 3) * 36e5 - 5 * 36e5).toISOString().slice(0, 13) + ':00',
    ),
    temperature_2m: Array(30).fill(5),
    precipitation_probability: Array(30).fill(0),
    weather_code: Array(30).fill(0),
    is_day: Array(30).fill(0),
  };
  w.daily.precipitation_probability_max[0] = 70;
  R.weatherCache['ny'] = { t: Date.now(), v: w };
  R.S.settings.cities = [{ name: 'New York', lat: 40.7, lon: -74 }];
  R.set({ weatherCity: 'ny' });
  R.S.settings.threeDayWeather = false;
  R.drawWeather();
  await bek(50);
  const ilk = q('#weather .hourly div:nth-child(2) small').textContent;
  esit(
    "other time zone: strip starts at that city's hour",
    ilk,
    R.is12h()
      ? String(+saat(-5 * 3600 + 7200).slice(11, 13) % 12 || 12) + R.ampm(+saat(-5 * 3600 + 7200).slice(11, 13))
      : saat(-5 * 3600 + 7200).slice(11, 13),
  );
  dogru('night hours: moon icons', !!q('#weather .hourly svg.hi-moon'));
  dogru('rain wording: today', q('#weather .now .m').textContent.includes('rain today 70'));
  R.set({ weatherCity: '' });
  R.drawWeather();
}

// 1.1.14: a city saved by name only (Köyceğiz: Şırnak's came first) is asked once; a saved place is not
{
  const f1 = window.fetch;
  let g = { city: 'Yeşilova', located: false };
  cfg = null;
  const log: any = [];
  R.S.settings.name ??= 'Deneme'; // not the first run
  (window as any).fetch = async (p: any, a: any) =>
    p === '/api/log'
      ? (log.push(JSON.parse(a.body).message), { json: async () => ({ status: 'ok' }) })
      : p === '/api/config' && !a?.method
        ? { json: async () => ({ status: 'ok', data: g }) }
        : f1(p, a);
  const k = R.checkPlace();
  await bek(400);
  esit('name-only city: picker asks', q('#ask2 h1')?.textContent, 'Yeşilova: which one?');
  q('#ask2 select').value = '0';
  q('#ask2 form').requestSubmit();
  await k;
  esit('name-only city: saved with coordinates', cfg?.place, {
    name: 'Yeşilova',
    region: 'Burdur',
    country: 'Türkiye',
    lat: 37.5,
    lon: 29.75,
  });
  esit('name-only city: steps logged, no coordinates', log, [
    'place: only a name is saved',
    'place: picked Yeşilova, Burdur',
    'place: saved ok',
  ]);
  g = { city: 'Yeşilova', located: true };
  cfg = null;
  log.length = 0;
  await R.checkPlace();
  esit('saved place: nothing asked', [cfg, q('#ask2').open], [null, false]);
  esit('saved place: nothing logged', log, []);
  log.length = 0;
  R.set({ locked: true });
  await R.checkPlace();
  R.set({ locked: false });
  esit('locked: nothing logged', log, []);
  (window as any).fetch = f1;
}

// the sun theme changes in the first tick of a new minute, even when second 0 was skipped
{
  const tg = R.themeTransition,
    t0 = R.S.theme;
  let n = 0;
  R.set({ themeTransition: () => n++ });
  R.S.theme = 'sun';
  const hedef = R.targetTheme(),
    p0 = R.K.dataset.palette;
  R.K.dataset.palette = hedef + 'x';
  R.set({ lastMinute: Math.floor(Date.now() / 6e4) - 1 });
  R.tick();
  esit('sun theme: switched on a new minute', n, 1);
  R.tick();
  esit('sun theme: once a minute', n, 1);
  R.set({ themeTransition: tg });
  R.S.theme = t0;
  R.K.dataset.palette = p0;
}

// while locked the city question waits for the PIN (it would open on top of the lock screen)
{
  const f1 = window.fetch;
  let n = 0;
  (window as any).fetch = async (p: any, a: any) => {
    if (p === '/api/config') n++;
    return f1(p, a);
  };
  R.set({ locked: true });
  await R.checkPlace();
  R.set({ locked: false });
  (window as any).fetch = f1;
  esit('locked: city not asked', [n, q('#ask2').open], [0, false]);
}

// an older weather answer that lands late does not replace the newer one (the city was just chosen)
{
  const f1 = window.fetch,
    v0 = R.weatherData;
  let n = 0;
  (window as any).fetch = async (p: any, a: any) => {
    if (p.split('?')[0] !== '/api/weather') return f1(p, a);
    const i = n++;
    await bek(i ? 50 : 400);
    const r = await (await f1('/api/weather')).json();
    r.data = JSON.parse(JSON.stringify(r.data));
    r.data.city = i ? 'Yeni' : 'Eski';
    return { json: async () => r };
  };
  const a1 = R.loadWeather(),
    a2 = R.loadWeather();
  await a1;
  await a2;
  esit('late old answer ignored', R.weatherData.city, 'Yeni');
  (window as any).fetch = f1;
  R.set({ weatherData: v0 });
  R.drawWeather();
}

// first run: the welcome dialog comes, so the city is not asked on top of it (the default city is picked by the sort)
{
  const f1 = window.fetch,
    ad0 = R.S.settings.name;
  let n = 0;
  (window as any).fetch = async (p: any, a: any) => {
    if (p === '/api/config') n++;
    return f1(p, a);
  };
  delete R.S.settings.name;
  await R.checkPlace();
  if (ad0 !== undefined) R.S.settings.name = ad0;
  (window as any).fetch = f1;
  esit('first run: city not asked', [n, q('#ask2').open], [0, false]);
}
