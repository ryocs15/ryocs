import { $, ICONS, SVG, esc, saveCache, setCachedWeather, toast } from './core';
import { openWindow } from './dialog';
import { drawDial, tick } from './clock';
import { CARD_NAMES, CARD_OPTIONS, type CardKey, type CardSetting } from './cardoptions';
import { setTopbarLast, drawTopbar } from './topbar';
import { fitExtra } from './extras';
import { setCalendarView, setSelectedDate, loadCalendar, reloadCalendar } from './calendar';
import { loadWeather, drawWeather, weatherData, setWeatherStrip } from './weather';
import { pickPlace, saveCity, extraCities, saveCities, setWeatherCache, placeLabel } from './places';
import { setting, S, save } from './state';
import { drawTasks } from './tasks';
import { filterApps } from './apps';
import { applySettings } from './theme';
import { colorRow } from './settings';
import { drawLooks } from './looks';
import {
  focusRound,
  drawFocus,
  drawFocusStats,
  setFocusRound,
  focusSeconds,
  lengthChanged,
  longBreakMinutes,
} from './focus';
import { otherPlayers } from './music';
import { spotify } from './spotify';
import { loadNews, drawNews } from './news';
import { loadRates, drawRates, rateCodes, rates } from './currency';
import { drawSystem } from './system';
import { applyScreenTime } from './screentime';
import { applyClipboard } from './clipboard';
import { loadMail } from './mail';
import { drawPlan } from './plan';
import { sizeCards } from './layout';
import { withSlide } from './drag';
export const partHidden = (el: HTMLElement, id: string) => (el.dataset.hide || '').split(' ').includes(id);
export function applyCardSettings() {
  for (const el of document.querySelectorAll<HTMLElement>('main [data-card]')) {
    el.dataset.hide = (setting('hiddenParts')?.[el.dataset.card!] || []).join(' ');
    if (el.dataset.card === 'notlar') el.dataset.textSize = setting('noteSize') || '';
    el.hidden = (setting('closedCards') || []).includes(el.dataset.card!);
  }
} // a closed card keeps its place in the layout and returns there when opened
export const cardOpen = (k: string) => !(setting('closedCards') || []).includes(k);
export function setCardOpen(k: string, on: boolean) {
  const l = new Set(setting('closedCards') || []);
  on ? l.delete(k) : l.add(k);
  S.settings.closedCards = [...l];
  save();
  withSlide(() => {
    applyCardSettings();
    sizeCards();
  });
  if (on && k === 'haber') loadNews(true);
  if (on && k === 'spotify') spotify();
  if (on && k === 'kur') loadRates(true);
  if (on && k === 'sistem') drawSystem();
  if (on && k === 'mail') loadMail(true);
  if (k === 'plan') drawPlan();
  if (k === 'pano') applyClipboard();
  if (k === 'ekran') applyScreenTime();
  if ($('#settings').open) drawCardList();
  if (!on) toast(CARD_NAMES[k] + L(' card closed'), L('Undo'), () => setCardOpen(k, true));
}
// Settings → Cards: an on/off switch and own settings for each card
export function drawCardList() {
  $('#setCards').innerHTML = Object.entries(CARD_NAMES)
    .map(
      ([k, name]) =>
        `<div class="setRow"><span>${name}</span><div class="grp"><button class="btn" data-ka="${k}${L('">Settings</button><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${cardOpen(k)}" aria-label="${name}${L(' card"></button></div></div>')}`,
    )
    .join('');
}
// the card updates itself when a value changes
// why any: each setting passes its own kind of value
export const AFTER_CHANGE: Partial<Record<CardKey, (v: any) => void>> = {
  timeFormat: () => {
    setTopbarLast('');
    tick();
    drawTasks();
    setWeatherStrip('');
    drawWeather();
    $('#grid').dataset.month = '';
    loadCalendar();
  },
  weekStart: () => {
    setSelectedDate(null);
    $('#grid').dataset.month = '';
    loadCalendar();
  },
  units: () => {
    setWeatherCache({});
    setCachedWeather(null);
    saveCache();
    loadWeather();
  },
  holidays: () => reloadCalendar(),
  clockStyle: () => {
    drawDial();
    tick();
    if ($('#settings').open) drawLooks(); // the look in use may have changed
  },
  secondHand: () => drawDial(),
  secondClock: () => {
    setTopbarLast('');
    drawTopbar();
  },
  calendarView: (v) => {
    setCalendarView(v);
    setSelectedDate(null);
    loadCalendar();
  },
  appSize: () => applySettings(),
  hideDone: () => drawTasks(),
  otherPlayers: () => spotify(),
  planStart: () => drawPlan(),
  planEnd: () => drawPlan(),
  noteSize: () => applyCardSettings(),
  threeDayWeather: () => drawWeather(),
  dailyGoal: () => drawFocusStats(),
  newsCategory: () => {
    $('#newsList').scrollTop = 0;
    loadNews();
  },
  hiddenWords: () => drawNews(),
  mailCount: () => loadMail(true),
  homeCurrency: () => loadRates(true),
  currencies: () => {
    drawRates();
    if (rateCodes().some((c) => rates && !rates.k[c])) loadRates(true);
  },
  rateType: () => drawRates(),
  goldUnit: () => drawRates(),
  silverRow: (v) => (v ? loadRates(true) : drawRates()),
  rateChange: () => drawRates(),
  workMinutes: () => lengthChanged('calisma'),
  breakMinutes: () => lengthChanged('mola'),
  // a long break waiting to start takes the new length; 0 turns it into a normal break
  longBreak: () => {
    if (!focusRound.min && focusRound.uzun)
      setFocusRound(
        longBreakMinutes() > 0
          ? { ...focusRound, kalan: longBreakMinutes() * 60 }
          : { mod: 'mola', kalan: focusSeconds('mola'), bitis: 0 },
      );
    drawFocus();
  },
};
export function cardSettings(k: string) {
  const a = CARD_OPTIONS[k],
    hidden = setting('hiddenParts')?.[k] || [],
    valueFor = (key: CardKey, fallback: unknown): unknown =>
      key === 'city'
        ? weatherData
          ? placeLabel({ name: weatherData.city, region: weatherData.region })
          : ''
        : key === 'cities'
          ? extraCities().map(placeLabel).join(', ')
          : key === 'otherPlayers'
            ? otherPlayers()
            : (setting(key) ?? fallback);
  const settingRow = ([key, name, kind, choices, fallback]: CardSetting) => {
    const v = valueFor(key, fallback),
      s = v === true ? 'days' : v === false ? '' : String(v);
    /* single logical seg: threeDayWeather */ return (
      `<div class="setRow"><span>${name}</span>` +
      (kind === 'sw'
        ? `<button class="sw" role="switch" data-a="${key}" aria-checked="${!!v}" aria-label="${name}"></button>`
        : kind === 'select'
          ? `<select class="in" data-a="${key}" aria-label="${name}">${Object.entries(choices)
              .map(([o, t]) => `<option value="${o}"${s === o ? ' selected' : ''}>${t}</option>`)
              .join('')}</select>`
          : kind === 'seg'
            ? `<div class="seg" role="group" aria-label="${name}">${Object.entries(choices)
                .map(([o, t]) => `<button data-a="${key}" data-v="${o}" aria-pressed="${s === o}">${t}</button>`)
                .join('')}</div>`
            : kind === 'number'
              ? `<input class="in" type="number" data-a="${key}" min="${choices[0]}" max="${choices[1]}" value="${esc(v)}" aria-label="${name}">`
              : key === 'city' || key === 'cities'
                ? `<div class="setPair"><input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${name}"><button class="btn" type="button" data-list="${key}">${L('Pick from list')}</button></div>`
                : `<input class="in" data-a="${key}" maxlength="200" value="${esc(v)}" aria-label="${name}">`) +
      '</div>'
    );
  };
  const d = openWindow(
    `<div class="inner"><div class="dh"><h1>${CARD_NAMES[k]}${L(' settings</h1><button class="rb" data-close aria-label="Close" title="Close (Esc)">')}${SVG(ICONS.close)}</button></div>` +
      `${L('<div class="setRow"><span>Show card<small>a closed card can be reopened from Settings → Cards and layout</small></span><button class="sw" role="switch" data-kg="')}${k}" aria-checked="${cardOpen(k)}" aria-label="${CARD_NAMES[k]}${L(' card"></button></div>')}` +
      `<div class="setRow"><span>${L('Card color')}</span><div class="swatches" id="cardColor" role="group" aria-label="${L('Card color')}"></div></div>` +
      a.settings.map(settingRow).join('') +
      (a.parts.length ? L('<h3>Show on card</h3>') : '') +
      a.parts
        .map(
          ([id, name]) =>
            `<div class="setRow"><span>${name}</span><button class="sw" role="switch" data-g="${id}" aria-checked="${!hidden.includes(id)}" aria-label="${name}"></button></div>`,
        )
        .join('') +
      L('<p class="m cardHint">You can also open this window by right-clicking an empty spot on the card.</p></div>'),
  );
  const card = $(`main [data-card="${k}"]`),
    write = (key: CardKey, v: unknown) => {
      (S.settings as Record<CardKey, unknown>)[key] = v;
      save();
      AFTER_CHANGE[key]?.(v);
      fitExtra(card!);
    };
  const drawColor = () => {
      const c = setting('cardColors')?.[k] ?? '';
      d.querySelector('#cardColor')!.innerHTML = colorRow(
        c,
        `<button class="swatch" data-c="" style="--c:linear-gradient(to top right,transparent 46%,var(--mu) 46% 54%,transparent 54%)" aria-pressed="${!c}" aria-label="${L('None')}" title="${L('None')}"></button>`,
        L('Card color'),
        L('Custom card color'),
      );
    },
    pickColor = (c: string) => {
      const all = { ...S.settings.cardColors }; // a new object: the Undo of a look compares with the old one
      if (c) all[k] = c;
      else delete all[k];
      if (Object.keys(all).length) S.settings.cardColors = all;
      else delete S.settings.cardColors;
      applySettings();
      save();
      drawColor();
      d.querySelector<HTMLElement>(
        '#cardColor [aria-pressed=true]:not(label), #cardColor [aria-pressed=true] input',
      )?.focus();
    };
  drawColor();
  d.onclick = (e) => {
    const color = (e.target as HTMLElement).dataset.c;
    if (color !== undefined) return pickColor(color);
    const listButton = (e.target as Element).closest<HTMLElement>('[data-list]');
    if (listButton) {
      const key = listButton.dataset.list as CardKey,
        x = d.querySelector<HTMLInputElement>(`input[data-a="${key}"]`)!;
      return pickPlace(key === 'cities').then(() => {
        x.value = valueFor(key, '') as string;
      });
    }
    const cardSwitch = (e.target as Element).closest<HTMLElement>('[data-kg]');
    if (cardSwitch) {
      const on = cardSwitch.getAttribute('aria-checked') !== 'true';
      cardSwitch.setAttribute('aria-checked', on);
      return setCardOpen(k, on);
    }
    const b = (e.target as Element).closest<HTMLElement>('[data-g],[data-a]');
    if (!b || b.tagName === 'INPUT' || b.tagName === 'SELECT') return;
    if (b.dataset.g) {
      const on = b.getAttribute('aria-checked') !== 'true',
        l = new Set(setting('hiddenParts')?.[k] || []);
      b.setAttribute('aria-checked', on);
      on ? l.delete(b.dataset.g) : l.add(b.dataset.g);
      (S.settings.hiddenParts ??= {})[k] = [...l];
      save();
      applyCardSettings();
      if (k === 'uygulamalar' && !on) {
        $('#appSearch').value = '';
        filterApps();
      }
      if (k === 'haber') loadNews();
      fitExtra(card!);
      return;
    }
    if (b.classList.contains('sw')) {
      const on = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', on);
      return write(b.dataset.a as CardKey, on);
    }
    for (const x of b.parentElement!.children) x.setAttribute('aria-pressed', x === b); // seg
    write(b.dataset.a as CardKey, b.dataset.a === 'threeDayWeather' ? b.dataset.v === 'days' : b.dataset.v);
  };
  d.onchange = (e) => {
    const x = e.target as HTMLInputElement,
      key = x.dataset.a as CardKey | undefined;
    if (x.type === 'color') return pickColor(x.value);
    if (!key) return;
    if (key === 'city' || key === 'cities')
      return (key === 'city' ? saveCity(x.value.trim()) : saveCities(x.value)).then(() => {
        x.value = valueFor(key, '') as string;
      });
    if (x.type === 'number') {
      const [lo, hi] = x.min ? [+x.min, +x.max] : [1, 180],
        v = Math.round(+x.value),
        n = Math.min(hi, Math.max(lo, x.value.trim() !== '' && Number.isFinite(v) ? v : +x.defaultValue));
      /* 0 is a value (long break off) */ x.value = n as unknown as string;
      return write(key, n);
    }
    write(key, x.value);
  };
}
// wiring, run once by main.ts at startup
export function initCards() {
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>' +
      Object.entries(CARD_OPTIONS)
        .flatMap(([k, a]) =>
          a.parts
            .filter((g) => g[2])
            .map(([id, , sel]) => `[data-card=${k}][data-hide~=${id}] ${sel}{display:none!important}`),
        )
        .join('') +
      '</style>',
  );
  $('#setCards').onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-ka],[data-kg]');
    if (!b) return;
    if (b.dataset.ka) return cardSettings(b.dataset.ka!);
    setCardOpen(b.dataset.kg!, b.getAttribute('aria-checked') !== 'true');
  };
}
