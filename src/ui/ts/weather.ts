import { $, AG_YOK, K, SAAT12, agYok, ampm, api, esc, havaO, onbSakla, saatS, setHavaO, tost } from './core';
import { setUstSon, ustCiz } from './topbar';
import { ekYaz, saatEk, yerSaat } from './extras';
import {
  FAH,
  birimQ,
  havaC,
  havaDiger,
  havaGoster,
  havaSehir,
  havaYuk,
  hizB,
  sehirler,
  setHavaSehir,
  setHavaYuk,
  yagisB,
  yerAnahtar,
  yerEtiket,
  yerSorgu,
} from './places';
import { A, S, kaydet } from './state';
import { sayiPop } from './tasks';
import { setters } from './test';
import type { Weather } from './types';

// Weather (Open-Meteo WMO codes)
export const WMO: Record<number, string> = {
  0: L('Açık', 'Clear'),
  1: L('Az bulutlu', 'Mostly clear'),
  2: L('Parçalı bulutlu', 'Partly cloudy'),
  3: L('Kapalı', 'Overcast'),
  45: L('Sisli', 'Fog'),
  48: L('Kırağılı sis', 'Rime fog'),
  51: L('Hafif çisenti', 'Light drizzle'),
  53: L('Çisenti', 'Drizzle'),
  55: L('Yoğun çisenti', 'Dense drizzle'),
  56: L('Dondurucu çisenti', 'Freezing drizzle'),
  57: L('Dondurucu çisenti', 'Freezing drizzle'),
  61: L('Hafif yağmur', 'Light rain'),
  63: L('Yağmurlu', 'Rain'),
  65: L('Kuvvetli yağmur', 'Heavy rain'),
  66: L('Dondurucu yağmur', 'Freezing rain'),
  67: L('Dondurucu yağmur', 'Freezing rain'),
  71: L('Hafif kar', 'Light snow'),
  73: L('Karlı', 'Snow'),
  75: L('Yoğun kar', 'Heavy snow'),
  77: L('Kar taneleri', 'Snow grains'),
  80: L('Sağanak', 'Showers'),
  81: L('Sağanak', 'Showers'),
  82: L('Kuvvetli sağanak', 'Heavy showers'),
  85: L('Kar sağanağı', 'Snow showers'),
  86: L('Kar sağanağı', 'Snow showers'),
  95: L('Gök gürültülü fırtına', 'Thunderstorm'),
  96: L('Dolu', 'Hail'),
  99: L('Dolu', 'Hail'),
};
// Weather icons (line): WMO code → kind
export const HS = {
  ay: '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/>',
  ayBulut:
    '<path d="M10.6 3.6a4 4 0 0 0 .9 6.9 4 4 0 0 1-5.6-3.6 4 4 0 0 1 4.7-3.3z"/><path d="M8 19.5h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1A3 3 0 0 0 8 19.5z"/>',
  gunes:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  parcali:
    '<path d="M8 3.5v1.5M3.5 8H5M4.8 4.8l1 1M11.2 4.8l-1 1"/><path d="M5.6 10.6A3 3 0 1 1 10.9 7.6"/><path d="M8 19.5h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1A3 3 0 0 0 8 19.5z"/>',
  bulut: '<path d="M7 19h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 19z"/>',
  yagmur:
    '<path d="M7 15.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 15.5z"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>',
  kar: '<path d="M7 15.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 15.5z"/><path d="M8.5 19h.01M12 20.5h.01M15.5 19h.01"/>',
  firtina:
    '<path d="M7 15.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 15.5z"/><path d="M12.5 15.5l-2 3.5h3l-2 3"/>',
  sis: '<path d="M4 9h16M6 13h12M4 17h16"/>',
};
// gece: night (is_day 0): clear and partly cloudy get a moon. Older caches have no is_day: day icons as before.
export const havaTur = (k: number, gece?: boolean) =>
  gece && k <= 2
    ? k === 2
      ? 'ayBulut'
      : 'ay'
    : k === 0
      ? 'gunes'
      : k <= 2
        ? 'parcali'
        : k === 3
          ? 'bulut'
          : k <= 48
            ? 'sis'
            : k >= 95
              ? 'firtina'
              : (k >= 71 && k <= 77) || k === 85 || k === 86
                ? 'kar'
                : 'yagmur';
