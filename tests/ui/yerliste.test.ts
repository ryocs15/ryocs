// dil: en
// sure: 20000
// Country → province → district picker: lists from /api/places, the coordinates by the place id, saved like a searched place
const { esit, dogru, q, bek } = RT;
const f0 = window.fetch;
let cfg: any = null,
  idHata = false;
const IL = [
    { code: '48', id: '304183', name: 'Muğla' },
    { code: '07', id: '323776', name: 'Antalya' },
  ],
  ILCE = [
    { code: '8631961', id: '8631961', name: 'Köyceğiz' },
    { code: '7733242', id: '7733242', name: 'Bodrum' },
  ];
const KY = { name: 'Köyceğiz', region: 'Muğla', country: 'Türkiye', lat: 36.978, lon: 28.724 },
  BD = { name: 'Bodrum', region: 'Muğla', country: 'Türkiye', lat: 37.04, lon: 27.43 };
(window as any).fetch = async (p: any, a: any) => {
  const ok = (v: any) => ({ json: async () => ({ status: 'ok', data: v }) });
  if (p === '/api/places') return ok(['DE', 'TR']);
  if (p === '/api/places?country=TR') return ok(IL);
  if (p === '/api/places?country=DE') return ok([{ code: '02', id: '2951839', name: 'Bayern' }]);
  if (p === '/api/places?country=TR&province=48') return ok(ILCE);
  if (p.startsWith('/api/places?country=')) return ok([]);
  if (p === '/api/places?id=8631961')
    return idHata ? { json: async () => ({ status: 'Could not reach the server' }) } : ok(KY);
  if (p === '/api/places?id=7733242') return ok(BD);
  if (p === '/api/places?id=323776')
    return ok({ name: 'Antalya', region: '', country: 'Türkiye', lat: 36.9, lon: 30.7 });
  if (p === '/api/config' && a?.method === 'POST') {
    cfg = JSON.parse(a.body);
    return ok(null);
  }
  if (p.startsWith('/api/weather?')) return f0('/api/weather');
  if (p === '/api/state' && a?.method === 'POST') return ok(null);
  return f0(p, a);
};
await bek(300);
const sec = (n: any, v: any) => {
  const s = q(`#ask2 [name=${n}]`);
  s.value = v;
  s.dispatchEvent(new Event('change'));
};
const secenek = (n: any) => [...q(`#ask2 [name=${n}]`).options].map((o) => o.textContent);

// main city: Türkiye is the default, provinces sorted, districts after a province
let p = R.pickPlace(false);
await bek(300);
esit(
  'picker: Türkiye default',
  [q('#ask2 [name=u]').value, /^(Turkey|Türkiye)$/.test(q('#ask2 [name=u]').selectedOptions[0].textContent)],
  ['TR', true],
);
esit('picker: provinces sorted', secenek('i'), ['Antalya', 'Muğla']);
sec('i', '304183');
await bek(200);
esit('picker: districts of the province', secenek('c'), ['—', 'Bodrum', 'Köyceğiz']);
sec('c', '8631961');
q('#ask2 form').requestSubmit();
await p;
esit('picker: main city saved', cfg?.place, KY);

// the province alone is enough (no district chosen)
cfg = null;
p = R.pickPlace(false);
await bek(300);
sec('i', '323776');
await bek(200);
q('#ask2 form').requestSubmit();
await p;
esit('picker: province alone', cfg?.place?.name, 'Antalya');

// a country without districts: the district row hides
p = R.pickPlace(false);
await bek(300);
sec('u', 'DE');
await bek(300);
esit(
  'picker: no districts, row hidden',
  [secenek('i'), q('#ask2 [name=c]').closest('label').hidden],
  [['Bayern'], true],
);
q('#ask2 [data-kapat]').click();
await p;
esit(
  'picker: cancel saves nothing, country remembered',
  [cfg?.place?.name, R.setting('placeCountry')],
  ['Antalya', 'TR'],
);

// no network for the coordinates: nothing saved, a message
cfg = null;
idHata = true;
p = R.pickPlace(false);
await bek(300);
sec('i', '304183');
await bek(200);
sec('c', '8631961');
q('#ask2 form').requestSubmit();
await p;
esit('picker: no network', [cfg, q('#toast span')?.textContent], [null, 'Could not reach the server']);
idHata = false;

// extra cities: added once, not the main city, up to 4
R.S.settings.cities = [];
await R.addExtraCity(BD);
await R.addExtraCity(BD);
esit('extra city added once', R.S.settings.cities, [{ name: 'Bodrum', region: 'Muğla', lat: 37.04, lon: 27.43 }]);
R.S.settings.cities = [];
await R.addExtraCity(KY); // the demo's main city is Köyceğiz, Muğla
esit('main city not added as extra', R.S.settings.cities, []);
R.S.settings.cities = ['A', 'B', 'C', 'D'];
await R.addExtraCity(BD);
esit('extra cities: up to 4', R.S.settings.cities.length, 4);

// the button in the weather card settings
R.S.settings.cities = [];
R.cardSettings('hava');
await bek(300);
dogru('card settings: list buttons', !!q('#ask [data-liste="city"]') && !!q('#ask [data-liste="cities"]'));
q('#ask [data-liste="cities"]').click();
await bek(300);
sec('i', '304183');
await bek(200);
sec('c', '7733242');
q('#ask2 form').requestSubmit();
await bek(500);
esit(
  'card settings: extra city from the list',
  [R.S.settings.cities.map((y: any) => y.name), q('#ask [data-a="cities"]').value],
  [['Bodrum'], 'Bodrum (Muğla)'],
);

// a "which one?" question is open (typed into the box, then clicked the button): the list does not replace it
{
  const y = R.askForm('Bodrum: which one?', [], 'Choose', '', false, R.$('#ask2'));
  await bek(50);
  const once = q('#ask2').innerHTML;
  const r = await Promise.race([R.pickPlace(false).then(() => 'bitti'), bek(300).then(() => 'bekliyor')]);
  esit('picker: an open question is not replaced', [r, q('#ask2').innerHTML === once], ['bitti', true]);
  q('#ask2 [data-kapat]')?.click();
  await y;
}

// changing the province while the country's province list loads: the lists stay of the same country
{
  const f1 = window.fetch;
  (window as any).fetch = async (p: any, a: any) => {
    if (p === '/api/places?country=DE') await bek(300);
    return f1(p, a);
  };
  const p = R.pickPlace(false);
  await bek(300);
  sec('u', 'DE');
  await bek(20);
  sec('i', '304183');
  await bek(500);
  esit('picker: country and provinces match', [q('#ask2 [name=u]').value, secenek('i')], ['DE', ['Bayern']]);
  q('#ask2 [data-kapat]').click();
  await p;
  (window as any).fetch = f1;
}
