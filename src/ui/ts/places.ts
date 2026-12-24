import { $, api, esc, toast } from './core';
import { closeDialog, openWindow, askForm } from './dialog';
import { locked } from './profile';
import { loadWeather, drawWeather, weatherData } from './weather';
import { setting, S, save } from './state';
import { fold } from './search';
import { setters } from './test';
import type { DialogEl, GeoItem, Place, Reply, Weather } from './types';
// Extra weather cities (S.settings.cities, at most 4: {name,region,lat,lon}; older saves: a name string). The card switches between them;
// alerts and the greeting use the main city (weatherData); the clock card and the top line follow the shown city (topPlace). weatherCity / weatherCache are keyed by placeKey.
export let weatherCity = '',
  weatherCache: Record<string, { t: number; v: Weather }> = {},
  weatherLoading = false;
export const setWeatherCity = (v: string) => {
    weatherCity = v;
  },
  setWeatherCache = (v: typeof weatherCache) => {
    weatherCache = v;
  },
  setWeatherLoading = (v: boolean) => {
    weatherLoading = v;
  }; // other modules assign through these (an imported binding is read-only)
// Units: S.settings.units 'c' | 'f'; missing: °F for the US. The labels follow the data's own unit (w.unit from the server).
export const fahrenheit = () => {
  const b = setting('units');
  return b === 'f' || (!b && /-(US|LR|MM)$/i.test(LOC));
};
export const unitQuery = (first?: boolean | number) => (fahrenheit() ? (first ? '?' : '&') + 'unit=f' : '');
export const speedUnit = (w: { unit?: string }) => (w.unit === 'f' ? ' mph' : L(' km/h')),
  rainUnit = (w: { unit?: string }) => (w.unit === 'f' ? ' in' : ' mm');
export const extraCities = () =>
  (Array.isArray(setting('cities')) ? (setting('cities') as (Place | string)[]) : [])
    .map((s) => (typeof s === 'string' ? { name: s } : s))
    .filter((y) => y && typeof y.name === 'string' && y.name.trim())
    .slice(0, 4);
export const placeKey = (y: Place) => (y.lat != null ? y.lat + ',' + y.lon : y.name);
export const placeQuery = (y: Place) =>
  y.lat != null
    ? `lat=${y.lat}&lon=${y.lon}&name=${encodeURIComponent(y.name)}&region=${encodeURIComponent(y.region || '')}`
    : 'city=' + encodeURIComponent(y.name);
