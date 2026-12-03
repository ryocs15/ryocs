import { $, api, esc, toast } from './core';
import { kapat, pencere, sor } from './dialog';
import { kilitli } from './profile';
import { hava, havaCiz, havaV } from './weather';
import { setting, S, save } from './state';
import { katla } from './search';
import { setters } from './test';
import type { DialogEl, GeoItem, Place, Reply, Weather } from './types';
// Extra weather cities (S.ayar.sehirler, at most 4: {ad,bolge,lat,lon}; older saves: a name string). The card switches between them;
// alerts and the greeting use the main city (havaV); the clock card and the top line follow the shown city (ustYer). havaSehir / havaC are keyed by yerAnahtar.
export let havaSehir = '',
  havaC: Record<string, { t: number; v: Weather }> = {},
  havaYuk = false;
export const setHavaSehir = (v: string) => {
    havaSehir = v;
  },
  setHavaC = (v: typeof havaC) => {
    havaC = v;
  },
  setHavaYuk = (v: boolean) => {
    havaYuk = v;
  }; // other modules assign through these (an imported binding is read-only)
// Units: S.ayar.birim 'c' | 'f'; missing: °F for the US. The labels follow the data's own unit (w.unit from the server).
export const FAH = () => {
  const b = setting('birim');
  return b === 'f' || (!b && /-(US|LR|MM)$/i.test(LOC));
};
export const birimQ = (ilk?: boolean | number) => (FAH() ? (ilk ? '?' : '&') + 'unit=f' : '');
export const hizB = (w: { unit?: string }) => (w.unit === 'f' ? ' mph' : L(' km/h')),
  yagisB = (w: { unit?: string }) => (w.unit === 'f' ? ' in' : ' mm');
export const sehirler = () =>
  (Array.isArray(setting('sehirler')) ? (setting('sehirler') as (Place | string)[]) : [])
    .map((s) => (typeof s === 'string' ? { ad: s } : s))
    .filter((y) => y && typeof y.ad === 'string' && y.ad.trim())
    .slice(0, 4);
export const yerAnahtar = (y: Place) => (y.lat != null ? y.lat + ',' + y.lon : y.ad);
export const yerSorgu = (y: Place) =>
  y.lat != null
    ? `lat=${y.lat}&lon=${y.lon}&name=${encodeURIComponent(y.ad)}&region=${encodeURIComponent(y.bolge || '')}`
    : 'city=' + encodeURIComponent(y.ad);
