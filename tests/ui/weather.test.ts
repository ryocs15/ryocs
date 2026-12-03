// lang: en
// time: 25000
// Weather cities: place picker for same-name places, saving with coordinates, switching without rebuilding the card
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch,
  requests: any = [];
let cfg: any = null;
const Y = [
  { name: 'Yeşilova', region: 'Burdur', country: 'Türkiye', lat: 37.5, lon: 29.75 },
  { name: 'Yeşilova', region: 'Tufanbeyli, Adana', country: 'Türkiye', lat: 38.2, lon: 36.2 },
];
(window as any).fetch = async (p: any, a: any) => {
  if (p.startsWith('/api/places/search?q=')) {
    requests.push(p);
    const query = decodeURIComponent(p.split('=')[1]);
    const k = query.toLocaleLowerCase('tr');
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
    requests.push(p);
    await wait(120);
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
await wait(300);

// 1.1.14: the region stands next to the city in the card title, so a wrong town shows at a glance
const cityTitle = () => [
  q('.wxName').firstChild?.textContent,
  q('.wxName small')?.textContent ?? null,
  q('.wxName').title,
];
equal('title: city and region', cityTitle(), ['Köyceğiz', 'Muğla', 'Köyceğiz, Muğla']);
{
  const b0 = R.weatherData.region;
  R.weatherData.region = '';
  R.drawWeather();
  equal('title: no region', cityTitle(), ['Köyceğiz', null, 'Köyceğiz']);
  R.weatherData.region = b0;
  R.drawWeather();
}

// two places share a name: the picker asks (in its own dialog)
const is = R.saveCities('Yeşilova, Ankara, Yokyer');
await wait(400);
equal(
  'picker: question',
  [q('#ask2 h1')?.textContent, [...(q('#ask2 select')?.options || [])].map((x) => x.textContent)],
  ['Yeşilova: which one?', ['Yeşilova, Burdur, Türkiye', 'Yeşilova, Tufanbeyli, Adana, Türkiye']],
);
q('#ask2 select').value = '1';
q('#ask2 form').requestSubmit();
await is;
await wait(400);
equal('picker: saved with coordinates', R.S.settings.cities, [
  { name: 'Yeşilova', region: 'Tufanbeyli, Adana', lat: 38.2, lon: 36.2 },
  { name: 'Ankara', region: '', lat: 39.9, lon: 32.8 },
]);
equal('picker: unknown city reported', q('#toast span').textContent, 'Could not add: Yokyer');
equal(
  'card: city buttons',
  [...document.querySelectorAll('#weather .chips button')].map((b) => b.textContent),
  ['Köyceğiz', 'Yeşilova', 'Ankara'],
);
const field = R.extraCities().map(R.placeLabel).join(', ');
equal('settings field shows regions', field, 'Yeşilova (Tufanbeyli / Adana), Ankara');

// saving the same text again asks nothing; "Name (region)" narrows without a question
requests.length = 0;
const once = JSON.stringify(R.S.settings.cities);
await R.saveCities(field);
equal(
  'unchanged entries: no new search',
  [requests.filter((x: any) => x.includes('sehir_ara')).length, JSON.stringify(R.S.settings.cities) === once],
  [0, true],
);
await R.saveCities('Yeşilova (Burdur)');
equal(
  'region hint narrows',
  [R.S.settings.cities, q('#ask2').open],
  [[{ name: 'Yeşilova', region: 'Burdur', lat: 37.5, lon: 29.75 }], false],
);
await R.saveCities('köyceğiz, YEŞİLOVA (burdur), Yeşilova (Burdur)');
equal(
  'main city and duplicates skipped',
  R.S.settings.cities.map((y: any) => y.region),
  ['Burdur'],
);

// older saves keep a plain name
R.S.settings.cities = ['Ankara'];
await R.loadOtherWeather(true);
equal(
  'older save: name string still works',
  [...document.querySelectorAll('#weather .chips button')].map((b) => b.textContent),
  ['Köyceğiz', 'Ankara'],
);

// main city through the picker
const m = R.saveCity('Yeşilova');
await wait(400);
q('#ask2 select').value = '0';
q('#ask2 form').requestSubmit();
await m;
equal('main city saved with its place', cfg, { place: Y[0] });

// switching cities: the card is not rebuilt, one slide-in, no number pop
R.S.settings.animations = true;
R.applySettings();
R.S.settings.cities = [{ name: 'Yeşilova', region: 'Burdur', lat: 37.5, lon: 29.75 }];
R.set({ weatherCache: {} });
R.set({ weatherCity: '' });
await R.loadOtherWeather(true);
await wait(900);
const el = q('#weather'),
  h2 = el.querySelector('h2'),
  seg = el.querySelector('.seg'),
  extra = q('#weatherExtra'),
  body = el.querySelector('.weatherBody');
let pop = 0;
new MutationObserver((l) =>
  l.forEach((x) => {
    if ((x.target as any).classList?.contains('pop')) pop++;
  }),
).observe(el, { subtree: true, attributes: true, attributeFilter: ['class'] });
el.querySelector('.chips [data-hs="37.5,29.75"]').click();
await wait(30);
const slid = (a: any) => a.effect?.getKeyframes?.().some((k: any) => String(k.transform).includes('translateX'));
truthy('switch: body slides in', body.getAnimations().some(slid) && extra.getAnimations().some(slid));
truthy('switch: no strip fade on top', !el.querySelector('.hourly.changed'));
await wait(400);
equal(
  'switch: same card parts',
  [
    h2 === el.querySelector('h2'),
    seg === el.querySelector('.seg'),
    extra === q('#weatherExtra'),
    body === el.querySelector('.weatherBody'),
  ],
  [true, true, true, true],
);
equal(
  'switch: title and pressed button',
  [
    el.querySelector('.wxName').firstChild.textContent,
    [...el.querySelectorAll('.chips button')].map((b) => b.getAttribute('aria-pressed')),
  ],
  ['Yeşilova', ['false', 'true']],
);
equal('switch: no number pop', pop, 0);
// the top line and the clock card follow the shown city at once, with an opacity-only fade (nothing slides there)
truthy('switch: top line follows', q('#daySummary').textContent.includes('Yeşilova 38°'));
truthy(
  'switch: sunrise follows',
  !R.weatherCache['37.5,29.75'].v.daily?.sunrise?.[0] || q('#sunTimes span').title.endsWith(' · Yeşilova'),
);
const n0 = q('#daySummary').getAnimations().length; // headless: the timeline may not advance, so earlier fades can still be listed
el.querySelector('.chips [data-hs=""]').click();
await wait(30);
const fades = q('#daySummary').getAnimations();
equal('switch: top line fades only', [fades.length - n0, fades.some(slid)], [1, false]);
await wait(400);
equal(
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
await wait(1100);
truthy('next ticks: no new fade', q('#daySummary').getAnimations().length <= n1); // older fades may finish meanwhile
// forecast times are the place's own clock
equal(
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
requests.length = 0;
const c2 = el.querySelector('[data-hs="38.2,36.2"]');
c2.click();
await wait(40);
truthy('loading state', c2.classList.contains('loading'));
c2.click();
await wait(400);
equal('after loading', [R.weatherCity, c2.classList.contains('loading'), requests.length], ['38.2,36.2', false, 1]);

// the picker opens above the card settings, which stay open
R.cardSettings('hava');
await wait(300);
const inp = q('#ask [data-a="cities"]');
inp.value = 'Yeşilova (Tufanbeyli / Adana), Yeşilova';
inp.dispatchEvent(new Event('change', { bubbles: true }));
await wait(400);
equal('picker above settings', [q('#ask').open, q('#ask2').open], [true, true]);
q('#ask2 select').value = '0';
q('#ask2 form').requestSubmit();
await wait(900);
equal(
  'settings stay, field updated',
  [q('#ask').open, q('#ask2').open, inp.isConnected, inp.value],
  [true, false, true, 'Yeşilova (Tufanbeyli / Adana), Yeşilova (Burdur)'],
);

// 1.1.6: night icons, another time zone's hours, "rain today" wording
equal(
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
    hourAt = (x: any) => new Date(+n + x * 1e3).toISOString().slice(0, 13);
  w.utc_offset_seconds = -5 * 3600;
  w.city = 'New York';
  w.current.time = hourAt(-5 * 3600 - 7200) + ':00';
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
  await wait(50);
  const first = q('#weather .hourly div:nth-child(2) small').textContent;
  equal(
    "other time zone: strip starts at that city's hour",
    first,
    R.is12h()
      ? String(+hourAt(-5 * 3600 + 7200).slice(11, 13) % 12 || 12) + R.ampm(+hourAt(-5 * 3600 + 7200).slice(11, 13))
      : hourAt(-5 * 3600 + 7200).slice(11, 13),
  );
  truthy('night hours: moon icons', !!q('#weather .hourly svg.hi-moon'));
  truthy('rain wording: today', q('#weather .now .m').textContent.includes('rain today 70'));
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
  await wait(400);
  equal('name-only city: picker asks', q('#ask2 h1')?.textContent, 'Yeşilova: which one?');
  q('#ask2 select').value = '0';
  q('#ask2 form').requestSubmit();
  await k;
  equal('name-only city: saved with coordinates', cfg?.place, {
    name: 'Yeşilova',
    region: 'Burdur',
    country: 'Türkiye',
    lat: 37.5,
    lon: 29.75,
  });
  equal('name-only city: steps logged, no coordinates', log, [
    'place: only a name is saved',
    'place: picked Yeşilova, Burdur',
    'place: saved ok',
  ]);
  g = { city: 'Yeşilova', located: true };
  cfg = null;
  log.length = 0;
  await R.checkPlace();
  equal('saved place: nothing asked', [cfg, q('#ask2').open], [null, false]);
  equal('saved place: nothing logged', log, []);
  log.length = 0;
  R.set({ locked: true });
  await R.checkPlace();
  R.set({ locked: false });
  equal('locked: nothing logged', log, []);
  (window as any).fetch = f1;
}

// the sun theme changes in the first tick of a new minute, even when second 0 was skipped
{
  const transition0 = R.themeTransition,
    t0 = R.S.theme;
  let n = 0;
  R.set({ themeTransition: () => n++ });
  R.S.theme = 'sun';
  const target = R.targetTheme(),
    p0 = R.K.dataset.palette;
  R.K.dataset.palette = target + 'x';
  R.set({ lastMinute: Math.floor(Date.now() / 6e4) - 1 });
  R.tick();
  equal('sun theme: switched on a new minute', n, 1);
  R.tick();
  equal('sun theme: once a minute', n, 1);
  R.set({ themeTransition: transition0 });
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
  equal('locked: city not asked', [n, q('#ask2').open], [0, false]);
}

// an older weather answer that lands late does not replace the newer one (the city was just chosen)
{
  const f1 = window.fetch,
    v0 = R.weatherData;
  let n = 0;
  (window as any).fetch = async (p: any, a: any) => {
    if (p.split('?')[0] !== '/api/weather') return f1(p, a);
    const i = n++;
    await wait(i ? 50 : 400);
    const r = await (await f1('/api/weather')).json();
    r.data = JSON.parse(JSON.stringify(r.data));
    r.data.city = i ? 'Yeni' : 'Eski';
    return { json: async () => r };
  };
  const a1 = R.loadWeather(),
    a2 = R.loadWeather();
  await a1;
  await a2;
  equal('late old answer ignored', R.weatherData.city, 'Yeni');
  (window as any).fetch = f1;
  R.set({ weatherData: v0 });
  R.drawWeather();
}

// first run: the welcome dialog comes, so the city is not asked on top of it (the default city is picked by the sort)
{
  const f1 = window.fetch,
    name0 = R.S.settings.name;
  let n = 0;
  (window as any).fetch = async (p: any, a: any) => {
    if (p === '/api/config') n++;
    return f1(p, a);
  };
  delete R.S.settings.name;
  await R.checkPlace();
  if (name0 !== undefined) R.S.settings.name = name0;
  (window as any).fetch = f1;
  equal('first run: city not asked', [n, q('#ask2').open], [0, false]);
}