export const placeLabel = (y: Place) => y.name + (y.region ? ` (${y.region.replaceAll(', ', ' / ')})` : ''); // "Yeşilova (Tufanbeyli / Adana)": no comma, the city list is comma separated
export const shownWeather = () => (weatherCity && weatherCache[weatherCity]?.v) || weatherData!;
export async function loadOtherWeather(force?: boolean) {
  for (const y of extraCities()) {
    const k = placeKey(y);
    if (!force && weatherCache[k] && Date.now() - weatherCache[k].t < 9e5) continue;
    const r: Reply<Weather> = await api('/api/weather?' + placeQuery(y) + unitQuery());
    if (r.status === 'ok') weatherCache[k] = { t: Date.now(), v: r.data };
  }
  if (!extraCities().some((y) => placeKey(y) === weatherCity)) weatherCity = '';
  drawWeather();
}
// Place picker: several towns share a name (Köyceğiz, Yeşilova…). One result is taken as is; with more the user chooses.
// "Name (region)" narrows the search. Returns {name,region,lat,lon} | {error} | null (cancelled).
export async function choosePlace(text: string) {
  const m = String(text)
      .trim()
      .match(/^(.*?)\s*(?:\((.*)\))?$/),
    name = m![1].trim(),
    parts = (m![2] || '')
      .split('/')
      .map((x) => fold(x.trim()))
      .filter(Boolean);
  if (!name) return null;
  const r = await api('/api/places/search?q=' + encodeURIComponent(name));
  if (r.status !== 'ok') return { error: String(r.status) };
  let l = Array.isArray(r.data) ? r.data : [];
  if (!l.length) return { error: L('Not found: ') + name };
  if (parts.length) {
    const f = l.filter((y) => parts.every((i) => fold(y.region + ', ' + y.country).includes(i)));
    if (f.length) l = f;
  }
  if (l.length === 1) return l[0];
  const v = await askForm(
    `${esc(name)}${L(': which one?')}`,
    [
      {
        label: L('Place'),
        options: Object.fromEntries(l.map((y, i) => [i, [y.name, y.region, y.country].filter(Boolean).join(', ')])),
        v: '0',
      },
    ],
    L('Choose'),
    L('There is more than one place with this name. Choose the right one.'),
    false,
    $('#ask2'),
  );
  return v ? l[+v[0]] : null;
}
// Country → province → district picker: the lists are in the app (GeoNames), the chosen place's coordinates come from the
// weather service by its public id. Returns {name,region,lat,lon} | {error} | null (cancelled).
export async function pickFromLists() {
  if ($('#ask2').open) return null; // a "which one?" question is open (typed into the box, then clicked): answer that first
  const countries = await api('/api/places');
  if (countries.status !== 'ok') return { error: String(countries.status) };
  const regionNames = (() => {
      try {
        return new Intl.DisplayNames([LOC], { type: 'region' });
      } catch {
        return null;
      }
    })(),
    countryName = (k: string) => {
      try {
        return regionNames?.of(k) || k;
      } catch {
        return k;
      }
    };
  const sortByName = (l: GeoItem[]) => l.sort((a: GeoItem, b: GeoItem) => a.name.localeCompare(b.name, LOC)),
    savedCountry = setting('placeCountry') || REGION;
  const d: DialogEl = openWindow(
    `<form class="inner"><h1>${L('Pick from list')}</h1>` +
      [
        ['u', L('Country')],
        ['i', L('Province')],
        ['c', L('District')],
      ]
        .map(([n, name]) => `<label>${name}<select class="in" name="${n}"></select></label>`)
        .join('') +
      `<div class="db"><button class="btn" type="button" data-close>${L('Cancel')}</button><button class="btn primary">${L('Choose')}</button></div></form>`,
    false,
    $('#ask2'),
  );
  const [countrySel, provinceSel, districtSel] = ['u', 'i', 'c'].map((n) =>
      d.querySelector<HTMLSelectElement>(`[name=${n}]`)!,
    ),
    fill = (s: HTMLSelectElement, l: GeoItem[], blank?: string) => {
      s.innerHTML =
        (blank ? `<option value="">${blank}</option>` : '') +
        l
          .map(
            (y: GeoItem) => `<option value="${esc(y.id ?? y.code)}" data-code="${esc(y.code)}">${esc(y.name)}</option>`,
          )
          .join('');
    };
  fill(countrySel, sortByName(countries.data.map((k: string) => ({ code: k, id: k, name: countryName(k) }))));
  countrySel.value = savedCountry;
  if (!countrySel.value) countrySel.selectedIndex = 0;
  let provinceReq = 0,
    districtReq = 0; // only the newest list of each kind is drawn (a slow answer for an earlier choice is dropped)
  const loadDistricts = async () => {
    const k = ++districtReq,
      code = provinceSel.selectedOptions[0]?.dataset.code,
      r = code
        ? await api(`/api/places?country=${encodeURIComponent(countrySel.value)}&province=${encodeURIComponent(code)}`)
        : { data: [] };
    if (k !== districtReq) return;
    const l = Array.isArray(r.data) ? r.data : [];
    fill(districtSel, sortByName(l), '—');
    districtSel.closest('label')!.hidden = !l.length;
  };
  const loadProvinces = async () => {
    const k = ++provinceReq,
      r = await api('/api/places?country=' + encodeURIComponent(countrySel.value));
    if (k !== provinceReq) return;
    fill(provinceSel, sortByName(Array.isArray(r.data) ? r.data : []));
    await loadDistricts();
  };
  countrySel.onchange = loadProvinces;
  provinceSel.onchange = loadDistricts;
  loadProvinces();
  (d.firstChild as HTMLFormElement).onsubmit = (e: Event) => {
    e.preventDefault();
    if (provinceSel.value) closeDialog(d, 'ok');
  };
  const id = await new Promise<string | null>(
    (c) => (d.onDone = (v) => c(v === 'ok' ? districtSel.value || provinceSel.value : null)),
  );
  if (!id) return null;
  S.settings.placeCountry = countrySel.value;
  save();
  const r = await api('/api/places?id=' + encodeURIComponent(id));
  return r.status === 'ok' ? r.data : { error: String(r.status) };
}
// "Pick from list" for the main city (extra: false) or an extra city
export async function pickPlace(extra?: boolean) {
  const y = await pickFromLists();
  if (!y) return;
  if (y.error) return toast(y.error.slice(0, 120));
  return extra ? addExtraCity(y) : savePlace(y);
}
export async function addExtraCity(y: Place) {
  const k = (x: Place) => fold(x.name + '|' + (x.region || '')),
    l = extraCities();
  if (k(y) === k({ name: weatherData?.city || '', region: weatherData?.region }) || l.some((x) => k(x) === k(y)))
    return toast(L('Already in the list: ') + placeLabel(y));
  if (l.length >= 4) return toast(L('Up to 4 cities can be added'));
  S.settings.cities = [
    ...(Array.isArray(setting('cities')) ? (setting('cities') as (Place | string)[]) : []),
    { name: y.name, region: y.region || '', lat: y.lat, lon: y.lon },
  ];
  save();
  await loadOtherWeather(true);
}
// An older save keeps only the city name, and the weather took the first town with it (Köyceğiz → the one in Şırnak, not Muğla):
// ask once which place it is. Offline or cancelled: asked again at the next start.
// Each step goes to hata.log (names only, no coordinates): the question did not show in the real app, these lines say where it stops.
export const placeLog = (m: unknown) => api('/api/log', { message: 'place: ' + String(m).slice(0, 200) });
export async function checkPlace() {
  if (locked) return; // asked after the PIN instead: a dialog opened later would sit on top of the lock screen
  if (S && setting('name') === undefined) return; // first run: the welcome dialog comes; the default city is picked by the sort, asked at the next start
  const c = await api('/api/config');
  if (c.status !== 'ok') return placeLog('config error: ' + c.status);
  if (c.data.located !== false) return;
  placeLog('only a name is saved');
  const y = await choosePlace(c.data.city);
  if (!y) return placeLog('cancelled (dialog closed)');
  if (y.error) return placeLog('error: ' + y.error);
  placeLog('picked ' + [y.name, y.region].filter(Boolean).join(', '));
  const r = await api('/api/config', { place: y });
  placeLog('saved ' + r.status);
  if (r.status === 'ok') await loadWeather();
}
// why any: the text from the settings field, or an array of names/places
export async function saveCities(v: any) {
  const old = extraCities(),
    ok = [],
    missing = [],
    g = new Set([fold(weatherData?.city + '|' + (weatherData?.region || ''))]); // the main city and duplicates are skipped
  for (const t of String(v)
    .split(',')
    .map((x) => x.trim().slice(0, 120))
    .filter(Boolean)) {
    if (ok.length >= 4) break;
    const known = old.find((y) => fold(placeLabel(y)) === fold(t)), // an unchanged entry is kept without asking again, also offline
      y = known || (await choosePlace(t));
    if (!y) continue;
    if (y.error) {
      missing.push(t);
      continue;
    }
    const k = fold(y.name + '|' + (y.region || ''));
    if (g.has(k)) continue;
    g.add(k);
    const s = y.lat != null ? { name: y.name, region: y.region || '', lat: y.lat, lon: y.lon } : y.name;
    if (known) {
      ok.push(s);
      continue;
    } // its weather comes with loadOtherWeather below
    const r: Reply<Weather> = await api('/api/weather?' + placeQuery(y) + unitQuery());
    if (r.status === 'ok') {
      ok.push(s);
      weatherCache[placeKey(y)] = { t: Date.now(), v: r.data };
    } else missing.push(t);
  }
  if (ok.length) S.settings.cities = ok;
  else delete S.settings.cities;
  save();
  loadOtherWeather();
  if (missing.length) toast(L('Could not add: ') + missing.join(', '));
}
export async function saveCity(city: string) {
  if (!city) return;
  const y = await choosePlace(city);
  if (!y) return;
  if (y.error) return toast(y.error.slice(0, 120));
  return savePlace(y);
}
export async function savePlace(y: Place) {
  const r = await api('/api/config', { place: y });
  toast(r.status === 'ok' ? L('Weather city: ') + placeLabel(y) : String(r.status).slice(0, 120));
  if (r.status === 'ok') await loadWeather();
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  weatherCache: (v: typeof weatherCache) => (weatherCache = v),
  weatherCity: (v: string) => (weatherCity = v),
});
