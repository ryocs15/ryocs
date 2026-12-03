import {
  $,
  OFFLINE,
  K,
  is12h,
  offlineHtml,
  ampm,
  api,
  esc,
  cachedWeather,
  saveCache,
  formatTimeStr,
  setCachedWeather,
  toast,
} from './core';
import { setTopbarLast, drawTopbar } from './topbar';
import { setHtml, drawClockExtra, placeTime } from './extras';
import {
  fahrenheit,
  unitQuery,
  weatherCache,
  loadOtherWeather,
  shownWeather,
  weatherCity,
  weatherLoading,
  speedUnit,
  extraCities,
  setWeatherCity,
  setWeatherLoading,
  rainUnit,
  placeKey,
  placeLabel,
  placeQuery,
} from './places';
import { setting, S, save } from './state';
import { popNumber } from './tasks';
import { setters } from './test';
import type { Reply, Weather } from './types';

// Weather (Open-Meteo WMO codes)
export const WMO: Record<number, string> = {
  0: L('Clear@sky'),
  1: L('Mostly clear'),
  2: L('Partly cloudy'),
  3: L('Overcast'),
  45: L('Fog'),
  48: L('Rime fog'),
  51: L('Light drizzle'),
  53: L('Drizzle'),
  55: L('Dense drizzle'),
  56: L('Freezing drizzle'),
  57: L('Freezing drizzle'),
  61: L('Light rain'),
  63: L('Rain'),
  65: L('Heavy rain'),
  66: L('Freezing rain'),
  67: L('Freezing rain'),
  71: L('Light snow'),
  73: L('Snow@weather'),
  75: L('Heavy snow'),
  77: L('Snow grains'),
  80: L('Showers'),
  81: L('Showers'),
  82: L('Heavy showers'),
  85: L('Snow showers'),
  86: L('Snow showers'),
  95: L('Thunderstorm'),
  96: L('Hail'),
  99: L('Hail'),
};
// Weather icons (line): WMO code → kind
export const SKY_ICONS = {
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
export const weatherKind = (k: number, night?: boolean) =>
  night && k <= 2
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
export const weatherIcon = (k: number, night?: boolean) =>
  `<svg class="hi-${weatherKind(k, night)}" viewBox="0 0 24 24" aria-hidden="true">${SKY_ICONS[weatherKind(k, night)]}</svg>`; // class: animates by kind on hover
export let weatherLastHtml = '',
  weatherData: Weather | null = null,
  weatherTried = false;
type DrawWeatherEx = typeof drawWeather & { k?: string; t?: number }; // drawWeather remembers the last city (k) and temperature (t) on itself
export function drawWeather() {
  if (!weatherData) return;
  const w = shownWeather(),
    c = w.current,
    d = w.daily,
    s = w.hourly,
    T = (x: number) => Math.round(x) + '°',
    threeDays = setting('threeDayWeather');
  const rainChance = d.precipitation_probability_max?.[0] ?? 0;
  // a day picked in the 7-day list or the 3-day strip (weatherDay): its hours replace the strip; it is dropped by itself
  // when another city is shown or the day leaves the forecast. Index 0 (today) is the normal hourly strip.
  const selected = weatherDay?.k === weatherCity ? d.time.indexOf(weatherDay.g) : -1;
  const cell = (k: number, label: string) => {
    const y = s.precipitation_probability[k] ?? 0;
    return `<div title="${esc(WMO[s.weather_code[k]] || '')}${y ? L(' · rain ') + pct(y) : ''}"><small>${label}</small>${weatherIcon(s.weather_code[k], s.is_day?.[k] === 0)}<b>${T(s.temperature_2m[k])}</b><small class="${y >= 50 ? 'rain' : ''}">${y >= 20 ? pct(y) : ' '}</small></div>`;
  };
  const hourLabel = (k: number) =>
    is12h() ? (+s.time[k].slice(11, 13) % 12 || 12) + ampm(+s.time[k].slice(11, 13)) : s.time[k].slice(11, 13);
  let strip = '';
  const j = selected > 0 && s ? s.time.findIndex((t: string) => t.startsWith(d.time[selected])) : -1;
  if (j >= 0)
    strip =
      '<div class="hourly dayHours">' +
      [0, 4, 8, 12, 16, 20]
        .filter((k) => s.time[j + k])
        .map((k) =>
          cell(
            j + k,
            k ? hourLabel(j + k) : new Date(d.time[selected] + 'T00:00').toLocaleDateString(LOC, { weekday: 'short' }),
          ),
        )
        .join('') +
      '</div>';
  else if (threeDays)
    strip =
      '<div class="hourly daily">' +
      [1, 2, 3]
        .map(
          (i) =>
            `<div data-g7="${i}" role="button" tabindex="0" aria-pressed="false" title="${esc(WMO[d.weather_code[i]] || '')}${L(' · click for hours')}"><small>${new Date(d.time[i] + 'T00:00').toLocaleDateString(LOC, { weekday: 'short' })}</small>${weatherIcon(d.weather_code[i])}<b>${T(d.temperature_2m_max[i])}</b> <small style="display:inline">${T(d.temperature_2m_min[i])}</small></div>`,
        )
        .join('') +
      '</div>';
  else {
    const nowText = placeTime(w),
      startHour = c.time.slice(0, 13) > nowText ? c.time.slice(0, 13) : nowText; // past hours are skipped when drawing from the cache
    const i = s ? s.time.findIndex((t: string) => t.slice(0, 13) >= startHour) : -1;
    if (i >= 0)
      strip =
        '<div class="hourly">' +
        [0, 2, 4, 6, 8, 10]
          .filter((k) => s.time[i + k])
          .map((k) => cell(i + k, k ? hourLabel(i + k) : L('Now')))
          .join('') +
        '</div>';
  }
  // the title and the Hourly/3 days buttons stay in place (the sliding indicator flickered when redrawn); only the body changes
  const cities = extraCities(),
    mainPlace = { name: weatherData.city, region: weatherData.region },
    chips = cities.length
      ? `<div class="chips" role="group" aria-label="${L('City')}">${[null, ...cities]
          .map((y) => {
            const k = y ? placeKey(y) : '';
            return `<button data-hs="${esc(k)}" title="${esc(placeLabel(y || mainPlace))}">${esc(y ? weatherCache[k]?.v?.city || y.name : weatherData!.city)}</button>`;
          })
          .join('')}</div>`
      : '';
  const head = `<h2><span class="wxName"></span>${L('<div class="seg k" role="group" aria-label="Forecast"><button data-hg="">Hourly</button><button data-hg="1">3 days</button></div></h2>')}${chips}<div class="weatherBody"></div><div class="extra" id="weatherExtra"></div>`;
  const noteText = weatherNote(w);
  const body = `<div class="now">${weatherIcon(c.weather_code, c.is_day === 0)}<b>${T(c.temperature_2m)}</b><span class="m">${esc(WMO[c.weather_code] || '')}${L(' · feels like ')}${T(c.apparent_temperature)}${L('<br>wind ')}${Math.round(c.wind_speed_10m)}${speedUnit(w)}${rainChance >= 30 ? L(' · rain today ') + pct(rainChance) : ''}${noteText ? `<br><span class="wxNote">${esc(noteText)}</span>` : ''}</span></div>`;
  const el = $('#weather');
  if (weatherLastHtml !== head || !el.querySelector('.weatherBody')) {
    el.innerHTML = weatherLastHtml = head;
    weatherStrip = '';
  }
  for (const b of el.querySelectorAll<HTMLElement>('[data-hg]'))
    b.setAttribute('aria-pressed', j < 0 && !!b.dataset.hg === !!threeDays);
  for (const b of el.querySelectorAll<HTMLElement>('.chips [data-hs]'))
    b.setAttribute('aria-pressed', b.dataset.hs === weatherCity);
  // another city: the whole body slides in once (no number pop, no separate strip fade on top of it)
  const order = ['', ...cities.map(placeKey)],
    switching = (drawWeather as DrawWeatherEx).k !== undefined && (drawWeather as DrawWeatherEx).k !== weatherCity,
    direction = Math.sign(order.indexOf(weatherCity) - order.indexOf((drawWeather as DrawWeatherEx).k as string)) || 1;
  (drawWeather as DrawWeatherEx).k = weatherCity;
  // the region next to the name: a wrong town with the same name shows at a glance (Köyceğiz · Muğla, not Şırnak)
  const name = el.querySelector<HTMLElement>('.wxName')!,
    cityName = String(w.city || ''),
    regionName = String(w.region || ''),
    fullName = [cityName, regionName].filter(Boolean).join(', ');
  if (name.title !== fullName || name.textContent !== cityName + regionName) {
    name.title = fullName;
    name.innerHTML = esc(cityName) + (regionName ? `<small>${esc(regionName)}</small>` : '');
  }
  const g = el.querySelector<HTMLElement>('.weatherBody')!;
  if (g.dataset.now !== body) {
    g.dataset.now = body;
    g.querySelector('.now')?.remove();
    g.insertAdjacentHTML('afterbegin', body);
    const t = Math.round(c.temperature_2m);
    if (!switching && (drawWeather as DrawWeatherEx).t !== undefined && (drawWeather as DrawWeatherEx).t !== t)
      popNumber(g.querySelector('.now b'));
    (drawWeather as DrawWeatherEx).t = t;
  }
  if (strip !== weatherStrip) {
    // fade in softly when the strip changes
    const old = weatherStrip;
    weatherStrip = strip;
    g.querySelector('.hourly')?.remove();
    g.insertAdjacentHTML('beforeend', strip);
    if (old && !switching) g.querySelector('.hourly')?.classList.add('changed');
  }
  // the clock card and the top line follow the shown city at once, fading in with the card (opacity only: nothing moves or jumps)
  const tops = [$('#daySummary'), $('#sunTimes'), $('#clockExtra')],
    before = tops.map((x) => x?.innerHTML);
  setHtml('#weatherExtra', weatherExtra(w));
  drawClockExtra();
  if (switching) {
    setTopbarLast('');
    drawTopbar();
  }
  if (switching && K.dataset.anim !== 'off') {
    for (const x of [name, g, el.querySelector('#weatherExtra')])
      x?.animate(
        [
          { opacity: 0, transform: `translateX(${direction * 14}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, easing: 'cubic-bezier(.2,.7,.3,1)' },
      );
    tops.forEach(
      (x, i) =>
        x &&
        x.innerHTML !== before[i] &&
        x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' }),
    );
  }
}
// One line under the current weather: when rain starts or stops (next 12 hours) and the difference from yesterday at this hour.
export function weatherNote(w: Weather) {
  const c = w.current,
    s = w.hourly,
    p = [],
    rainy = (k: number) =>
      (s.precipitation_probability[k] ?? 0) >= 50 && /yagmur|kar|firtina/.test(weatherKind(s.weather_code[k]));
  const i = s?.time ? s.time.findIndex((t: string) => t.slice(0, 13) >= placeTime(w)) : -1;
  if (i >= 0) {
    const now = c.precipitation > 0;
    // not raining yet but likely within this hour: "soon"; a stop is looked for from the next hour on
    for (let k = now ? i + 1 : i; k < Math.min(s.time.length, i + 13); k++) {
      if (now ? (s.precipitation_probability[k] ?? 0) < 30 : rainy(k)) {
        const hourText = k === i ? null : formatTimeStr(s.time[k].slice(11, 16)),
          snow = weatherKind(s.weather_code[k]) === 'kar';
        p.push(
          now
            ? Lf('Rain stops around {0}', hourText)
            : !hourText
              ? snow
                ? L('Snow starting soon')
                : L('Rain starting soon')
              : snow
                ? Lf('Snow starts around {0}', hourText)
                : Lf('Rain starts around {0}', hourText),
        );
        break;
      }
    }
  }
  if (typeof w.yesterday === 'number') {
    const f = Math.round(c.temperature_2m - w.yesterday),
      a = Math.abs(f);
    p.push(
      !f ? L('Same as yesterday') : f > 0 ? Lf('{0}° warmer than yesterday', a) : Lf('{0}° colder than yesterday', a),
    );
  }
  return p.join(' · ');
}
// European air quality index: 0–20 good … over 100 extremely poor
export const aqiName = (v: number) =>
  v <= 20
    ? L('Good')
    : v <= 40
      ? L('Fair')
      : v <= 60
        ? L('Moderate')
        : v <= 80
          ? L('Poor')
          : v <= 100
            ? L('Very poor')
            : L('Extremely poor');
export const POLLEN_NAMES: Record<string, string> = {
  alder_pollen: L('alder'),
  birch_pollen: L('birch'),
  grass_pollen: L('grass'),
  mugwort_pollen: L('mugwort'),
  olive_pollen: L('olive'),
  ragweed_pollen: L('ragweed'),
};
// the strongest pollen (grains/m³); null outside Europe or the season
// shortcut: one rough scale for every plant (<10 low, <50 moderate, high); per-plant limits if users ask for more precision
export function pollen(k: Record<string, number> | null | undefined) {
  const [a, v] = (Object.keys(POLLEN_NAMES)
    .map((x): [string, number] => [x, k?.[x] as number])
    .filter(([, v]) => v >= 1)
    .sort((x, y) => y[1] - x[1])[0] || []) as [string, number];
  return a ? { name: POLLEN_NAMES[a], sev: v < 10 ? L('low') : v < 50 ? L('moderate') : L('high'), v } : null;
}
export function airQuality(k: Weather['air_quality']) {
  if (k?.european_aqi == null) return '';
  const p = pollen(k),
    t = `PM2.5 ${Math.round(k.pm2_5 ?? 0)} µg/m³` + (p ? L(' · pollen: ') + p.name + ` (${p.sev})` : '');
  const name = aqiName(k.european_aqi); // a long word (Polish "Umiarkowana") does not fit a 78 px tile: that tile takes two columns
  return (
    `<span title="${esc(t)}"${name.length > 9 ? ' style="grid-column:span 2"' : ''}><small>${L('Air quality')}</small><b>${name}</b></span>` +
    (p && p.v >= 10 ? `<span title="${esc(p.name)}"><small>${L('Pollen')}</small><b>${esc(p.sev)}</b></span>` : '')
  );
}
// Weather extra (when the card is large): details, 24-hour curve, 7-day forecast. A block is skipped if an old cache lacks its fields.
export function weatherExtra(w: Weather) {
  const c = w.current,
    d = w.daily,
    s = w.hourly,
    T = (x: number) => Math.round(x) + '°';
  let h = '';
  if (c.relative_humidity_2m != null) {
    const direction = ((
        {
          tr: ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'],
          pl: ['Pn', 'PnW', 'W', 'PdW', 'Pd', 'PdZ', 'Z', 'PnZ'],
          es: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
        } as Record<string, string[]>
      )[LANG] || ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'])[Math.round(c.wind_direction_10m / 45) % 8],
      uv = d.uv_index_max?.[0];
    h +=
      `<div class="wxDetails"><span><small>${L('Humidity')}</small><b>${pct(Math.round(c.relative_humidity_2m))}</b></span>${c.pressure_msl != null ? `${L('<span title="Relative to sea level"><small>Pressure</small><b>')}${Math.round(c.pressure_msl)} hPa</b></span>` : ''}` +
      (uv != null
        ? `${L('<span title="Today\'s maximum UV: ')}${uv < 3 ? L('low') : uv < 6 ? L('moderate') : uv < 8 ? L('high') : L('very high')}"><small>UV</small><b>${Math.round(uv * 10) / 10}</b></span>`
        : '') +
      `${L('<span title="Wind from the ')}${direction}${L('"><small>Wind</small><b><svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(')}${c.wind_direction_10m + 180}deg)"><path d="M12 20V4M6 10l6-6 6 6"/></svg>${direction} ${Math.round(c.wind_speed_10m)}${L('</b></span><span><small>Rain</small><b>')}${c.precipitation}${rainUnit(w)}</b></span>${airQuality(w.air_quality)}</div>`;
  }
  const nowText = placeTime(w),
    i = s ? s.time.findIndex((t: string) => t.slice(0, 13) >= nowText) : -1;
  if (i >= 0 && s.time.length >= i + 24) {
    const t = s.temperature_2m.slice(i, i + 24),
      p = s.precipitation_probability.slice(i, i + 24),
      mx = Math.max(...t),
      mn = Math.min(...t),
      x = (k: number) => (k * 240) / 23,
      y = (v: number) => 6 + ((mx - v) / (mx - mn || 1)) * 36;
    h +=
      `<div class="wxCurve"><h3>${L('24 hours')} · ${T(mn)} – ${T(mx)}</h3><svg viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true">` +
      p
        .map((v: number, k: number) =>
          v
            ? `<rect x="${(x(k) - 2.5).toFixed(1)}" y="${60 - v * 0.16}" width="5" height="${v * 0.16}" rx="1.5" fill="var(--blue)" opacity=".55"><title>${pct(v)}</title></rect>`
            : '',
        )
        .join('') +
      `<polyline points="${t.map((v: number, k: number) => x(k).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}" fill="none" stroke="var(--orange)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>` +
      `${L('<div class="splitRow"><span>now</span><span>+6 h</span><span>+12 h</span><span>+18 h</span><span>+24 h</span></div></div>')}`;
  }
  if (d.time.length >= 7) {
    const mn = Math.min(...d.temperature_2m_min.slice(0, 7)),
      mx = Math.max(...d.temperature_2m_max.slice(0, 7)),
      r = mx - mn || 1;
    const tempColor = (f: number) => `color-mix(in oklab,var(--orange) ${Math.round(f * 100)}%,var(--blue))`; // colour from the week's coldest (blue) to its warmest (orange)
    h +=
      L('<div class="wx7 clipped"><h3>7 days</h3>') +
      d.time
        .slice(0, 7)
        .map((g: string, k: number) => {
          const opened = weatherDay?.k === weatherCity && weatherDay.g === g && k > 0;
          return `<div data-g7="${k}" role="button" tabindex="0" aria-pressed="${opened}"${opened ? ' class="sel"' : ''} title="${esc(WMO[d.weather_code[k]] || '')}${d.precipitation_probability_max?.[k] ? L(' · rain ') + pct(d.precipitation_probability_max[k]) : ''}"><span>${k ? new Date(g + 'T00:00').toLocaleDateString(LOC, { weekday: 'short', day: 'numeric' }) : L('Today')}</span>${weatherIcon(d.weather_code[k])}<em>${T(d.temperature_2m_min[k])}</em><span class="meter"><i style="left:${((d.temperature_2m_min[k] - mn) / r) * 100}%;right:${((mx - d.temperature_2m_max[k]) / r) * 100}%;background:linear-gradient(90deg,${tempColor((d.temperature_2m_min[k] - mn) / r)},${tempColor((d.temperature_2m_max[k] - mn) / r)})"></i></span><em>${T(d.temperature_2m_max[k])}</em></div>`;
        })
        .join('') +
      '</div>';
  }
  // other cities (when the card is large): click to switch
  const l = ['', ...extraCities().map(placeKey)]
    .map((s) => [s, s ? weatherCache[s]?.v : weatherData])
    .filter(([, v]) => v && v !== w) as [string, Weather][];
  if (l.length > 0 && extraCities().length)
    h +=
      L('<div class="wxOthers"><h3>Other cities</h3>') +
      l
        .map(
          ([s, v]) =>
            `<button data-hs="${esc(s)}">${weatherIcon(v.current.weather_code, v.current.is_day === 0)}<span>${esc(v.city)}</span><small>${esc(WMO[v.current.weather_code] || '')}</small><b>${T(v.current.temperature_2m)}</b></button>`,
        )
        .join('') +
      '</div>';
  return h;
}
export let weatherStrip = '',
  weatherDay: { k: string; g: string } | null = null;
export const setWeatherStrip = (v: string) => {
  weatherStrip = v;
}; // other modules assign through these (an imported binding is read-only)
export let weatherRequest = 0;
export async function loadWeather() {
  // at startup the last forecast (if newer than 12 h) is drawn without waiting and updated when the network answers
  if (!weatherData) {
    const o = cachedWeather;
    if (o && Date.now() - o.t < 432e5 && (o.v?.unit === 'f') === fahrenheit()) {
      weatherData = o.v;
      drawWeather();
    }
  } // a cache in the other unit is not drawn
  const n = ++weatherRequest,
    r: Reply<Weather> = await api('/api/weather' + unitQuery(1));
  weatherTried = true;
  if (n !== weatherRequest) return; // a newer request was sent meanwhile (the city was just chosen): this answer may be for the old place
  if (r.status === 'ok') {
    weatherData = r.data;
    setCachedWeather({ t: Date.now(), v: r.data });
    saveCache();
    const d = r.data.daily;
    try {
      localStorage[STORAGE.sunTimes] = JSON.stringify({ time: d?.time, sunrise: d?.sunrise, sunset: d?.sunset });
    } catch {}
    drawWeather();
    return loadOtherWeather();
  }
  if (weatherData) return; // network error: keep the last known forecast
  const h = `${L('<h2>Weather</h2>')}${r.status === OFFLINE ? offlineHtml() : `<p class="m">${esc(String(r.status).slice(0, 200))}</p>`}`;
  weatherStrip = '';
  if (h !== weatherLastHtml) $('#weather').innerHTML = weatherLastHtml = h;
}
// wiring, run once by main.ts at startup
export function initWeather() {
  $('#weather').onclick = async (e) => {
    const g7 = (e.target as Element).closest<HTMLElement>('[data-g7]'),
      w = shownWeather();
    if (g7 && w) {
      const g = w.daily.time[+g7.dataset.g7!],
        rowSelector = g7.closest('.wx7') ? '.wx7' : '.hourly';
      weatherDay =
        +g7.dataset.g7! && !(weatherDay?.k === weatherCity && weatherDay.g === g) ? { k: weatherCity, g } : null;
      drawWeather(); // the same day again: back to the normal strip
      // redrawn: keyboard focus stays on the row; the 3-day strip is replaced by the hours, so focus goes to "3 days" (which goes back)
      return (
        $('#weather').querySelector<HTMLElement>(`${rowSelector} [data-g7="${g7.dataset.g7}"]`) ||
        $('#weather').querySelector<HTMLElement>('[data-hg="1"]')
      )?.focus();
    }
    const hs = (e.target as Element).closest<HTMLElement>('[data-hs]');
    if (hs) {
      const s = hs.dataset.hs;
      if (s === weatherCity || weatherLoading) return;
      if (s && !weatherCache[s]) {
        const y = extraCities().find((y) => placeKey(y) === s);
        if (!y) return;
        setWeatherLoading(true);
        hs.classList.add('loading');
        const r: Reply<Weather> = await api('/api/weather?' + placeQuery(y) + unitQuery());
        setWeatherLoading(false);
        hs.classList.remove('loading');
        if (r.status !== 'ok') return toast(L('Could not load the weather: ') + y.name);
        weatherCache[s] = { t: Date.now(), v: r.data };
      }
      setWeatherCity(s as string);
      return drawWeather();
    }
    const v = (e.target as HTMLElement).dataset.hg;
    if (v === undefined || !S) return;
    weatherDay = null;
    S.settings.threeDayWeather = !!v;
    save();
    drawWeather();
  };
  $('#weather').addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).matches('[data-g7]')) {
      e.preventDefault();
      (e.target as HTMLElement).click();
    }
  });
}
// Test build only (the shipped build drops this label): R.set rebinds the state tests replace
TEST: Object.assign(setters, {
  weatherDay: (v: typeof weatherDay) => (weatherDay = v),
  weatherData: (v: Weather | null) => (weatherData = v),
});