export const havaIkon = (k: number, gece?: boolean) =>
  `<svg class="hi-${havaTur(k, gece)}" viewBox="0 0 24 24" aria-hidden="true">${HS[havaTur(k, gece)]}</svg>`; // class: animates by kind on hover
export let havaSon = '',
  havaV: Weather | null = null,
  havaDenendi = false;
type HavaCizEx = typeof havaCiz & { k?: string; t?: number }; // havaCiz remembers the last city (k) and temperature (t) on itself
export function havaCiz() {
  if (!havaV) return;
  const w = havaGoster(),
    c = w.current,
    d = w.daily,
    s = w.hourly,
    T = (x: number) => Math.round(x) + '°',
    gun = A('havaGun');
  const yagis = d.precipitation_probability_max?.[0] ?? 0;
  // a day picked in the 7-day list or the 3-day strip (havaSec): its hours replace the strip; it is dropped by itself
  // when another city is shown or the day leaves the forecast. Index 0 (today) is the normal hourly strip.
  const sec = havaSec?.k === havaSehir ? d.time.indexOf(havaSec.g) : -1;
  const hucre = (k: number, et: string) => {
    const y = s.precipitation_probability[k] ?? 0;
    return `<div title="${esc(WMO[s.weather_code[k]] || '')}${y ? L(' · yağış ', ' · rain ') + yz(y) : ''}"><small>${et}</small>${havaIkon(s.weather_code[k], s.is_day?.[k] === 0)}<b>${T(s.temperature_2m[k])}</b><small class="${y >= 50 ? 'yag' : ''}">${y >= 20 ? yz(y) : ' '}</small></div>`;
  };
  const saatEt = (k: number) =>
    SAAT12() ? (+s.time[k].slice(11, 13) % 12 || 12) + ampm(+s.time[k].slice(11, 13)) : s.time[k].slice(11, 13);
  let serit = '';
  const j = sec > 0 && s ? s.time.findIndex((t: string) => t.startsWith(d.time[sec])) : -1;
  if (j >= 0)
    serit =
      '<div class="saatlik gunSaat">' +
      [0, 4, 8, 12, 16, 20]
        .filter((k) => s.time[j + k])
        .map((k) =>
          hucre(
            j + k,
            k ? saatEt(j + k) : new Date(d.time[sec] + 'T00:00').toLocaleDateString(LOC, { weekday: 'short' }),
          ),
        )
        .join('') +
      '</div>';
  else if (gun)
    serit =
      '<div class="saatlik gunluk">' +
      [1, 2, 3]
        .map(
          (i) =>
            `<div data-g7="${i}" role="button" tabindex="0" aria-pressed="false" title="${esc(WMO[d.weather_code[i]] || '')}${L(' · saatlik için tıkla', ' · click for hours')}"><small>${new Date(d.time[i] + 'T00:00').toLocaleDateString(LOC, { weekday: 'short' })}</small>${havaIkon(d.weather_code[i])}<b>${T(d.temperature_2m_max[i])}</b> <small style="display:inline">${T(d.temperature_2m_min[i])}</small></div>`,
        )
        .join('') +
      '</div>';
  else {
    const su = yerSaat(w),
      bas = c.time.slice(0, 13) > su ? c.time.slice(0, 13) : su; // past hours are skipped when drawing from the cache
    const i = s ? s.time.findIndex((t: string) => t.slice(0, 13) >= bas) : -1;
    if (i >= 0)
      serit =
        '<div class="saatlik">' +
        [0, 2, 4, 6, 8, 10]
          .filter((k) => s.time[i + k])
          .map((k) => hucre(i + k, k ? saatEt(i + k) : L('Şimdi', 'Now')))
          .join('') +
        '</div>';
  }
  // the title and the Hourly/3 days buttons stay in place (the sliding indicator flickered when redrawn); only the body changes
  const sl = sehirler(),
    anaY = { ad: havaV.sehir, bolge: havaV.bolge },
    cip = sl.length
      ? `<div class="hvSehir" role="group" aria-label="${L('Şehir', 'City')}">${[null, ...sl]
          .map((y) => {
            const k = y ? yerAnahtar(y) : '';
            return `<button data-hs="${esc(k)}" title="${esc(yerEtiket(y || anaY))}">${esc(y ? havaC[k]?.v?.sehir || y.ad : havaV!.sehir)}</button>`;
          })
          .join('')}</div>`
      : '';
  const bas = `<h2><span class="hvAd"></span>${L('<div class="seg k" role="group" aria-label="Tahmin"><button data-hg="">Saatlik</button><button data-hg="1">3 gün</button></div></h2>', '<div class="seg k" role="group" aria-label="Forecast"><button data-hg="">Hourly</button><button data-hg="1">3 days</button></div></h2>')}${cip}<div class="havaGovde"></div><div class="ek" id="havaEk"></div>`;
  const not = havaNot(w);
  const govde = `<div class="now">${havaIkon(c.weather_code, c.is_day === 0)}<b>${T(c.temperature_2m)}</b><span class="m">${esc(WMO[c.weather_code] || '')}${L(' · hissedilen ', ' · feels like ')}${T(c.apparent_temperature)}${L('<br>rüzgâr ', '<br>wind ')}${Math.round(c.wind_speed_10m)}${hizB(w)}${yagis >= 30 ? L(' · bugün yağış ', ' · rain today ') + yz(yagis) : ''}${not ? `<br><span class="hvNot">${esc(not)}</span>` : ''}</span></div>`;
  const el = $('#hava');
  if (havaSon !== bas || !el.querySelector('.havaGovde')) {
    el.innerHTML = havaSon = bas;
    havaSerit = '';
  }
  for (const b of el.querySelectorAll<HTMLElement>('[data-hg]'))
    b.setAttribute('aria-pressed', j < 0 && !!b.dataset.hg === !!gun);
  for (const b of el.querySelectorAll<HTMLElement>('.hvSehir [data-hs]'))
    b.setAttribute('aria-pressed', b.dataset.hs === havaSehir);
  // another city: the whole body slides in once (no number pop, no separate strip fade on top of it)
  const sira = ['', ...sl.map(yerAnahtar)],
    gecis = (havaCiz as HavaCizEx).k !== undefined && (havaCiz as HavaCizEx).k !== havaSehir,
    yon = Math.sign(sira.indexOf(havaSehir) - sira.indexOf((havaCiz as HavaCizEx).k as string)) || 1;
  (havaCiz as HavaCizEx).k = havaSehir;
  // the region next to the name: a wrong town with the same name shows at a glance (Köyceğiz · Muğla, not Şırnak)
  const ad = el.querySelector<HTMLElement>('.hvAd')!,
    adY = String(w.sehir || ''),
    bY = String(w.bolge || ''),
    adT = [adY, bY].filter(Boolean).join(', ');
  if (ad.title !== adT || ad.textContent !== adY + bY) {
    ad.title = adT;
    ad.innerHTML = esc(adY) + (bY ? `<small>${esc(bY)}</small>` : '');
  }
  const g = el.querySelector<HTMLElement>('.havaGovde')!;
  if (g.dataset.now !== govde) {
    g.dataset.now = govde;
    g.querySelector('.now')?.remove();
    g.insertAdjacentHTML('afterbegin', govde);
    const t = Math.round(c.temperature_2m);
    if (!gecis && (havaCiz as HavaCizEx).t !== undefined && (havaCiz as HavaCizEx).t !== t)
      sayiPop(g.querySelector('.now b'));
    (havaCiz as HavaCizEx).t = t;
  }
  if (serit !== havaSerit) {
    // fade in softly when the strip changes
    const eski = havaSerit;
    havaSerit = serit;
    g.querySelector('.saatlik')?.remove();
    g.insertAdjacentHTML('beforeend', serit);
    if (eski && !gecis) g.querySelector('.saatlik')?.classList.add('degisti');
  }
  // the clock card and the top line follow the shown city at once, fading in with the card (opacity only: nothing moves or jumps)
  const ust = [$('#gunOzet'), $('#gunes'), $('#saatEk')],
    once = ust.map((x) => x?.innerHTML);
  ekYaz('#havaEk', havaEk(w));
  saatEk();
  if (gecis) {
    setUstSon('');
    ustCiz();
  }
  if (gecis && K.dataset.anim !== 'off') {
    for (const x of [ad, g, el.querySelector('#havaEk')])
      x?.animate(
        [
          { opacity: 0, transform: `translateX(${yon * 14}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, easing: 'cubic-bezier(.2,.7,.3,1)' },
      );
    ust.forEach(
      (x, i) =>
        x &&
        x.innerHTML !== once[i] &&
        x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' }),
    );
  }
}
// One line under the current weather: when rain starts or stops (next 12 hours) and the difference from yesterday at this hour.
export function havaNot(w: Weather) {
  const c = w.current,
    s = w.hourly,
    p = [],
    yag = (k: number) =>
      (s.precipitation_probability[k] ?? 0) >= 50 && /yagmur|kar|firtina/.test(havaTur(s.weather_code[k]));
  const i = s?.time ? s.time.findIndex((t: string) => t.slice(0, 13) >= yerSaat(w)) : -1;
  if (i >= 0) {
    const simdi = c.precipitation > 0;
    // not raining yet but likely within this hour: "soon"; a stop is looked for from the next hour on
    for (let k = simdi ? i + 1 : i; k < Math.min(s.time.length, i + 13); k++) {
      if (simdi ? (s.precipitation_probability[k] ?? 0) < 30 : yag(k)) {
        const sa = k === i ? null : saatS(s.time[k].slice(11, 16)),
          kar = havaTur(s.weather_code[k]) === 'kar';
        p.push(
          simdi
            ? Lf('Yağış {0} civarı diniyor', 'Rain stops around {0}', sa)
            : !sa
              ? kar
                ? L('Kar yakında başlıyor', 'Snow starting soon')
                : L('Yağmur yakında başlıyor', 'Rain starting soon')
              : kar
                ? Lf('Kar {0} civarı başlıyor', 'Snow starts around {0}', sa)
                : Lf('Yağmur {0} civarı başlıyor', 'Rain starts around {0}', sa),
        );
        break;
      }
    }
  }
  if (typeof w.dun === 'number') {
    const f = Math.round(c.temperature_2m - w.dun),
      a = Math.abs(f);
    p.push(
      !f
        ? L('Dünle aynı', 'Same as yesterday')
        : f > 0
          ? Lf('Dünden {0}° daha sıcak', '{0}° warmer than yesterday', a)
          : Lf('Dünden {0}° daha soğuk', '{0}° colder than yesterday', a),
    );
  }
  return p.join(' · ');
}
// European air quality index: 0–20 good … over 100 extremely poor
export const aqiAd = (v: number) =>
  v <= 20
    ? L('İyi', 'Good')
    : v <= 40
      ? L('Makul', 'Fair')
      : v <= 60
        ? L('Orta', 'Moderate')
        : v <= 80
          ? L('Kötü', 'Poor')
          : v <= 100
            ? L('Çok kötü', 'Very poor')
            : L('Aşırı kötü', 'Extremely poor');
export const POLEN: Record<string, string> = {
  alder_pollen: L('kızılağaç', 'alder'),
  birch_pollen: L('huş', 'birch'),
  grass_pollen: L('çimen', 'grass'),
  mugwort_pollen: L('pelin', 'mugwort'),
  olive_pollen: L('zeytin', 'olive'),
  ragweed_pollen: L('ambrozya', 'ragweed'),
};
// the strongest pollen (grains/m³); null outside Europe or the season
// shortcut: one rough scale for every plant (<10 low, <50 moderate, high); per-plant limits if users ask for more precision
export function polen(k: Record<string, number> | null | undefined) {
  const [a, v] = (Object.keys(POLEN)
    .map((x): [string, number] => [x, k?.[x] as number])
    .filter(([, v]) => v >= 1)
    .sort((x, y) => y[1] - x[1])[0] || []) as [string, number];
  return a
    ? { ad: POLEN[a], sev: v < 10 ? L('düşük', 'low') : v < 50 ? L('orta', 'moderate') : L('yüksek', 'high'), v }
    : null;
}
export function havaKalite(k: Weather['kalite']) {
  if (k?.european_aqi == null) return '';
  const p = polen(k),
    t = `PM2.5 ${Math.round(k.pm2_5 ?? 0)} µg/m³` + (p ? L(' · polen: ', ' · pollen: ') + p.ad + ` (${p.sev})` : '');
  const ad = aqiAd(k.european_aqi); // a long word (Polish "Umiarkowana") does not fit a 78 px tile: that tile takes two columns
  return (
    `<span title="${esc(t)}"${ad.length > 9 ? ' style="grid-column:span 2"' : ''}><small>${L('Hava kalitesi', 'Air quality')}</small><b>${ad}</b></span>` +
    (p && p.v >= 10
      ? `<span title="${esc(p.ad)}"><small>${L('Polen', 'Pollen')}</small><b>${esc(p.sev)}</b></span>`
      : '')
  );
}
// Weather extra (when the card is large): details, 24-hour curve, 7-day forecast. A block is skipped if an old cache lacks its fields.
export function havaEk(w: Weather) {
  const c = w.current,
    d = w.daily,
    s = w.hourly,
    T = (x: number) => Math.round(x) + '°';
  let h = '';
  if (c.relative_humidity_2m != null) {
    const yon = ((
        {
          tr: ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'],
          pl: ['Pn', 'PnW', 'W', 'PdW', 'Pd', 'PdZ', 'Z', 'PnZ'],
          es: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
        } as Record<string, string[]>
      )[DIL] || ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'])[Math.round(c.wind_direction_10m / 45) % 8],
      uv = d.uv_index_max?.[0];
    h +=
      `<div class="hvDet"><span><small>${L('Nem', 'Humidity')}</small><b>${yz(Math.round(c.relative_humidity_2m))}</b></span>${c.pressure_msl != null ? `${L('<span title="Deniz seviyesine göre"><small>Basınç</small><b>', '<span title="Relative to sea level"><small>Pressure</small><b>')}${Math.round(c.pressure_msl)} hPa</b></span>` : ''}` +
      (uv != null
        ? `${L('<span title="Bugünkü en yüksek UV: ', '<span title="Today\'s maximum UV: ')}${uv < 3 ? L('düşük', 'low') : uv < 6 ? L('orta', 'moderate') : uv < 8 ? L('yüksek', 'high') : L('çok yüksek', 'very high')}"><small>UV</small><b>${Math.round(uv * 10) / 10}</b></span>`
        : '') +
      `${L('<span title="Rüzgâr ', '<span title="Wind from the ')}${yon}${L(' yönünden esiyor"><small>Rüzgâr</small><b><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(', '"><small>Wind</small><b><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(')}${c.wind_direction_10m + 180}deg)"><path d="M12 20V4M6 10l6-6 6 6"/></svg>${yon} ${Math.round(c.wind_speed_10m)}${L('</b></span><span><small>Yağış</small><b>', '</b></span><span><small>Rain</small><b>')}${c.precipitation}${yagisB(w)}</b></span>${havaKalite(w.kalite)}</div>`;
  }
  const su = yerSaat(w),
    i = s ? s.time.findIndex((t: string) => t.slice(0, 13) >= su) : -1;
  if (i >= 0 && s.time.length >= i + 24) {
    const t = s.temperature_2m.slice(i, i + 24),
      p = s.precipitation_probability.slice(i, i + 24),
      mx = Math.max(...t),
      mn = Math.min(...t),
      x = (k: number) => (k * 240) / 23,
      y = (v: number) => 6 + ((mx - v) / (mx - mn || 1)) * 36;
    h +=
      `<div class="hvEgri"><h3>${L('24 saat', '24 hours')} · ${T(mn)} – ${T(mx)}</h3><svg viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">` +
      p
        .map((v: number, k: number) =>
          v
            ? `<rect x="${(x(k) - 2.5).toFixed(1)}" y="${60 - v * 0.16}" width="5" height="${v * 0.16}" rx="1.5" fill="var(--ma)" opacity=".55"><title>${yz(v)}</title></rect>`
            : '',
        )
        .join('') +
      `<polyline points="${t.map((v: number, k: number) => x(k).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}" fill="none" stroke="var(--tu)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>` +
      `${L('<div class="ekSat"><span>şimdi</span><span>+6 sa</span><span>+12 sa</span><span>+18 sa</span><span>+24 sa</span></div></div>', '<div class="ekSat"><span>now</span><span>+6 h</span><span>+12 h</span><span>+18 h</span><span>+24 h</span></div></div>')}`;
  }
  if (d.time.length >= 7) {
    const mn = Math.min(...d.temperature_2m_min.slice(0, 7)),
      mx = Math.max(...d.temperature_2m_max.slice(0, 7)),
      r = mx - mn || 1;
    const hRenk = (f: number) => `color-mix(in oklab,var(--tu) ${Math.round(f * 100)}%,var(--ma))`; // colour from the week's coldest (blue) to its warmest (orange)
    h +=
      L('<div class="hv7 kirp"><h3>7 gün</h3>', '<div class="hv7 kirp"><h3>7 days</h3>') +
      d.time
        .slice(0, 7)
        .map((g: string, k: number) => {
          const ac = havaSec?.k === havaSehir && havaSec.g === g && k > 0;
          return `<div data-g7="${k}" role="button" tabindex="0" aria-pressed="${ac}"${ac ? ' class="sec"' : ''} title="${esc(WMO[d.weather_code[k]] || '')}${d.precipitation_probability_max?.[k] ? L(' · yağış ', ' · rain ') + yz(d.precipitation_probability_max[k]) : ''}"><span>${k ? new Date(g + 'T00:00').toLocaleDateString(LOC, { weekday: 'short', day: 'numeric' }) : L('Bugün', 'Today')}</span>${havaIkon(d.weather_code[k])}<em>${T(d.temperature_2m_min[k])}</em><span class="cizgi"><i style="left:${((d.temperature_2m_min[k] - mn) / r) * 100}%;right:${((mx - d.temperature_2m_max[k]) / r) * 100}%;background:linear-gradient(90deg,${hRenk((d.temperature_2m_min[k] - mn) / r)},${hRenk((d.temperature_2m_max[k] - mn) / r)})"></i></span><em>${T(d.temperature_2m_max[k])}</em></div>`;
        })
        .join('') +
      '</div>';
  }
  // other cities (when the card is large): click to switch
  const l = ['', ...sehirler().map(yerAnahtar)]
    .map((s) => [s, s ? havaC[s]?.v : havaV])
    .filter(([, v]) => v && v !== w) as [string, Weather][];
  if (l.length > 0 && sehirler().length)
    h +=
      L('<div class="hvDiger"><h3>Diğer şehirler</h3>', '<div class="hvDiger"><h3>Other cities</h3>') +
      l
        .map(
          ([s, v]) =>
            `<button data-hs="${esc(s)}">${havaIkon(v.current.weather_code, v.current.is_day === 0)}<span>${esc(v.sehir)}</span><small>${esc(WMO[v.current.weather_code] || '')}</small><b>${T(v.current.temperature_2m)}</b></button>`,
        )
        .join('') +
      '</div>';
  return h;
}
export let havaSerit = '',
  havaSec: { k: string; g: string } | null = null;
export const setHavaSerit = (v: string) => {
  havaSerit = v;
}; // other modules assign through these (an imported binding is read-only)
export let havaNo = 0;
export async function hava() {
  // at startup the last forecast (if newer than 12 h) is drawn without waiting and updated when the network answers
  if (!havaV) {
    const o = havaO;
    if (o && Date.now() - o.t < 432e5 && (o.v?.birim === 'f') === FAH()) {
      havaV = o.v;
      havaCiz();
    }
  } // a cache in the other unit is not drawn
  const n = ++havaNo,
    r = await api('/api/weather' + birimQ(1));
  havaDenendi = true;
  if (n !== havaNo) return; // a newer request was sent meanwhile (the city was just chosen): this answer may be for the old place
  if (r.durum === 'ok') {
    havaV = r.veri;
    setHavaO({ t: Date.now(), v: r.veri });
    onbSakla();
    const d = r.veri.daily;
    try {
      localStorage.gunes = JSON.stringify({ time: d?.time, sunrise: d?.sunrise, sunset: d?.sunset });
    } catch {}
    havaCiz();
    return havaDiger();
  }
  if (havaV) return; // network error: keep the last known forecast
  const h = `${L('<h2>Hava durumu</h2>', '<h2>Weather</h2>')}${r.durum === AG_YOK ? agYok() : `<p class="m">${esc(String(r.durum).slice(0, 200))}</p>`}`;
  havaSerit = '';
  if (h !== havaSon) $('#hava').innerHTML = havaSon = h;
}
// wiring, run once by main.ts at startup
export function initWeather() {
  $('#hava').onclick = async (e) => {
    const g7 = (e.target as Element).closest<HTMLElement>('[data-g7]'),
      w = havaGoster();
    if (g7 && w) {
      const g = w.daily.time[+g7.dataset.g7!],
        yer = g7.closest('.hv7') ? '.hv7' : '.saatlik';
      havaSec = +g7.dataset.g7! && !(havaSec?.k === havaSehir && havaSec.g === g) ? { k: havaSehir, g } : null;
      havaCiz(); // the same day again: back to the normal strip
      // redrawn: keyboard focus stays on the row; the 3-day strip is replaced by the hours, so focus goes to "3 days" (which goes back)
      return (
        $('#hava').querySelector<HTMLElement>(`${yer} [data-g7="${g7.dataset.g7}"]`) ||
        $('#hava').querySelector<HTMLElement>('[data-hg="1"]')
      )?.focus();
    }
    const hs = (e.target as Element).closest<HTMLElement>('[data-hs]');
    if (hs) {
      const s = hs.dataset.hs;
      if (s === havaSehir || havaYuk) return;
      if (s && !havaC[s]) {
        const y = sehirler().find((y) => yerAnahtar(y) === s);
        if (!y) return;
        setHavaYuk(true);
        hs.classList.add('yuk');
        const r = await api('/api/weather?' + yerSorgu(y) + birimQ());
        setHavaYuk(false);
        hs.classList.remove('yuk');
        if (r.durum !== 'ok') return tost(L('Hava durumu alınamadı: ', 'Could not load the weather: ') + y.ad);
        havaC[s] = { t: Date.now(), v: r.veri };
      }
      setHavaSehir(s as string);
      return havaCiz();
    }
    const v = (e.target as HTMLElement).dataset.hg;
    if (v === undefined || !S) return;
    havaSec = null;
    S.ayar.havaGun = !!v;
    kaydet();
    havaCiz();
  };
  $('#hava').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).matches('[data-g7]')) {
      e.preventDefault();
      (e.target as HTMLElement).click();
    }
  });
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  havaSec: (v: typeof havaSec) => (havaSec = v),
  havaV: (v: Weather | null) => (havaV = v),
});
