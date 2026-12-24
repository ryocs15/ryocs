// lang: en
// time: 20000
// Country → province → district picker: lists from /api/places, the coordinates by the place id, saved like a searched place
const { equal, truthy, q, wait } = RT;
const f0 = window.fetch;
let cfg: any = null,
  idFails = false;
const PROVINCES = [
    { code: '48', id: '304183', name: 'Muğla' },
    { code: '07', id: '323776', name: 'Antalya' },
  ],
  DISTRICTS = [
    { code: '8631961', id: '8631961', name: 'Köyceğiz' },
    { code: '7733242', id: '7733242', name: 'Bodrum' },
  ];
const KY = { name: 'Köyceğiz', region: 'Muğla', country: 'Türkiye', lat: 36.978, lon: 28.724 },
  BD = { name: 'Bodrum', region: 'Muğla', country: 'Türkiye', lat: 37.04, lon: 27.43 };
(window as any).fetch = async (p: any, a: any) => {
  const ok = (v: any) => ({ json: async () => ({ status: 'ok', data: v }) });
  if (p === '/api/places') return ok(['DE', 'TR', REGION]);
  if (p === '/api/places?country=TR') return ok(PROVINCES);
  if (p === '/api/places?country=DE') return ok([{ code: '02', id: '2951839', name: 'Bayern' }]);
  if (p === '/api/places?country=TR&province=48') return ok(DISTRICTS);
  if (p.startsWith('/api/places?country=')) return ok([]);
  if (p === '/api/places?id=8631961')
    return idFails ? { json: async () => ({ status: 'Could not reach the server' }) } : ok(KY);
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
await wait(300);
const pick = (n: any, v: any) => {
  const s = q(`#ask2 [name=${n}]`);
  s.value = v;
  s.dispatchEvent(new Event('change'));
};
const options = (n: any) => [...q(`#ask2 [name=${n}]`).options].map((o) => o.textContent);

// the first time: the country of this PC
delete R.S.settings.placeCountry;
let p = R.pickPlace(false);
await wait(300);
equal('picker: starts on this country', q('#ask2 [name=u]').value, REGION);
R.closeDialog(q('#ask2'));
await p;

// main city: the country chosen last, provinces sorted, districts after a province
R.S.settings.placeCountry = 'TR';
p = R.pickPlace(false);
await wait(300);
equal(
  'picker: the last country',
  [q('#ask2 [name=u]').value, /^(Turkey|Türkiye)$/.test(q('#ask2 [name=u]').selectedOptions[0].textContent)],
  ['TR', true],
);
equal('picker: provinces sorted', options('i'), ['Antalya', 'Muğla']);
pick('i', '304183');
await wait(200);
equal('picker: districts of the province', options('c'), ['—', 'Bodrum', 'Köyceğiz']);
pick('c', '8631961');
q('#ask2 form').requestSubmit();
await p;
equal('picker: main city saved', cfg?.place, KY);

// the province alone is enough (no district chosen)
cfg = null;
p = R.pickPlace(false);
await wait(300);
pick('i', '323776');
await wait(200);
q('#ask2 form').requestSubmit();
await p;
equal('picker: province alone', cfg?.place?.name, 'Antalya');

// a country without districts: the district row hides
p = R.pickPlace(false);
await wait(300);
pick('u', 'DE');
await wait(300);
equal(
  'picker: no districts, row hidden',
  [options('i'), q('#ask2 [name=c]').closest('label').hidden],
  [['Bayern'], true],
);
q('#ask2 [data-close]').click();
await p;
equal(
  'picker: cancel saves nothing, country remembered',
  [cfg?.place?.name, R.setting('placeCountry')],
  ['Antalya', 'TR'],
);

// no network for the coordinates: nothing saved, a message
cfg = null;
idFails = true;
p = R.pickPlace(false);
await wait(300);
pick('i', '304183');
await wait(200);
pick('c', '8631961');
q('#ask2 form').requestSubmit();
await p;
equal('picker: no network', [cfg, q('#toast span')?.textContent], [null, 'Could not reach the server']);
idFails = false;

// extra cities: added once, not the main city, up to 4
R.S.settings.cities = [];
await R.addExtraCity(BD);
await R.addExtraCity(BD);
equal('extra city added once', R.S.settings.cities, [{ name: 'Bodrum', region: 'Muğla', lat: 37.04, lon: 27.43 }]);
R.S.settings.cities = [];
await R.addExtraCity(KY); // the demo's main city is Köyceğiz, Muğla
equal('main city not added as extra', R.S.settings.cities, []);
R.S.settings.cities = ['A', 'B', 'C', 'D'];
await R.addExtraCity(BD);
equal('extra cities: up to 4', R.S.settings.cities.length, 4);

// the button in the weather card settings
R.S.settings.cities = [];
R.cardSettings('hava');
await wait(300);
truthy('card settings: list buttons', !!q('#ask [data-list="city"]') && !!q('#ask [data-list="cities"]'));
q('#ask [data-list="cities"]').click();
await wait(300);
pick('i', '304183');
await wait(200);
pick('c', '7733242');
q('#ask2 form').requestSubmit();
await wait(500);
equal(
  'card settings: extra city from the list',
  [R.S.settings.cities.map((y: any) => y.name), q('#ask [data-a="cities"]').value],
  [['Bodrum'], 'Bodrum (Muğla)'],
);

// a "which one?" question is open (typed into the box, then clicked the button): the list does not replace it
{
  const y = R.askForm('Bodrum: which one?', [], 'Choose', '', false, R.$('#ask2'));
  await wait(50);
  const once = q('#ask2').innerHTML;
  const r = await Promise.race([R.pickPlace(false).then(() => 'bitti'), wait(300).then(() => 'bekliyor')]);
  equal('picker: an open question is not replaced', [r, q('#ask2').innerHTML === once], ['bitti', true]);
  q('#ask2 [data-close]')?.click();
  await y;
}

// changing the province while the country's province list loads: the lists stay of the same country
{
  const f1 = window.fetch;
  (window as any).fetch = async (p: any, a: any) => {
    if (p === '/api/places?country=DE') await wait(300);
    return f1(p, a);
  };
  const p = R.pickPlace(false);
  await wait(300);
  pick('u', 'DE');
  await wait(20);
  pick('i', '304183');
  await wait(500);
  equal('picker: country and provinces match', [q('#ask2 [name=u]').value, options('i')], ['DE', ['Bayern']]);
  q('#ask2 [data-close]').click();
  await p;
  (window as any).fetch = f1;
}