export const yerEtiket = (y: Place) => y.ad + (y.bolge ? ` (${y.bolge.replaceAll(', ', ' / ')})` : ''); // "Yeşilova (Tufanbeyli / Adana)": no comma, the city list is comma separated
export const havaGoster = () => (havaSehir && havaC[havaSehir]?.v) || havaV!;
export async function havaDiger(zorla?: boolean) {
  for (const y of sehirler()) {
    const k = yerAnahtar(y);
    if (!zorla && havaC[k] && Date.now() - havaC[k].t < 9e5) continue;
    const r: Reply<Weather> = await api('/api/weather?' + yerSorgu(y) + birimQ());
    if (r.status === 'ok') havaC[k] = { t: Date.now(), v: r.data };
  }
  if (!sehirler().some((y) => yerAnahtar(y) === havaSehir)) havaSehir = '';
  havaCiz();
}
// Place picker: several towns share a name (Köyceğiz, Yeşilova…). One result is taken as is; with more the user chooses.
// "Name (region)" narrows the search. Returns {ad,bolge,lat,lon} | {hata} | null (cancelled).
export async function yerSec(metin: string) {
  const m = String(metin)
      .trim()
      .match(/^(.*?)\s*(?:\((.*)\))?$/),
    ad = m![1].trim(),
    ip = (m![2] || '')
      .split('/')
      .map((x) => katla(x.trim()))
      .filter(Boolean);
  if (!ad) return null;
  const r = await api('/api/places/search?q=' + encodeURIComponent(ad));
  if (r.status !== 'ok') return { hata: String(r.status) };
  let l = Array.isArray(r.data) ? r.data : [];
  if (!l.length) return { hata: L('Not found: ') + ad };
  if (ip.length) {
    const f = l.filter((y) => ip.every((i) => katla(y.bolge + ', ' + y.ulke).includes(i)));
    if (f.length) l = f;
  }
  if (l.length === 1) return l[0];
  const v = await sor(
    `${esc(ad)}${L(': which one?')}`,
    [
      {
        ad: L('Place'),
        secenek: Object.fromEntries(l.map((y, i) => [i, [y.ad, y.bolge, y.ulke].filter(Boolean).join(', ')])),
        v: '0',
      },
    ],
    L('Choose'),
    L('There is more than one place with this name. Choose the right one.'),
    false,
    $('#sor2'),
  );
  return v ? l[+v[0]] : null;
}
// Country → province → district picker: the lists are in the app (GeoNames), the chosen place's coordinates come from the
// weather service by its public id. Returns {ad,bolge,lat,lon} | {hata} | null (cancelled).
export async function konumListe() {
  if ($('#sor2').open) return null; // a "which one?" question is open (typed into the box, then clicked): answer that first
  const ul = await api('/api/places');
  if (ul.status !== 'ok') return { hata: String(ul.status) };
  const dn = (() => {
      try {
        return new Intl.DisplayNames([LOC], { type: 'region' });
      } catch {
        return null;
      }
    })(),
    uAd = (k: string) => {
      try {
        return dn?.of(k) || k;
      } catch {
        return k;
      }
    };
  const sira = (l: GeoItem[]) => l.sort((a: GeoItem, b: GeoItem) => a.name.localeCompare(b.name, LOC)),
    u0 = setting('yerUlke') || 'TR';
  const d: DialogEl = pencere(
    `<form class="ic"><h1>${L('Pick from list')}</h1>` +
      [
        ['u', L('Country')],
        ['i', L('Province')],
        ['c', L('District')],
      ]
        .map(([n, ad]) => `<label>${ad}<select class="in" name="${n}"></select></label>`)
        .join('') +
      `<div class="db"><button class="btn" type="button" data-kapat>${L('Cancel')}</button><button class="btn ana">${L('Choose')}</button></div></form>`,
    false,
    $('#sor2'),
  );
  const [su, si, sc] = ['u', 'i', 'c'].map((n) => d.querySelector<HTMLSelectElement>(`[name=${n}]`)!),
    doldur = (s: HTMLSelectElement, l: GeoItem[], bos?: string) => {
      s.innerHTML =
        (bos ? `<option value="">${bos}</option>` : '') +
        l
          .map(
            (y: GeoItem) => `<option value="${esc(y.id ?? y.code)}" data-kod="${esc(y.code)}">${esc(y.name)}</option>`,
          )
          .join('');
    };
  doldur(su, sira(ul.data.map((k: string) => ({ code: k, id: k, name: uAd(k) }))));
  su.value = u0;
  if (!su.value) su.selectedIndex = 0;
  let ni = 0,
    nc = 0; // only the newest list of each kind is drawn (a slow answer for an earlier choice is dropped)
  const ilceler = async () => {
    const k = ++nc,
      kod = si.selectedOptions[0]?.dataset.kod,
      r = kod
        ? await api(`/api/places?country=${encodeURIComponent(su.value)}&province=${encodeURIComponent(kod)}`)
        : { data: [] };
    if (k !== nc) return;
    const l = Array.isArray(r.data) ? r.data : [];
    doldur(sc, sira(l), '—');
    sc.closest('label')!.hidden = !l.length;
  };
  const iller = async () => {
    const k = ++ni,
      r = await api('/api/places?country=' + encodeURIComponent(su.value));
    if (k !== ni) return;
    doldur(si, sira(Array.isArray(r.data) ? r.data : []));
    await ilceler();
  };
  su.onchange = iller;
  si.onchange = ilceler;
  iller();
  (d.firstChild as HTMLFormElement).onsubmit = (e: Event) => {
    e.preventDefault();
    if (si.value) kapat(d, 'ok');
  };
  const id = await new Promise<string | null>((c) => (d.bitti = (v) => c(v === 'ok' ? sc.value || si.value : null)));
  if (!id) return null;
  S.ayar.yerUlke = su.value;
  save();
  const r = await api('/api/places?id=' + encodeURIComponent(id));
  return r.status === 'ok' ? r.data : { hata: String(r.status) };
}
// "Pick from list" for the main city (ek: false) or an extra city
export async function listedenSec(ek?: boolean) {
  const y = await konumListe();
  if (!y) return;
  if (y.hata) return toast(y.hata.slice(0, 120));
  return ek ? ekSehirEkle(y) : konumKaydet(y);
}
export async function ekSehirEkle(y: Place) {
  const k = (x: Place) => katla(x.ad + '|' + (x.bolge || '')),
    l = sehirler();
  if (k(y) === k({ ad: havaV?.city || '', bolge: havaV?.region }) || l.some((x) => k(x) === k(y)))
    return toast(L('Already in the list: ') + yerEtiket(y));
  if (l.length >= 4) return toast(L('Up to 4 cities can be added'));
  S.ayar.sehirler = [
    ...(Array.isArray(setting('sehirler')) ? (setting('sehirler') as (Place | string)[]) : []),
    { ad: y.ad, bolge: y.bolge || '', lat: y.lat, lon: y.lon },
  ];
  save();
  await havaDiger(true);
}
// An older save keeps only the city name, and the weather took the first town with it (Köyceğiz → the one in Şırnak, not Muğla):
// ask once which place it is. Offline or cancelled: asked again at the next start.
// Each step goes to hata.log (names only, no coordinates): the question did not show in the real app, these lines say where it stops.
export const konumLog = (m: unknown) => api('/api/log', { message: 'place: ' + String(m).slice(0, 200) });
export async function konumDenetle() {
  if (kilitli) return; // asked after the PIN instead: a dialog opened later would sit on top of the lock screen
  if (S && setting('ad') === undefined) return; // first run: the welcome dialog comes; the default city is picked by the sort, asked at the next start
  const c = await api('/api/config');
  if (c.status !== 'ok') return konumLog('config error: ' + c.status);
  if (c.data.located !== false) return;
  konumLog('only a name is saved');
  const y = await yerSec(c.data.city);
  if (!y) return konumLog('cancelled (dialog closed)');
  if (y.hata) return konumLog('error: ' + y.hata);
  konumLog('picked ' + [y.ad, y.bolge].filter(Boolean).join(', '));
  const r = await api('/api/config', { place: y });
  konumLog('saved ' + r.status);
  if (r.status === 'ok') await hava();
}
// why any: the text from the settings field, or an array of names/places
export async function sehirlerKaydet(v: any) {
  const eski = sehirler(),
    ok = [],
    yok = [],
    g = new Set([katla(havaV?.city + '|' + (havaV?.region || ''))]); // the main city and duplicates are skipped
  for (const t of String(v)
    .split(',')
    .map((x) => x.trim().slice(0, 120))
    .filter(Boolean)) {
    if (ok.length >= 4) break;
    const y = eski.find((y) => katla(yerEtiket(y)) === katla(t)) || (await yerSec(t)); // an unchanged entry is kept without asking again
    if (!y) continue;
    if (y.hata) {
      yok.push(t);
      continue;
    }
    const k = katla(y.ad + '|' + (y.bolge || ''));
    if (g.has(k)) continue;
    g.add(k);
    const r: Reply<Weather> = await api('/api/weather?' + yerSorgu(y) + birimQ());
    if (r.status === 'ok') {
      const s = y.lat != null ? { ad: y.ad, bolge: y.bolge || '', lat: y.lat, lon: y.lon } : y.ad;
      ok.push(s);
      havaC[yerAnahtar(y)] = { t: Date.now(), v: r.data };
    } else yok.push(t);
  }
  if (ok.length) S.ayar.sehirler = ok;
  else delete S.ayar.sehirler;
  save();
  havaDiger();
  if (yok.length) toast(L('Could not add: ') + yok.join(', '));
}
export async function sehirKaydet(sehir: string) {
  if (!sehir) return;
  const y = await yerSec(sehir);
  if (!y) return;
  if (y.hata) return toast(y.hata.slice(0, 120));
  return konumKaydet(y);
}
export async function konumKaydet(y: Place) {
  const r = await api('/api/config', { place: y });
  toast(r.status === 'ok' ? L('Weather city: ') + yerEtiket(y) : String(r.status).slice(0, 120));
  if (r.status === 'ok') await hava();
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  havaC: (v: typeof havaC) => (havaC = v),
  havaSehir: (v: string) => (havaSehir = v),
});
